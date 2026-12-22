import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  api,
  type ChatAskResponse,
  type CurriculumTreeResponse,
  type GradeOut,
  type HealthResponse,
  type LessonOut,
  type SubjectOut,
  type VoiceConfigResponse,
} from "./api";
import { GuardianView } from "./components/GuardianView";
import { QuizPanel } from "./components/QuizPanel";
import { RonMascot, type RonMood } from "./components/RonMascot";
import { VoiceCompanionStage } from "./components/VoiceCompanionStage";
import { useGeminiLiveSession } from "./hooks/useGeminiLiveSession";
import { useVoice } from "./hooks/useVoice";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  inputMode?: "text" | "voice_ptt";
  response?: ChatAskResponse;
}

const LEARNER_ID = "learner-youssef";

export default function App() {
  const [view, setView] = useState<"student" | "guardian">("student");
  const [studentTab, setStudentTab] = useState<"voice" | "chat" | "quiz">("voice");
  const [continuousFlow, setContinuousFlow] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [voiceConfig, setVoiceConfig] = useState<VoiceConfigResponse | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumTreeResponse | null>(null);
  const liveSession = useGeminiLiveSession();
  const [selectedGradeId, setSelectedGradeId] = useState<string>("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [stars, setStars] = useState(5);
  const [apiError, setApiError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const [h, tree, ov, vc] = await Promise.all([
        api.getHealth(),
        api.getCurriculumTree(),
        api.getGuardianOverview(LEARNER_ID),
        api.getVoiceConfig().catch(() => null),
      ]);
      setHealth(h);
      setCurriculum(tree);
      setStars(ov.stars_earned);
      if (vc) setVoiceConfig(vc);
      setApiError(null);

      if (!selectedGradeId && tree.grades.length > 0) {
        const g = tree.grades[0];
        const s = g.subjects[0];
        const l = s?.lessons[0];
        setSelectedGradeId(g.id);
        if (s) setSelectedSubjectId(s.id);
        if (l) setSelectedLessonId(l.id);
      }
    } catch {
      setApiError("تعذر الاتصال بخادم رون (API). تأكد من تشغيل الخادم وإعدادات الاتصال.");
    }
  }, [selectedGradeId]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const currentGrade: GradeOut | undefined = useMemo(
    () => curriculum?.grades.find((g) => g.id === selectedGradeId),
    [curriculum, selectedGradeId]
  );

  const currentSubject: SubjectOut | undefined = useMemo(
    () => currentGrade?.subjects.find((s) => s.id === selectedSubjectId),
    [currentGrade, selectedSubjectId]
  );

  const currentLesson: LessonOut | undefined = useMemo(
    () => currentSubject?.lessons.find((l) => l.id === selectedLessonId),
    [currentSubject, selectedLessonId]
  );

  const sendQuestion = useCallback(
    async (text: string, mode: "text" | "voice_ptt") => {
      const trimmed = text.trim();
      if (!trimmed || !selectedGradeId || !selectedSubjectId || !selectedLessonId || sending) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed,
        inputMode: mode,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInputText("");
      setSending(true);
      if (studentTab === "quiz") setStudentTab("chat");

      try {
        const res = await api.askRon({
          learner_id: LEARNER_ID,
          grade_id: selectedGradeId,
          subject_id: selectedSubjectId,
          lesson_id: selectedLessonId,
          message: trimmed,
          input_mode: mode,
        });
        setStars(res.stars_earned);
        const botMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: res.answer_text,
          response: res,
        };
        setMessages((prev) => [...prev, botMsg]);
        if (voice.autoSpeak) {
          voice.speak(res.answer_text);
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            text: "حصلت مشكلة بسيطة في الاتصال بالخادم المحلي. جرب تسألني تاني!",
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedGradeId, selectedSubjectId, selectedLessonId, sending]
  );

  const studentTabRef = useRef(studentTab);
  studentTabRef.current = studentTab;
  const continuousFlowRef = useRef(continuousFlow);
  continuousFlowRef.current = continuousFlow;

  const voice = useVoice(
    useCallback(
      (transcript: string) => {
        sendQuestion(transcript, "voice_ptt");
      },
      [sendQuestion]
    ),
    useCallback(() => {
      // In live voice companion mode with continuous flow enabled,
      // gently re-arm microphone after Ron finishes speaking (like Yasmina)
      if (studentTabRef.current === "voice" && continuousFlowRef.current) {
        window.setTimeout(() => {
          if (studentTabRef.current === "voice" && continuousFlowRef.current) {
            voice.startListening();
          }
        }, 700);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSelectGrade = (grade: GradeOut) => {
    void liveSession.disconnect();
    setSelectedGradeId(grade.id);
    const firstSub = grade.subjects[0];
    setSelectedSubjectId(firstSub?.id || "");
    setSelectedLessonId(firstSub?.lessons[0]?.id || "");
    setMessages([]);
  };

  const handleSelectSubject = (subj: SubjectOut) => {
    void liveSession.disconnect();
    setSelectedSubjectId(subj.id);
    setSelectedLessonId(subj.lessons[0]?.id || "");
    setMessages([]);
  };

  const handleSelectLesson = (lesson: LessonOut) => {
    void liveSession.disconnect();
    setSelectedLessonId(lesson.id);
    setMessages([]);
  };

  const ronMood: RonMood = voice.isListening
    ? "listening"
    : sending
    ? "thinking"
    : voice.isSpeaking
    ? "speaking"
    : messages.length > 0 && messages[messages.length - 1]?.response?.evidence_status === "grounded"
    ? "happy"
    : "idle";

  return (
    <div className="app-root">
      {/* Top Navigation Bar */}
      <header className="topbar">
        <div className="brand-group">
          <span className="brand-mark">رون</span>
          <span className="brand-sub">رفيق المذاكرة الذكي (نسخة تجريبية أوفلاين)</span>
        </div>

        <div className="topbar-actions">
          <div className="star-pill" title="النجوم المكتسبة">
            <span>★</span>
            <strong>{stars}</strong>
          </div>

          {health && (
            <span className={`engine-badge ${health.ollama_available ? "ollama" : "mock"}`}>
              {health.ollama_available ? `Ollama: ${health.ollama_model}` : "وضع تجريبي ذكي"}
            </span>
          )}

          <div className="view-switch">
            <button
              type="button"
              className={view === "student" ? "active" : ""}
              onClick={() => setView("student")}
            >
              مساحة الطالب
            </button>
            <button
              type="button"
              className={view === "guardian" ? "active" : ""}
              onClick={() => {
                voice.stopSpeaking();
                void liveSession.disconnect();
                setView("guardian");
              }}
            >
              بوابة ولي الأمر
            </button>
          </div>
        </div>
      </header>

      {apiError && <div className="error-banner">{apiError}</div>}

      {view === "guardian" ? (
        <GuardianView
          learnerId={LEARNER_ID}
          health={health}
          curriculum={curriculum}
          onCurriculumChanged={loadBootstrap}
        />
      ) : (
        <main className="student-layout">
          {/* Curriculum Sidebar */}
          <aside className="sidebar">
            <div className="sidebar-section">
              <div className="section-title">اختر الصف الدراسي</div>
              <div className="pill-row">
                {curriculum?.grades.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`grade-btn ${g.id === selectedGradeId ? "active" : ""}`}
                    onClick={() => handleSelectGrade(g)}
                  >
                    {g.name_ar}
                  </button>
                ))}
              </div>
            </div>

            <div className="sidebar-section">
              <div className="section-title">المادة</div>
              <div className="pill-row">
                {currentGrade?.subjects.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`subj-btn ${s.id === selectedSubjectId ? "active" : ""}`}
                    onClick={() => handleSelectSubject(s)}
                  >
                    {s.name_ar}
                  </button>
                ))}
              </div>
            </div>

            <div className="sidebar-section">
              <div className="section-title">الدروس المتاحة</div>
              <div className="lesson-list">
                {currentSubject?.lessons.map((les) => (
                  <button
                    key={les.id}
                    type="button"
                    className={`lesson-card ${les.id === selectedLessonId ? "active" : ""}`}
                    onClick={() => handleSelectLesson(les)}
                  >
                    <div className="lesson-unit">{les.unit_title_ar}</div>
                    <div className="lesson-title">{les.title_ar}</div>
                    <div className="lesson-meta">{les.chunk_count} فقرات معتمدة</div>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Study Desk */}
          <section className="study-desk">
            {/* Lesson Header + Ron Mascot */}
            <div className="desk-header">
              <div className="desk-identity">
                <RonMascot mood={ronMood} size={74} />
                <div>
                  <div className="desk-lesson-title">
                    {currentLesson?.title_ar || "اختر درساً لنبدأ المذاكرة"}
                  </div>
                  <p className="desk-lesson-summary">{currentLesson?.summary_ar}</p>
                </div>
              </div>

              <div className="desk-mode-tabs">
                <button
                  type="button"
                  className={studentTab === "voice" ? "active voice-tab" : "voice-tab"}
                  onClick={() => setStudentTab("voice")}
                >
                  مناقشة صوتية حية
                </button>
                <button
                  type="button"
                  className={studentTab === "chat" ? "active" : ""}
                  onClick={() => {
                    voice.stopListening();
                    void liveSession.disconnect();
                    setStudentTab("chat");
                  }}
                >
                  المحادثة النصية
                </button>
                <button
                  type="button"
                  className={studentTab === "quiz" ? "active" : ""}
                  onClick={() => {
                    voice.stopListening();
                    voice.stopSpeaking();
                    void liveSession.disconnect();
                    setStudentTab("quiz");
                  }}
                >
                  اختبر نفسك
                </button>
              </div>
            </div>

            {studentTab === "voice" && currentLesson ? (
              <VoiceCompanionStage
                lesson={currentLesson}
                learnerId={LEARNER_ID}
                voiceConfig={voiceConfig}
                liveSession={liveSession}
                mood={ronMood}
                isListening={voice.isListening}
                isSpeaking={voice.isSpeaking}
                isThinking={sending}
                interimText={voice.interimText}
                voiceError={voice.voiceError}
                continuousFlow={continuousFlow}
                onToggleContinuousFlow={setContinuousFlow}
                lastUserText={
                  [...messages].reverse().find((m) => m.role === "user")?.text || null
                }
                lastBotText={
                  [...messages].reverse().find((m) => m.role === "assistant")?.text || null
                }
                lastResponse={
                  [...messages].reverse().find((m) => m.role === "assistant")?.response
                }
                onOrbClick={() => {
                  if (voice.isListening) {
                    voice.stopListening();
                  } else if (voice.isSpeaking) {
                    voice.stopSpeaking();
                    voice.startListening();
                  } else {
                    voice.startListening();
                  }
                }}
                onInterrupt={() => {
                  voice.stopSpeaking();
                  voice.startListening();
                }}
                onQuickPrompt={(prompt) => sendQuestion(prompt, "voice_ptt")}
                onExitToChat={() => {
                  voice.stopListening();
                  setStudentTab("chat");
                }}
              />
            ) : studentTab === "quiz" && currentLesson ? (
              <QuizPanel
                lessonId={currentLesson.id}
                lessonTitle={currentLesson.title_ar}
                learnerId={LEARNER_ID}
                onStarsUpdated={setStars}
                onSpeak={voice.autoSpeak ? voice.speak : undefined}
              />
            ) : (
              <>
                {/* Conversation Stream */}
                <div className="chat-stream">
                  {messages.length === 0 && currentLesson && (
                    <div className="welcome-box">
                      <h3>أهلاً يا يوسف! أنا رون</h3>
                      <p>
                        اضغط على زر الميكروفون وتكلم معايا باللهجة المصرية، أو اضغط على أي سؤال جاهز
                        تحت عشان نبدأ درس <strong>«{currentLesson.title_ar}»</strong>:
                      </p>
                      <div className="starter-grid">
                        {currentLesson.starter_questions.map((q) => (
                          <button
                            key={q}
                            type="button"
                            className="starter-chip"
                            onClick={() => sendQuestion(q, "text")}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {messages.map((msg) => (
                    <div key={msg.id} className={`msg-row ${msg.role}`}>
                      <div className={`msg-bubble ${msg.role}`}>
                        {msg.inputMode === "voice_ptt" && (
                          <div className="voice-tag">سؤال صوتي (Push-to-Talk)</div>
                        )}
                        <div className="msg-text">{msg.text}</div>

                        {msg.role === "assistant" && msg.response && (
                          <div className="msg-footer">
                            {msg.response.evidence_status === "grounded" &&
                              msg.response.source_references.length > 0 && (
                                <div className="citations">
                                  {msg.response.source_references.map((ref) => (
                                    <span key={ref.chunk_id} className="citation-pill" title={ref.excerpt}>
                                      المصدر: {ref.source_title} (ص {ref.page_number})
                                    </span>
                                  ))}
                                </div>
                              )}

                            {msg.response.evidence_status === "abstained" && (
                              <span className="status-tag abstained">
                                خارج محتوى الدرس الحالي — لم أؤلف إجابة
                              </span>
                            )}

                            {msg.response.evidence_status === "safety_blocked" && (
                              <span className="status-tag blocked">حماية الأطفال مفعّلة</span>
                            )}

                            {voice.ttsSupported && (
                              <button
                                type="button"
                                className="btn-listen-again"
                                onClick={() => voice.speak(msg.text)}
                              >
                                اسمع الإجابة
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {sending && (
                    <div className="msg-row assistant">
                      <div className="msg-bubble assistant thinking-bubble">
                        رون يبحث في المنهج المعتمد...
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Voice + Text Composer */}
                <div className="composer-area">
                  {voice.isListening && (
                    <div className="listening-banner">
                      <span className="rec-dot" />
                      <span>
                        الميكروفون مفتوح الآن (اضغط إيقاف عند الانتهاء):{" "}
                        <strong>{voice.interimText || "اتكلم يا بطل، أنا سامعك..."}</strong>
                      </span>
                    </div>
                  )}

                  {voice.voiceError && <div className="voice-error">{voice.voiceError}</div>}

                  <div className="composer-row">
                    {/* Explicit Push-to-Talk Button (ADR-0005) */}
                    <button
                      type="button"
                      className={`ptt-btn ${voice.isListening ? "recording" : ""}`}
                      onClick={() =>
                        voice.isListening ? voice.stopListening() : voice.startListening()
                      }
                      title="اضغط للتحدث مع رون (Push-to-Talk)"
                    >
                      <span className="ptt-icon">{voice.isListening ? "■" : "🎤"}</span>
                      <span>{voice.isListening ? "إيقاف وإرسال" : "اضغط وتكلم"}</span>
                    </button>

                    <form
                      className="text-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendQuestion(inputText, "text");
                      }}
                    >
                      <input
                        type="text"
                        placeholder="أو اكتب سؤالك هنا باللهجة المصرية..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        disabled={sending}
                      />
                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={sending || !inputText.trim()}
                      >
                        اسأل رون
                      </button>
                    </form>
                  </div>

                  <div className="voice-controls-row">
                    <label className="toggle-label">
                      <input
                        type="checkbox"
                        checked={voice.autoSpeak}
                        onChange={(e) => voice.setAutoSpeak(e.target.checked)}
                      />
                      <span>انطق إجابات رون صوتياً تلقائياً</span>
                    </label>

                    {voice.isSpeaking && (
                      <button
                        type="button"
                        className="btn-stop-speak"
                        onClick={voice.stopSpeaking}
                      >
                        أوقف الصوت الآن
                      </button>
                    )}

                    <span className="privacy-note">
                      الميكروفون لا يعمل إلا عند الضغط (Push-to-Talk) ولا يتم حفظ أي تسجيلات صوتية
                    </span>
                  </div>
                </div>
              </>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
