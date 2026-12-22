import { useEffect, useState } from "react";
import { api, type QuizQuestion, type QuizSubmitResponse } from "../api";

interface QuizPanelProps {
  lessonId: string;
  lessonTitle: string;
  learnerId: string;
  onStarsUpdated: (totalStars: number) => void;
  onSpeak?: (text: string) => void;
}

export function QuizPanel({
  lessonId,
  lessonTitle,
  learnerId,
  onStarsUpdated,
  onSpeak,
}: QuizPanelProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<QuizSubmitResponse | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setAnswers({});
    setSubmitted(null);
    api
      .generateQuiz(lessonId)
      .then((res) => {
        if (active) setQuestions(res.questions);
      })
      .catch(() => {
        if (active) setQuestions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lessonId]);

  const handleSelect = (qId: string, idx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  const handleSubmit = async () => {
    const correct = questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correct_index ? 1 : 0),
      0
    );
    const res = await api.submitQuiz({
      learner_id: learnerId,
      lesson_id: lessonId,
      correct_count: correct,
      total_count: questions.length,
    });
    setSubmitted(res);
    onStarsUpdated(res.total_stars);
    if (onSpeak) onSpeak(res.encouragement_ar);
  };

  if (loading) {
    return <div className="panel-card">جاري تجهيز أسئلة درس «{lessonTitle}»...</div>;
  }

  if (questions.length === 0) {
    return (
      <div className="panel-card">
        لا توجد أسئلة اختبار جاهزة لهذا الدرس بعد. ارجع للمحادثة واسأل رون مباشرة!
      </div>
    );
  }

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <div>
          <h2>اختبار سريع: {lessonTitle}</h2>
          <p className="muted">كل إجابة صحيحة بتكسبك نجمتين!</p>
        </div>
      </div>

      <div className="quiz-list">
        {questions.map((q, qIdx) => {
          const chosen = answers[q.id];
          return (
            <div key={q.id} className="quiz-card">
              <div className="quiz-q-title">
                <span className="q-num">{qIdx + 1}</span>
                <span>{q.question_ar}</span>
              </div>
              <div className="quiz-options">
                {q.options.map((opt, idx) => {
                  let cls = "quiz-opt";
                  if (chosen === idx) cls += " selected";
                  if (submitted) {
                    if (idx === q.correct_index) cls += " correct";
                    else if (chosen === idx && idx !== q.correct_index) cls += " wrong";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      onClick={() => handleSelect(q.id, idx)}
                      disabled={Boolean(submitted)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className="quiz-explanation">
                  <strong>التوضيح:</strong> {q.explanation_ar}
                  <div className="source-tag">{q.source_title}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted ? (
        <button
          type="button"
          className="btn-primary quiz-submit"
          disabled={!allAnswered}
          onClick={handleSubmit}
        >
          اعرض النتيجة واحسب النجوم
        </button>
      ) : (
        <div className="quiz-result-banner">
          <div className="result-stars">★ +{submitted.stars_added} نجوم</div>
          <p>{submitted.encouragement_ar}</p>
        </div>
      )}
    </div>
  );
}
