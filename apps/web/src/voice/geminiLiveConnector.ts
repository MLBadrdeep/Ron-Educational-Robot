import { GoogleGenAI, Modality, type LiveServerMessage } from "@google/genai";

export interface LiveSessionGrant {
  readonly token: string;
  readonly model: string;
  readonly apiVersion: string;
}

export interface LiveConnectionHandlers {
  readonly onOpen: () => void;
  readonly onAudio: (base64Pcm: string) => void;
  readonly onInterrupted: () => void;
  readonly onUserTranscript?: (text: string) => void;
  readonly onBotTranscript?: (text: string) => void;
  readonly onTurnComplete?: () => void;
  readonly onError: (message: string) => void;
  readonly onClose: (code: number, reason: string) => void;
}

export interface LiveConnection {
  sendAudio: (base64Pcm: string, sampleRate: number) => void;
  sendText: (text: string) => void;
  close: () => void;
}

/**
 * Opens a real-time Gemini Live voice session using a server-minted ephemeral token.
 * Voice (Aoede), Egyptian Arabic persona, and curriculum grounding are locked server-side.
 * Ported from Bakeeza (program_voice).
 */
export async function connectGeminiLive(
  grant: LiveSessionGrant,
  handlers: LiveConnectionHandlers
): Promise<LiveConnection> {
  const ai = new GoogleGenAI({
    apiKey: grant.token,
    httpOptions: { apiVersion: grant.apiVersion },
  });

  const session = await ai.live.connect({
    model: grant.model,
    config: { responseModalities: [Modality.AUDIO] },
    callbacks: {
      onopen: handlers.onOpen,
      onmessage: (message: LiveServerMessage) => {
        const sc = message.serverContent;
        if (sc?.interrupted) {
          handlers.onInterrupted();
          return;
        }
        if (sc?.inputTranscription?.text && handlers.onUserTranscript) {
          handlers.onUserTranscript(sc.inputTranscription.text);
        }
        if (sc?.outputTranscription?.text && handlers.onBotTranscript) {
          handlers.onBotTranscript(sc.outputTranscription.text);
        }
        for (const part of sc?.modelTurn?.parts ?? []) {
          const data = part.inlineData;
          if (data?.data && (!data.mimeType || data.mimeType.startsWith("audio/pcm"))) {
            handlers.onAudio(data.data);
          }
        }
        if (sc?.turnComplete && handlers.onTurnComplete) {
          handlers.onTurnComplete();
        }
      },
      onerror: (event: ErrorEvent) =>
        handlers.onError(event.message || "حدث خطأ في اتصال الصوت المباشر."),
      onclose: (event: CloseEvent) => handlers.onClose(event.code, event.reason),
    },
  });

  return {
    sendAudio(base64Pcm: string, sampleRate: number) {
      session.sendRealtimeInput({
        audio: { data: base64Pcm, mimeType: `audio/pcm;rate=${sampleRate}` },
      });
    },
    sendText(text: string) {
      session.sendClientContent({
        turns: [{ role: "user", parts: [{ text }] }],
        turnComplete: true,
      });
    },
    close() {
      session.close();
    },
  };
}
