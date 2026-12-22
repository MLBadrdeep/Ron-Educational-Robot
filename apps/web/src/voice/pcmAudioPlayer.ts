import { base64ToInt16, computeRmsLevel, int16PcmToFloat32 } from "./pcm";

export interface PcmAudioPlayerOptions {
  readonly sampleRate: number;
  readonly onPlaybackStateChange?: (playing: boolean) => void;
}

/**
 * Gapless 16-bit PCM audio player routed through an AnalyserNode
 * so the UI orb reacts to Ron's spoken voice amplitude.
 * Ported from Bakeeza (program_voice).
 */
export class PcmAudioPlayer {
  private readonly audioContext: AudioContext;
  private readonly analyser: AnalyserNode;
  private readonly timeDomainBuffer: Float32Array<ArrayBuffer>;
  private readonly activeSources = new Set<AudioBufferSourceNode>();
  private readonly onPlaybackStateChange?: (playing: boolean) => void;
  private readonly sampleRate: number;
  private nextStartTime = 0;
  private closed = false;

  constructor(options: PcmAudioPlayerOptions) {
    this.onPlaybackStateChange = options.onPlaybackStateChange;
    this.sampleRate = options.sampleRate;
    this.audioContext = new AudioContext({ sampleRate: this.sampleRate });
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.65;
    this.analyser.connect(this.audioContext.destination);
    this.timeDomainBuffer = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4));
  }

  async resume(): Promise<void> {
    if (!this.closed && this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }
  }

  enqueueBase64Pcm(base64: string): void {
    if (this.closed || !base64) {
      return;
    }

    const pcm16 = base64ToInt16(base64);
    if (pcm16.length === 0) {
      return;
    }

    const float32 = int16PcmToFloat32(pcm16);
    const audioBuffer = this.audioContext.createBuffer(1, float32.length, this.sampleRate);
    audioBuffer.copyToChannel(new Float32Array(float32), 0);

    const source = this.audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.analyser);

    const now = this.audioContext.currentTime;
    const startAt = Math.max(now + 0.015, this.nextStartTime);
    this.nextStartTime = startAt + audioBuffer.duration;

    const wasPlaying = this.activeSources.size > 0;
    this.activeSources.add(source);
    if (!wasPlaying) {
      this.onPlaybackStateChange?.(true);
    }

    source.onended = () => {
      this.activeSources.delete(source);
      source.disconnect();
      if (this.activeSources.size === 0) {
        this.nextStartTime = 0;
        this.onPlaybackStateChange?.(false);
      }
    };

    source.start(startAt);
  }

  interrupt(): void {
    const hadActive = this.activeSources.size > 0;
    for (const source of this.activeSources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // Ignore if source already finished
      }
      source.disconnect();
    }
    this.activeSources.clear();
    this.nextStartTime = 0;

    if (hadActive) {
      this.onPlaybackStateChange?.(false);
    }
  }

  isPlaying(): boolean {
    return this.activeSources.size > 0;
  }

  getOutputLevel(): number {
    if (this.closed || this.activeSources.size === 0) {
      return 0;
    }
    this.analyser.getFloatTimeDomainData(this.timeDomainBuffer);
    return computeRmsLevel(this.timeDomainBuffer);
  }

  async close(): Promise<void> {
    if (this.closed) {
      return;
    }
    this.closed = true;
    this.interrupt();
    this.analyser.disconnect();
    if (this.audioContext.state !== "closed") {
      await this.audioContext.close();
    }
  }
}
