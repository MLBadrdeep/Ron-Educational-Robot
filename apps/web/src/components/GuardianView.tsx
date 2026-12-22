import { useCallback, useEffect, useState } from "react";
import {
  api,
  type CurriculumTreeResponse,
  type GuardianOverviewResponse,
  type HealthResponse,
  type UploadCurriculumResponse,
  type UploadedDocumentOut,
} from "../api";

interface GuardianViewProps {
  learnerId: string;
  health: HealthResponse | null;
  curriculum: CurriculumTreeResponse | null;
  onCurriculumChanged: () => void;
}

export function GuardianView({
  learnerId,
  health,
  curriculum,
  onCurriculumChanged,
}: GuardianViewProps) {
  const [overview, setOverview] = useState<GuardianOverviewResponse | null>(null);
  const [documents, setDocuments] = useState<UploadedDocumentOut[]>([]);
  const [ingestTab, setIngestTab] = useState<"file" | "text">("file");

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetMode, setTargetMode] = useState<"existing" | "new">("existing");
  const [lessonId, setLessonId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newUnitTitle, setNewUnitTitle] = useState("دروس مرفوعة");
  const [fileSourceTitle, setFileSourceTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadCurriculumResponse | null>(null);

  // Manual chunk state
  const [sourceTitle, setSourceTitle] = useState("ملاحظة إضافية من ولي الأمر / المدرس");
  const [pageNumber, setPageNumber] = useState(1);
  const [contentAr, setContentAr] = useState("");

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [ov, docs] = await Promise.all([
      api.getGuardianOverview(learnerId),
      api.getUploadedDocuments(),
    ]);
    setOverview(ov);
    setDocuments(docs);
  }, [learnerId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const firstSub = curriculum?.grades[0]?.subjects[0];
    if (!subjectId && firstSub) {
      setSubjectId(firstSub.id);
    }
    if (!lessonId && firstSub?.lessons[0]) {
      setLessonId(firstSub.lessons[0].id);
    }
  }, [curriculum, lessonId, subjectId]);

  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setUploadResult(null);

    if (!selectedFile) {
      setErrorMsg("يرجى اختيار ملف (PDF أو Word أو نص) أولاً.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("lesson_id", targetMode === "new" ? "__new__" : lessonId);
    if (fileSourceTitle.trim()) {
      formData.append("source_title", fileSourceTitle.trim());
    }
    if (targetMode === "new") {
      formData.append("subject_id", subjectId);
      formData.append("new_lesson_title", newLessonTitle.trim());
      formData.append("new_unit_title", newUnitTitle.trim() || "دروس مرفوعة");
    }

    setUploading(true);
    try {
      const res = await api.uploadCurriculumFile(formData);
      setUploadResult(res);
      setSelectedFile(null);
      setFileSourceTitle("");
      setNewLessonTitle("");
      setStatusMsg(
        `تم رفع «${res.filename}» وتقطيعه إلى ${res.chunks_created} فقرة مفهرسة داخل درس «${res.lesson_title_ar}» بنجاح!`
      );
      await loadData();
      onCurriculumChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "فشل رفع الملف.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (docId: string, filename: string) => {
    setErrorMsg(null);
    const res = await api.deleteUploadedDocument(docId);
    setStatusMsg(`تم حذف الملف «${filename}» وعدد ${res.deleted_chunks} فقرة مرتبطة به.`);
    await loadData();
    onCurriculumChanged();
  };

  const handleAddChunk = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!lessonId || contentAr.trim().length < 15) return;
    await api.addChunk({
      lesson_id: lessonId,
      source_title: sourceTitle.trim(),
      page_number: pageNumber,
      content_ar: contentAr.trim(),
    });
    setContentAr("");
    setStatusMsg("تمت إضافة الفقرة وفهرستها في محرك البحث (RAG) بنجاح! جرب تسأل رون عنها الآن.");
    onCurriculumChanged();
  };

  const handleClearHistory = async () => {
    const res = await api.clearHistory(learnerId);
    setStatusMsg(`تم مسح ${res.deleted_turns} رسالة من سجل المحادثات بنجاح.`);
    loadData();
  };

  return (
    <div className="guardian-shell">
      <div className="guardian-header">
        <div>
          <h1>بوابة ولي الأمر والمتابعة</h1>
          <p className="muted">
            رفع ملفات المناهج (PDF / Word / TXT)، مراقبة تقدم الطالب، سجل الأمان، وحالة الذكاء الاصطناعي المحلي.
          </p>
        </div>
        {health && (
          <div className="runtime-pill">
            <span>المحرك النشط:</span>
            <strong>{health.ai_provider_active}</strong>
            <span className="sep">|</span>
            <span>قاعدة البيانات:</span>
            <strong>{health.database_backend}</strong>
          </div>
        )}
      </div>

      {statusMsg && <div className="info-banner">{statusMsg}</div>}
      {errorMsg && <div className="error-banner-inline">{errorMsg}</div>}

      {overview && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">الطالب</span>
              <strong className="stat-val">{overview.display_name}</strong>
              <span className="muted">{overview.grade_name_ar} ({overview.age} سنوات)</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">النجوم المكتسبة</span>
              <strong className="stat-val gold">★ {overview.stars_earned}</strong>
              <span className="muted">إجابات موثقة: {overview.grounded_count}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">أسئلة خارج المنهج (امتناع)</span>
              <strong className="stat-val">{overview.abstained_count}</strong>
              <span className="muted">التزام صارم بالمنهج</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">تدخلات الأمان</span>
              <strong className="stat-val danger">{overview.safety_blocked_count}</strong>
              <span className="muted">حماية 3 طبقات مفعّلة</span>
            </div>
          </div>

          <div className="guardian-grid">
            {/* Curriculum Ingestion Card (File Upload + Manual Chunk) */}
            <section className="panel-card">
              <div className="panel-head-row">
                <h2>إدارة محتوى المنهج (RAG)</h2>
                <div className="mini-tabs">
                  <button
                    type="button"
                    className={ingestTab === "file" ? "active" : ""}
                    onClick={() => setIngestTab("file")}
                  >
                    رفع ملف (PDF/Word)
                  </button>
                  <button
                    type="button"
                    className={ingestTab === "text" ? "active" : ""}
                    onClick={() => setIngestTab("text")}
                  >
                    فقرة نصية
                  </button>
                </div>
              </div>

              {ingestTab === "file" ? (
                <form className="chunk-form" onSubmit={handleUploadFile}>
                  <label className="file-dropzone">
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.md"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setSelectedFile(f);
                        if (f && !fileSourceTitle) {
                          setFileSourceTitle(f.name.replace(/\.[^.]+$/, ""));
                        }
                      }}
                    />
                    <strong>
                      {selectedFile
                        ? `الملف المختار: ${selectedFile.name} (${Math.max(1, Math.round(selectedFile.size / 1024))} KB)`
                        : "اضغط لاختيار ملف منهج (PDF أو DOCX أو TXT أو MD)"}
                    </strong>
                    <span className="muted">الحد الأقصى 15 ميجابايت — يتم التقطيع والفهرسة محلياً بالكامل</span>
                  </label>

                  <div className="radio-row">
                    <label className="toggle-label">
                      <input
                        type="radio"
                        name="targetMode"
                        checked={targetMode === "existing"}
                        onChange={() => setTargetMode("existing")}
                      />
                      <span>إضافة إلى درس موجود</span>
                    </label>
                    <label className="toggle-label">
                      <input
                        type="radio"
                        name="targetMode"
                        checked={targetMode === "new"}
                        onChange={() => setTargetMode("new")}
                      />
                      <span>إنشاء درس جديد لهذا الملف</span>
                    </label>
                  </div>

                  {targetMode === "existing" ? (
                    <label>
                      الدرس المستهدف
                      <select value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
                        {curriculum?.grades.map((g) =>
                          g.subjects.map((s) =>
                            s.lessons.map((l) => (
                              <option key={l.id} value={l.id}>
                                {g.name_ar} — {s.name_ar} — {l.title_ar}
                              </option>
                            ))
                          )
                        )}
                      </select>
                    </label>
                  ) : (
                    <>
                      <label>
                        الصف والمادة
                        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                          {curriculum?.grades.map((g) =>
                            g.subjects.map((s) => (
                              <option key={s.id} value={s.id}>
                                {g.name_ar} — {s.name_ar}
                              </option>
                            ))
                          )}
                        </select>
                      </label>
                      <div className="form-row">
                        <label>
                          عنوان الدرس الجديد
                          <input
                            type="text"
                            placeholder="مثلاً: الطاقة والحركة"
                            value={newLessonTitle}
                            onChange={(e) => setNewLessonTitle(e.target.value)}
                            required
                          />
                        </label>
                        <label>
                          اسم الوحدة
                          <input
                            type="text"
                            value={newUnitTitle}
                            onChange={(e) => setNewUnitTitle(e.target.value)}
                          />
                        </label>
                      </div>
                    </>
                  )}

                  <label>
                    اسم المصدر (يظهر للطالب في الاستشهاد)
                    <input
                      type="text"
                      placeholder="مثلاً: كتاب العلوم — الوزارة 2026"
                      value={fileSourceTitle}
                      onChange={(e) => setFileSourceTitle(e.target.value)}
                    />
                  </label>

                  <button type="submit" className="btn-primary" disabled={uploading || !selectedFile}>
                    {uploading ? "جاري استخراج النص وفهرسة الفقرات..." : "رفع وفهرسة الملف في المنهج"}
                  </button>

                  {uploadResult && uploadResult.preview_chunks.length > 0 && (
                    <div className="preview-box">
                      <div className="preview-title">
                        معاينة أول فقرة مستخرجة ({uploadResult.pages_processed} صفحات — {uploadResult.chunks_created} فقرة):
                      </div>
                      <p className="muted">{uploadResult.preview_chunks[0]}...</p>
                    </div>
                  )}
                </form>
              ) : (
                <form className="chunk-form" onSubmit={handleAddChunk}>
                  <label>
                    الدرس المستهدف
                    <select value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
                      {curriculum?.grades.map((g) =>
                        g.subjects.map((s) =>
                          s.lessons.map((l) => (
                            <option key={l.id} value={l.id}>
                              {g.name_ar} — {s.name_ar} — {l.title_ar}
                            </option>
                          ))
                        )
                      )}
                    </select>
                  </label>

                  <div className="form-row">
                    <label>
                      اسم المصدر / الكتاب
                      <input
                        type="text"
                        value={sourceTitle}
                        onChange={(e) => setSourceTitle(e.target.value)}
                        required
                      />
                    </label>
                    <label style={{ maxWidth: 120 }}>
                      رقم الصفحة
                      <input
                        type="number"
                        min={1}
                        value={pageNumber}
                        onChange={(e) => setPageNumber(Number(e.target.value))}
                        required
                      />
                    </label>
                  </div>

                  <label>
                    نص الفقرة التعليمية
                    <textarea
                      rows={4}
                      placeholder="اكتب فقرة تعليمية واضحة (15 حرفاً على الأقل)..."
                      value={contentAr}
                      onChange={(e) => setContentAr(e.target.value)}
                      required
                    />
                  </label>

                  <button type="submit" className="btn-primary">
                    حفظ وفهرسة في المنهج
                  </button>
                </form>
              )}

              {/* Uploaded Files List */}
              {documents.length > 0 && (
                <div className="docs-list-box">
                  <h3>الملفات المرفوعة حالياً ({documents.length})</h3>
                  {documents.map((doc) => (
                    <div key={doc.id} className="doc-row">
                      <div>
                        <strong>{doc.filename}</strong>
                        <div className="muted">
                          {doc.lesson_title_ar} — {doc.pages_processed} صفحات — {doc.chunks_created} فقرة
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-danger-outline"
                        onClick={() => handleDeleteDocument(doc.id, doc.filename)}
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Safety Events & History */}
            <section className="panel-card">
              <div className="panel-head-row">
                <h2>سجل المحادثات والأمان</h2>
                <button type="button" className="btn-danger-outline" onClick={handleClearHistory}>
                  مسح سجل المحادثات
                </button>
              </div>

              {overview.safety_events.length > 0 && (
                <div className="safety-box">
                  <h3>تنبيهات الأمان المسجلة</h3>
                  {overview.safety_events.map((ev) => (
                    <div key={ev.id} className="safety-row">
                      <span className="badge-danger">{ev.category}</span>
                      <span>{ev.note_ar}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="history-list">
                {overview.recent_turns.length === 0 ? (
                  <p className="muted">لا توجد محادثات مسجلة بعد.</p>
                ) : (
                  overview.recent_turns.map((turn) => (
                    <div key={turn.id} className="history-item">
                      <div className="history-meta">
                        <span className={`badge-${turn.evidence_status}`}>
                          {turn.evidence_status === "grounded"
                            ? "موثق من المنهج"
                            : turn.evidence_status === "abstained"
                            ? "خارج المنهج"
                            : "محجوب أمنياً"}
                        </span>
                        <span className="muted">
                          {turn.input_mode === "voice_ptt" ? "صوت (Push-to-Talk)" : "نص"} —{" "}
                          {turn.ai_provider}
                        </span>
                      </div>
                      <div className="history-q">سؤال الطالب: {turn.user_message}</div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
