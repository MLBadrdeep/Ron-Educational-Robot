import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useVoice(
  onFinalTranscript: (text: string) => void,
  onSpeechFinished?: () => void
) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalBufferRef = useRef<string>("");
  const manuallyStoppedSpeechRef = useRef<boolean>(false);
  const onSpeechFinishedRef = useRef(onSpeechFinished);
  onSpeechFinishedRef.current = onSpeechFinished;

  const supported = typeof window !== "undefined" && getSpeechRecognitionCtor() !== null;
  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  const stopSpeaking = useCallback(() => {
    manuallyStoppedSpeechRef.current = true;
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [ttsSupported]);

  const speak = useCallback(
    (text: string) => {
      if (!ttsSupported || !text.trim()) return;
      manuallyStoppedSpeechRef.current = false;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ar-EG";
      utterance.rate = 0.98;
      utterance.pitch = 1.06;

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith("ar-eg")) ||
        voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (!manuallyStoppedSpeechRef.current && onSpeechFinishedRef.current) {
          onSpeechFinishedRef.current();
        }
      };
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [ttsSupported]
  );

  // Explicit Push-to-Talk start (ADR-0005: no continuous listening)
  const startListening = useCallback(() => {
    setVoiceError(null);
    stopSpeaking();

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError("المتصفح الحالي لا يدعم الميكروفون الصوتي التجريبي (استخدم Chrome أو Edge أو اكتب سؤالك).");
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = "ar-EG";
      rec.continuous = false;
      rec.interimResults = true;
      finalBufferRef.current = "";

      rec.onstart = () => {
        setIsListening(true);
        setInterimText("");
      };

      rec.onresult = (event) => {
        let interim = "";
        let finalStr = "";
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            finalStr += res[0].transcript + " ";
          } else {
            interim += res[0].transcript;
          }
        }
        if (finalStr.trim()) {
          finalBufferRef.current = finalStr.trim();
        }
        setInterimText((finalStr + interim).trim());
      };

      rec.onerror = (event) => {
        if (event.error === "not-allowed") {
          setVoiceError("يرجى السماح للمتصفح باستخدام الميكروفون لتجربة التحدث مع رون.");
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setVoiceError("لم أسمع الصوت بوضوح، جرب تضغط وتتكلم مرة تانية أو اكتب سؤالك.");
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
        const captured = finalBufferRef.current.trim();
        setInterimText("");
        if (captured) {
          onFinalTranscript(captured);
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setVoiceError("تعذر تشغيل الميكروفون الآن، يمكنك كتابة سؤالك مباشرة.");
      setIsListening(false);
    }
  }, [onFinalTranscript, stopSpeaking]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [ttsSupported]);

  return {
    supported,
    ttsSupported,
    isListening,
    isSpeaking,
    interimText,
    voiceError,
    autoSpeak,
    setAutoSpeak,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
