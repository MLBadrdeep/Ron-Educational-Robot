import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api";
import { connectGeminiLive, type LiveConnection } from "../voice/geminiLiveConnector";
import { MicCapture } from "../voice/micCapture";
import { PcmAudioPlayer } from "../voice/pcmAudioPlayer";

export type LiveSessionStatus = "idle" | "connecting" | "listening" | "speaking" | "error";

export interface GeminiLiveSessionState {
  readonly status: LiveSessionStatus;
  readonly muted: boolean;
  readonly error: string | null;
  readonly lastUserTranscript: string;
  readonly lastBotTranscript: string;
  readonly audioLevel: number;
  readonly connect: (lessonId: string, learnerId: string) => Promise<void>;
  readonly disconnect: () => Promise<void>;
  readonly toggleMute: () => void;
  readonly interrupt: () => void;
  readonly clearError: () => void;
  readonly sendQuickPrompt: (text: string, lessonId: string, learnerId: string) => Promise<void>;
}

/**
 * Full-duplex Gemini Live voice session hook (ported from Bakeeza / program_voice).
 * Streams 16 kHz PCM mic audio via AudioWorklet and plays gapless 24 kHz PCM voice responses.
 */
export function useGeminiLiveSession(): GeminiLiveSessionState {
  const [status, setStatus] = useState<LiveSessionStatus>("idle");
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUserTranscript, setLastUserTranscript] = useState("");
  const [lastBotTranscript, setLastBotTranscript] = useState("");
  const [audioLevel, setAudioLevel] = useState(0);

  const statusRef = useRef<LiveSessionStatus>("idle");
  const mutedRef = useRef(false);
  const connectionRef = useRef<LiveConnection | null>(null);
  const micRef = useRef<MicCapture | null>(null);
  const playerRef = useRef<PcmAudioPlayer | null>(null);
  const inputLevelRef = useRef(0);
  const manualDisconnectRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const pendingPromptRef = useRef<string | null>(null);
  const botTurnOpenRef = useRef(false);

  const updateStatus = useCallback((next: LiveSessionStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const stopMeter = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const startMeter = useCallback(() => {
    if (rafRef.current !== null) return;
    const tick = () => {
      const outLvl = playerRef.current?.getOutputLevel() ?? 0;
      const inLvl = mutedRef.current ? 0 : inputLevelRef.current;
      const level = Math.min(1, Math.max(outLvl * 1.35, inLvl * 1.4));
      setAudioLevel(level);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const cleanupResources = useCallback(async () => {
    stopMeter();
    inputLevelRef.current = 0;

    const conn = connectionRef.current;
    connectionRef.current = null;
    if (conn) {
      try {
        conn.close();
      } catch {
        // ignore close errors
      }
    }

    const mic = micRef.current;
    micRef.current = null;
    if (mic) {
      try {
        await mic.stop();
      } catch {
        // ignore
      }
    }

    const player = playerRef.current;
    playerRef.current = null;
    if (player) {
      try {
        await player.close();
      } catch {
        // ignore
      }
    }
  }, [stopMeter]);

  const fail = useCallback(
    (message: string) => {
      setError(message);
      updateStatus("error");
      void cleanupResources();
    },
    [cleanupResources, updateStatus]
  );

  const disconnect = useCallback(async () => {
    manualDisconnectRef.current = true;
    pendingPromptRef.current = null;
    await cleanupResources();
    mutedRef.current = false;
    setMuted(false);
    updateStatus("idle");
  }, [cleanupResources, updateStatus]);

  const connect = useCallback(
    async (lessonId: string, learnerId: string) => {
      if (
        statusRef.current === "connecting" ||
        statusRef.current === "listening" ||
        statusRef.current === "speaking"
      ) {
        return;
      }

      manualDisconnectRef.current = false;
      setError(null);
      setLastUserTranscript("");
      setLastBotTranscript("");
      botTurnOpenRef.current = false;
      mutedRef.current = false;
      setMuted(false);
      updateStatus("connecting");

      // Create and resume AudioContext synchronously inside user gesture
      const player = new PcmAudioPlayer({
        sampleRate: 24000,
        onPlaybackStateChange: (playing) => {
          if (
            manualDisconnectRef.current ||
            statusRef.current === "idle" ||
            statusRef.current === "error"
          ) {
            return;
          }
          updateStatus(playing ? "speaking" : "listening");
        },
      });
      playerRef.current = player;
      const resumed = player.resume();

      try {
        await resumed;
        const grant = await api.createLiveVoiceSession(lessonId, learnerId);
        if (manualDisconnectRef.current) {
          await cleanupResources();
          return;
        }

        // Recreate player if server configured a different output sample rate
        if (grant.output_sample_rate !== 24000) {
          await player.close();
          const matchedPlayer = new PcmAudioPlayer({
            sampleRate: grant.output_sample_rate,
            onPlaybackStateChange: (playing) => {
              if (
                manualDisconnectRef.current ||
                statusRef.current === "idle" ||
                statusRef.current === "error"
              ) {
                return;
              }
              updateStatus(playing ? "speaking" : "listening");
            },
          });
          playerRef.current = matchedPlayer;
          await matchedPlayer.resume();
        }

        const connection = await connectGeminiLive(
          {
            token: grant.token,
            model: grant.model,
            apiVersion: grant.api_version,
          },
          {
            onOpen: () => {
              if (!manualDisconnectRef.current) {
                updateStatus("listening");
              }
            },
            onAudio: (base64) => {
              if (!manualDisconnectRef.current) {
                playerRef.current?.enqueueBase64Pcm(base64);
              }
            },
            onInterrupted: () => {
              botTurnOpenRef.current = false;
              playerRef.current?.interrupt();
            },
            onUserTranscript: (text) => {
              botTurnOpenRef.current = false;
              setLastUserTranscript((prev) => {
                // Append incremental pieces cleanly or replace if new sentence
                if (!prev || prev.length > 180) return text.trim();
                return `${prev}${text}`.trimStart();
              });
            },
            onBotTranscript: (text) => {
              setLastBotTranscript((prev) => {
                if (!botTurnOpenRef.current) {
                  botTurnOpenRef.current = true;
                  return text.trimStart();
                }
                return `${prev}${text}`;
              });
            },
            onTurnComplete: () => {
              botTurnOpenRef.current = false;
            },
            onError: (message) => {
              if (!manualDisconnectRef.current) {
                fail(message);
              }
            },
            onClose: (code, reason) => {
              if (manualDisconnectRef.current) {
                return;
              }
              if (code !== 1000 && statusRef.current !== "error") {
                fail(reason || `انتهت جلسة الصوت المباشر (رمز ${code}).`);
              } else {
                if (statusRef.current !== "error") {
                  updateStatus("idle");
                }
                void cleanupResources();
              }
            },
          }
        );

        if (manualDisconnectRef.current) {
          connection.close();
          await cleanupResources();
          return;
        }
        connectionRef.current = connection;

        const mic = new MicCapture({
          sampleRate: grant.input_sample_rate,
          onAudioChunk: (base64, rms) => {
            inputLevelRef.current = rms;
            const active = connectionRef.current;
            if (!active || mutedRef.current || manualDisconnectRef.current) {
              return;
            }
            try {
              active.sendAudio(base64, grant.input_sample_rate);
            } catch {
              // Socket may be closing
            }
          },
          onError: (micError) => fail(micError.message),
        });
        micRef.current = mic;
        await mic.start();
        startMeter();

        if (
          !manualDisconnectRef.current &&
          (statusRef.current as LiveSessionStatus) === "connecting"
        ) {
          updateStatus("listening");
        }

        if (pendingPromptRef.current && !manualDisconnectRef.current) {
          const promptToSend = pendingPromptRef.current;
          pendingPromptRef.current = null;
          setLastUserTranscript(promptToSend);
          setLastBotTranscript("");
          botTurnOpenRef.current = false;
          connection.sendText(promptToSend);
        }
      } catch (err) {
        await cleanupResources();
        if (!manualDisconnectRef.current) {
          setError(
            err instanceof Error ? err.message : "تعذر بدء جلسة الصوت الطبيعي الآن."
          );
          updateStatus("error");
        }
      }
    },
    [cleanupResources, fail, startMeter, updateStatus]
  );

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    micRef.current?.setMuted(next);
    if (next) {
      inputLevelRef.current = 0;
    }
  }, []);

  const interrupt = useCallback(() => {
    botTurnOpenRef.current = false;
    playerRef.current?.interrupt();
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    if (statusRef.current === "error") {
      updateStatus("idle");
    }
  }, [updateStatus]);

  const sendQuickPrompt = useCallback(
    async (text: string, lessonId: string, learnerId: string) => {
      const active = connectionRef.current;
      if (active) {
        setLastUserTranscript(text);
        setLastBotTranscript("");
        botTurnOpenRef.current = false;
        playerRef.current?.interrupt();
        active.sendText(text);
        return;
      }
      pendingPromptRef.current = text;
      await connect(lessonId, learnerId);
    },
    [connect]
  );

  useEffect(() => {
    return () => {
      manualDisconnectRef.current = true;
      void cleanupResources();
    };
  }, [cleanupResources]);

  return {
    status,
    muted,
    error,
    lastUserTranscript,
    lastBotTranscript,
    audioLevel,
    connect,
    disconnect,
    toggleMute,
    interrupt,
    clearError,
    sendQuickPrompt,
  };
}
