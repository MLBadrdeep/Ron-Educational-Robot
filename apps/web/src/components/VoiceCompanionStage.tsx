import type { ChatAskResponse, LessonOut, VoiceConfigResponse } from "../api";
import type { GeminiLiveSessionState } from "../hooks/useGeminiLiveSession";
import { RonMascot, type RonMood } from "./RonMascot";

interface VoiceCompanionStageProps {
  lesson: LessonOut;
  learnerId: string;
  voiceConfig: VoiceConfigResponse | null;
  liveSession: GeminiLiveSessionState;
  mood: RonMood;
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  interimText: string;
  voiceError: string | null;
  continuousFlow: boolean;
  onToggleContinuousFlow: (val: boolean) => void;
  lastUserText: string | null;
  lastBotText: string | null;
  lastResponse?: ChatAskResponse;
  onOrbClick: () => void;
  onInterrupt: () => void;
  onQuickPrompt: (prompt: string) => void;
  onExitToChat: () => void;
}

const QUICK_FOLLOWUPS = [
  "اشرحلي أبسط",
  "كمل النقطة اللي بعدها",
  "اسألني فزورة",
  "أهلاً يا رون",
];

export function VoiceCompanionStage({
  lesson,
  learnerId,
  voiceConfig,
  liveSession,
  mood,
  isListening,
  isSpeaking,
  isThinking,
  interimText,
  voiceError,
  continuousFlow,
  onToggleContinuousFlow,
  lastUserText,
  lastBotText,
  lastResponse,
  onOrbClick,
  onInterrupt,
  onQuickPrompt,
  onExitToChat,
}: VoiceCompanionStageProps) {
  const isLiveEnabled = Boolean(voiceConfig?.live_voice_enabled);
  const liveStatus = liveSession.status;
  const liveActive =
    liveStatus === "connecting" ||
    liveStatus === "listening" ||
    liveStatus === "speaking";

  // Effective display mood / state
  const effectiveMood: RonMood = isLiveEnabled
    ? liveStatus === "connecting"
      ? "thinking"
      : liveStatus === "listening"
      ? "listening"
      : liveStatus === "speaking"
      ? "speaking"
      : "idle"
    : mood;

  const statusHeadline = isLiveEnabled
    ? liveStatus === "connecting"
      ? "جاري تجهيز صوت رون الطبيعي..."
      : liveStatus === "listening"
      ? liveSession.muted
        ? "الميكروفون مكتوم مؤقتاً"
        : "سامعك يا بطل... اتكلم براحتك باللهجة المصرية"
      : liveStatus === "speaking"
      ? "رون بيتكلم معاك..."
      : liveStatus === "error"
      ? "حصلت مشكلة في الاتصال الصوتي — اضغط لتجربة الاتصال تاني"
      : "اضغط على رون لبدء محادثة صوتية طبيعية"
    : isListening
    ? "سامعك يا بطل... اتكلم براحتك"
    : isThinking
    ? "ثانية واحدة، براجع الدرس..."
    : isSpeaking
    ? "رون بيتكلم معاك..."
    : "اضغط على رون واتكلم معاه في الدرس";

  const orbScale =
    isLiveEnabled && liveActive
      ? 1 + Math.min(0.16, liveSession.audioLevel * 0.22)
      : 1;

  const activeError = isLiveEnabled ? liveSession.error : voiceError;
  const captionUser = isLiveEnabled
    ? liveSession.lastUserTranscript || null
    : lastUserText;
  const captionBot = isLiveEnabled
    ? liveSession.lastBotTranscript || null
    : lastBotText;

  const handlePrimaryOrbClick = () => {
    if (isLiveEnabled) {
      if (liveStatus === "idle" || liveStatus === "error") {
        liveSession.clearError();
        void liveSession.connect(lesson.id, learnerId);
      } else if (liveStatus === "speaking") {
        liveSession.interrupt();
      } else if (liveStatus === "listening") {
        liveSession.toggleMute();
      }
      return;
    }
    onOrbClick();
  };

  const handleChipClick = (chip: string) => {
    if (isLiveEnabled) {
      void liveSession.sendQuickPrompt(chip, lesson.id, learnerId);
      return;
    }
    onQuickPrompt(chip);
  };

  const handleExit = () => {
    if (isLiveEnabled && liveActive) {
      void liveSession.disconnect();
    }
    onExitToChat();
  };

  const showWaves = isLiveEnabled
    ? (liveStatus === "listening" && !liveSession.muted) ||
      liveStatus === "speaking"
    : isListening || isSpeaking;

  return (
    <div className={`yasmina-stage state-${effectiveMood}`}>
      {/* Top status bar inside voice stage */}
      <div className="yasmina-topbar">
        <div className="yasmina-lesson-pill">
          <span className="live-dot" />
          <span>مناقشة صوتية: {lesson.title_ar}</span>
        </div>

        <div className="yasmina-top-controls">
          {isLiveEnabled ? (
            <span className="live-voice-badge">
              صوت Gemini Live الطبيعي ({voiceConfig?.voice_name || "Aoede"})
            </span>
          ) : (
            <>
              <span className="live-voice-hint">
                لتفعيل الصوت الطبيعي (نفس صوت بكيزة Aoede)، أضف{" "}
                <code>GEMINI_API_KEY</code> في إعدادات الخادم / Vercel
              </span>
              <label className="yasmina-loop-toggle">
                <input
                  type="checkbox"
                  checked={continuousFlow}
                  onChange={(e) => onToggleContinuousFlow(e.target.checked)}
                />
                <span>حوار متواصل (يرد ويسمعك تلقائياً)</span>
              </label>
            </>
          )}

          <button type="button" className="btn-exit-voice" onClick={handleExit}>
            العودة للمحادثة النصية
          </button>
        </div>
      </div>

      {/* Center Luminous Orb + Mascot */}
      <div className="yasmina-center">
        <button
          type="button"
          className={`yasmina-orb-btn mood-${effectiveMood}`}
          style={{ transform: `scale(${orbScale})` }}
          onClick={handlePrimaryOrbClick}
          aria-label={
            isLiveEnabled
              ? liveActive
                ? liveStatus === "speaking"
                  ? "قاطع رون"
                  : liveSession.muted
                  ? "إلغاء كتم الميكروفون"
                  : "كتم الميكروفون"
                : "بدء محادثة صوتية طبيعية مع رون"
              : isListening
              ? "إيقاف الاستماع"
              : "اضغط وتحدث مع رون"
          }
        >
          <span className="orb-ring ring-1" />
          <span className="orb-ring ring-2" />
          <span className="orb-core">
            <RonMascot mood={effectiveMood} size={118} />
          </span>
        </button>

        {/* Live Voice Equalizer Bars */}
        <div className={`voice-waves ${showWaves ? "active" : ""}`}>
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className="yasmina-status">{statusHeadline}</div>

        {/* Live session controls (Mute / Interrupt / End) */}
        {isLiveEnabled && liveActive && (
          <div className="live-controls-bar">
            <button
              type="button"
              className={`btn-live-ctrl ${liveSession.muted ? "muted" : ""}`}
              onClick={liveSession.toggleMute}
            >
              {liveSession.muted ? "تشغيل الميكروفون" : "كتم الميكروفون"}
            </button>

            {liveStatus === "speaking" && (
              <button
                type="button"
                className="btn-barge-in"
                onClick={liveSession.interrupt}
              >
                ■ قاطع رون
              </button>
            )}

            <button
              type="button"
              className="btn-live-end"
              onClick={() => void liveSession.disconnect()}
            >
              إنهاء المحادثة
            </button>
          </div>
        )}

        {/* Fallback live transcript while listening */}
        {!isLiveEnabled && isListening && (
          <div className="yasmina-live-transcript">
            {interimText || "جاري الاستماع لصوتك باللهجة المصرية..."}
          </div>
        )}

        {/* Fallback interrupt button */}
        {!isLiveEnabled && isSpeaking && (
          <button type="button" className="btn-barge-in" onClick={onInterrupt}>
            ■ قاطع رون واسأل حاجة تانية
          </button>
        )}

        {activeError && <div className="yasmina-error">{activeError}</div>}

        {/* Live Captions Card */}
        {(captionBot || captionUser) && (isLiveEnabled || !isListening) && (
          <div className="yasmina-caption-card">
            {captionUser && (
              <div className="caption-user">أنت قلت: «{captionUser}»</div>
            )}
            {captionBot && <div className="caption-bot">{captionBot}</div>}
            {!isLiveEnabled &&
              lastResponse?.evidence_status === "grounded" &&
              lastResponse.source_references.length > 0 && (
                <div className="caption-sources">
                  {lastResponse.source_references.map((ref) => (
                    <span key={ref.chunk_id} className="caption-source-pill">
                      المصدر: {ref.source_title} (ص {ref.page_number})
                    </span>
                  ))}
                </div>
              )}
          </div>
        )}
      </div>

      {/* Quick Conversational Chips */}
      <div className="yasmina-footer">
        <div className="yasmina-chips">
          {(captionBot ? QUICK_FOLLOWUPS : lesson.starter_questions).map(
            (chip) => (
              <button
                key={chip}
                type="button"
                className="yasmina-chip"
                onClick={() => handleChipClick(chip)}
                disabled={isLiveEnabled ? liveStatus === "connecting" : isThinking}
              >
                {chip}
              </button>
            )
          )}
        </div>
        <div className="yasmina-privacy">
          {isLiveEnabled
            ? "صوت مباشر فوري عبر Gemini Live (مفتاح التشفير محمي على الخادم ولا يُحفظ أي تسجيل صوتي)"
            : "الميكروفون يعمل فقط داخل الجلسة الصوتية وبمؤشر واضح — لا يتم حفظ أي تسجيلات صوتية"}
        </div>
      </div>
    </div>
  );
}
