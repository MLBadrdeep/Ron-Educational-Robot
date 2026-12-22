import type { ChatAskResponse, LessonOut } from "../api";
import { RonMascot, type RonMood } from "./RonMascot";

interface VoiceCompanionStageProps {
  lesson: LessonOut;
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
  const statusHeadline = isListening
    ? "سامعك يا بطل... اتكلم براحتك"
    : isThinking
    ? "ثانية واحدة، براجع الدرس..."
    : isSpeaking
    ? "رون بيتكلم معاك..."
    : "اضغط على رون واتكلم معاه في الدرس";

  return (
    <div className={`yasmina-stage state-${mood}`}>
      {/* Top status bar inside voice stage */}
      <div className="yasmina-topbar">
        <div className="yasmina-lesson-pill">
          <span className="live-dot" />
          <span>مناقشة صوتية: {lesson.title_ar}</span>
        </div>

        <div className="yasmina-top-controls">
          <label className="yasmina-loop-toggle">
            <input
              type="checkbox"
              checked={continuousFlow}
              onChange={(e) => onToggleContinuousFlow(e.target.checked)}
            />
            <span>حوار متواصل (يرد ويسمعك تلقائياً)</span>
          </label>
          <button type="button" className="btn-exit-voice" onClick={onExitToChat}>
            العودة للمحادثة النصية
          </button>
        </div>
      </div>

      {/* Center Luminous Orb + Mascot */}
      <div className="yasmina-center">
        <button
          type="button"
          className={`yasmina-orb-btn mood-${mood}`}
          onClick={onOrbClick}
          aria-label={isListening ? "إيقاف الاستماع" : "اضغط وتحدث مع رون"}
        >
          <span className="orb-ring ring-1" />
          <span className="orb-ring ring-2" />
          <span className="orb-core">
            <RonMascot mood={mood} size={118} />
          </span>
        </button>

        {/* Live Voice Equalizer Bars */}
        <div className={`voice-waves ${isListening || isSpeaking ? "active" : ""}`}>
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className="yasmina-status">{statusHeadline}</div>

        {/* Live Transcript while listening */}
        {isListening && (
          <div className="yasmina-live-transcript">
            {interimText || "جاري الاستماع لصوتك باللهجة المصرية..."}
          </div>
        )}

        {/* Interrupt / Barge-in button while speaking */}
        {isSpeaking && (
          <button type="button" className="btn-barge-in" onClick={onInterrupt}>
            ■ قاطع رون واسأل حاجة تانية
          </button>
        )}

        {voiceError && <div className="yasmina-error">{voiceError}</div>}

        {/* Live Captions Card */}
        {(lastBotText || lastUserText) && !isListening && (
          <div className="yasmina-caption-card">
            {lastUserText && <div className="caption-user">أنت قلت: «{lastUserText}»</div>}
            {lastBotText && <div className="caption-bot">{lastBotText}</div>}
            {lastResponse?.evidence_status === "grounded" &&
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
          {(lastBotText ? QUICK_FOLLOWUPS : lesson.starter_questions).map((chip) => (
            <button
              key={chip}
              type="button"
              className="yasmina-chip"
              onClick={() => onQuickPrompt(chip)}
              disabled={isThinking}
            >
              {chip}
            </button>
          ))}
        </div>
        <div className="yasmina-privacy">
          الميكروفون يعمل فقط داخل الجلسة الصوتية وبمؤشر واضح — لا يتم حفظ أي تسجيلات صوتية
        </div>
      </div>
    </div>
  );
}
