# Voice Architecture — Local Egyptian Arabic Voice Engine (Version 1.1)

> **V1.1 Mandate (ADR-007 & ADR-008):** Egyptian Arabic voice is a **primary product requirement** and MUST execute **100% locally** on the dedicated server. **Zero cloud speech APIs are permitted.**
> **Feasibility & Quality Rule:** Voice feasibility must be tested early (M1 benchmarks). **A generic Arabic voice MUST NOT automatically be accepted as an Egyptian Arabic voice.** No ASR or TTS model is approved until benchmarked on a representative Egyptian Arabic dataset and passed human evaluation.

---

## 1. Core Voice Requirements

The local Egyptian Arabic Voice Engine (`backend/app/modules/voice_processing/` + `backend/app/adapters/voice/`) MUST support:
1. **Egyptian Arabic (`ar-EG`) Speech Recognition (ASR):** Target **WER <= 20%** on representative Egyptian Arabic speech (including primary-school child speech and mixed MSA/English school terms).
2. **Natural Egyptian Arabic (`ar-EG`) Speech Generation (TTS):** Target **>= 4/5 human evaluation naturalness score**; must sound genuinely Egyptian Arabic rather than stiff/generic Modern Standard Arabic, while pronouncing formal MSA (`ar`) textbook terms and English (`en`) words clearly.
3. **Child-Friendly Speaking Speed & Clarity:** Age-calibrated speaking rate (`VoicePersonalityConfig`) and clear articulation for primary-school learners.
4. **Interruption & Stop Controls (Barge-In):** Immediate `turn.cancel` cancellation of in-flight LLM and TTS streams when the child interrupts or taps Stop.
5. **Noise Handling:** Local Voice Activity Detection (VAD) and background noise suppression suitable for home/classroom environments.
6. **Text Fallback:** Seamless, automatic fallback to text interaction if microphone access is unavailable or noise prevents reliable transcription.
7. **Ethical Licensing & Consent:** Any custom voice adaptation, fine-tuning, or voice cloning MUST use properly licensed recordings and documented speaker consent.

---

## 2. Candidate Local Components (Not Approved Until M1/M5 Benchmarks)

| Component | Candidate Local Technologies | Evaluation Criteria |
|---|---|---|
| **Local ASR (`LocalASRProviderPort`)** | `whisper.cpp`, `faster-whisper` (large-v3-turbo / Arabic fine-tuned variants), or other benchmarked local Arabic ASR models | **WER <= 20%** on representative Egyptian Arabic test dataset, child-voice accuracy, noise resilience, VRAM/CPU usage, latency, license |
| **Local TTS (`LocalTTSProviderPort`)** | `Piper` baseline or other locally deployable Egyptian-Arabic-capable neural TTS models | **>= 4/5 human naturalness score** on Egyptian Arabic, child-friendly warmth, clear pronunciation of MSA/English school terms, time-to-first-audio, license & documented recording consent |
| **Local VAD / Noise Handling** | Silero VAD / WebRTC VAD / local RNNoise | Low CPU overhead, clean speech endpointing without clipping child pauses |

---

## 3. Pluggable Local Voice Interfaces

```python
class LocalASRProviderPort(Protocol):
    model_name: str
    async def transcribe(self, audio_bytes: bytes, sample_rate: int, language_hint: str = "ar-EG") -> TranscriptResult: ...
    async def health_check(self) -> ProviderHealth: ...

class LocalTTSProviderPort(Protocol):
    model_name: str
    async def synthesize_stream(self, text: str, language: str, personality: VoicePersonalityConfig) -> AsyncIterator[bytes]: ...
    async def health_check(self) -> ProviderHealth: ...
```

---

## 4. Streaming Audio Flow & Ephemeral Privacy

```mermaid
sequenceDiagram
    participant Child as Student App (LAN Device)
    participant WS as FastAPI WebSocket (/ws/v1/session)
    participant Voice as Local Egyptian Arabic Voice Engine
    participant Safe as Child Safety Engine (L1-L3)
    participant Orch as Local AI Orchestrator

    Child->>WS: audio.start + binary PCM/Opus frames + audio.end
    WS-->>Child: ron.state("thinking")
    WS->>Voice: RAM-only ephemeral buffer (<= 30s, <= 2MB) + Local VAD/Denoise
    Voice->>Voice: Local ASR (whisper.cpp / approved model)
    WS-->>Child: stt.transcript (final)
    WS->>Safe: Layer 1 Input Safety
    Safe->>Orch: Verified Text Turn -> Local LLM Streaming
    Orch->>Safe: Layer 3 Sentence-Level Output Safety
    Safe-->>WS: Safe sentence chunk
    WS-->>Child: ron.state("speaking") + tutor.delta
    WS->>Voice: Local Sentence-Chunked TTS (Egyptian Arabic)
    Voice-->>WS: Streaming audio frames
    WS-->>Child: tts.audio (immediate playback)
    WS-->>Child: tts.done + ron.state("idle")
```

- **Ephemeral Audio Policy:** Raw child voice audio is processed strictly in RAM on the local server and discarded immediately after transcription. Zero raw audio files are persisted to disk or PostgreSQL (`SEC-TEST-11`).
- **Offline Network Boundary:** Audio streams travel exclusively over encrypted local LAN (`TLS/WSS`) between authorized Ron devices and the dedicated local server; zero bytes leave the LAN.
