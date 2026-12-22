# RON — الوثيقة النهائية للمشروع
## RON Educational Companion Platform — Final Documentation Baseline V1.2

**الإصدار:** 1.2 — Final Documentation Baseline  
**تاريخ الوثيقة:** 14 ديسمبر 2026  
**الحالة:** مرجع تسليم هندسي موحد؛ التنفيذ يبدأ بعد اجتياز واعتماد بوابة M0  
**الجمهور المستهدف:** Software Engineers, AI/ML Engineers, Backend/Frontend Developers, QA, DevOps, Product Owners

---


> **مهم — حالة الاعتماد:** هذه هي النسخة المرجعية النهائية للتسليم الهندسي، وليست ادعاءً بأن كل التفاصيل التنفيذية قد تم اختبارها أو اعتمادها. القرارات الثابتة موضحة بوضوح، أما التقنيات المرشحة وموديلات AI ومواصفات الهاردوير النهائية فتظل غير معتمدة حتى اجتياز Benchmark ومراجعة المالك. لا يبدأ تنفيذ ميزات الإنتاج قبل اعتماد M0.

> **ترتيب القراءة الإلزامي:** ابدأ بهذه الوثيقة، ثم `docs/RON_DEVELOPER_GUIDE.md`، ثم `docs/IMPLEMENTATION_PLAN.md`، ثم جميع ملفات `docs/adr/`. أي تغيير جوهري يجب تسجيله في ADR جديد قبل التنفيذ.

# 1. الغرض من الوثيقة

هذه الوثيقة هي نقطة البداية الفنية لأي مبرمج أو فريق سينضم إلى مشروع Ron. وهي تشرح المشكلة التي يحلها المنتج، نطاق النسخة الأولى، المستخدمين، المعمارية، تدفق البيانات، وحدات النظام، نموذج البيانات، واجهات API الأولية، متطلبات الأمان والخصوصية، خطة التنفيذ، ومعايير القبول.

يجب قراءة هذه الوثيقة مع `IMPLEMENTATION_PLAN.md` وقرارات المعمارية ADRs. عند وجود تعارض، تكون قرارات ADR المعتمدة أحدث مرجع، ويجب تسجيل أي تغيير جديد في ADR بدلاً من تعديل السلوك ضمنياً.

## 1.1 حالة المشروع الحالية

| العنصر | الحالة |
|---|---|
| الرؤية ونطاق V1 | محددان |
| Dedicated local server | معتمد |
| Hardware upgrade | معتمد من حيث الاتجاه؛ المواصفات النهائية غير معتمدة |
| Egyptian Arabic voice | متطلب أساسي؛ النماذج غير مختارة |
| Fully offline operation | معتمد |
| Backend stack | مقترح: Python + FastAPI |
| Frontend stack | مقترح: React + TypeScript |
| Database | مقترح: PostgreSQL + pgvector |
| LLM / ASR / TTS | لم يتم اختيارها؛ تحتاج Benchmark |
| المناهج التجريبية | لم يتم تثبيت الصف والمواد النهائية |
| بدء البرمجة | لم يبدأ؛ يخضع لبوابة اعتماد M0 |

**تنبيه:** لا تعتبر أسماء التقنيات أو مواصفات الأجهزة المقترحة في هذه الوثيقة قرارات شراء أو اختيار موديل نهائي، إلا إذا وُصفت صراحة بأنها Approved.

---

# 2. الملخص التنفيذي والرؤية

Ron منصة مرافق تعليمي ذكي (AI Educational Companion) لطفل المرحلة الابتدائية. يتحدث الطفل مع Ron كتابةً أو صوتياً باللهجة المصرية، ويستطيع Ron شرح الدروس، تبسيط المفاهيم، تقديم أمثلة، إنشاء تدريبات، تقييم الإجابات، ومتابعة تطور المهارات. يعتمد الشرح المنهجي على محتوى تعليمي موثق ومحدد حسب الدولة والنظام التعليمي والصف والفصل والمادة والوحدة والدرس.

**التميّز الأساسي:** Ron ليس مساعداً عاماً يجيب عن أي شيء؛ بل مساعد تعليمي واعٍ بالسياق الدراسي، يربط الإجابة بالمصدر، ويصرّح بعدم المعرفة أو نقص المصدر.

## 2.1 مبادئ المنتج

1. الطفل هو المستخدم الأساسي، وولي الأمر هو صاحب سلطة الإعداد والموافقة.
2. Ron مساعد تعليمي وليس بديلاً عن المعلم أو ولي الأمر.
3. لا يدّعي Ron أنه إنسان أو كائن واعٍ أو يمتلك مشاعر حقيقية.
4. صحة المحتوى والمصدر أهم من سرعة إنتاج إجابة تبدو مقنعة.
5. التعلم يقاس على مستوى المهارة وبأدلة متعددة، لا بدرجة عامة فقط.
6. لا يتخذ نموذج اللغة قرارات صلاحيات أو حذف أو إجراءات نظامية.
7. الخصوصية والسلامة جزء من التصميم وليستا إضافات لاحقة.
8. تعمل وظائف الاستخدام الأساسية بالكامل دون اتصال بالإنترنت.
9. يبدأ المشروع برمجياً (Software-first)، ثم يدمج مع جهاز مادي لاحقاً.
10. تصميم المناهج متعدد الدول والأنظمة من البداية، مع إطلاق أولي على المناهج المصرية للمرحلة الابتدائية.

---

# 3. الأهداف ومؤشرات النجاح

## 3.1 أهداف V1

- إنشاء ملف طفل بإدارة ولي الأمر.
- اختيار الدولة والنظام التعليمي والصف والفصل والمادة.
- إدخال محتوى منهجي مرخص أو مسموح استخدامه، مع توثيق المصدر والإصدار.
- البحث داخل المحتوى واسترجاع أجزاء مرتبطة بالسؤال.
- شرح الدرس بلغة مناسبة للمرحلة العمرية وباللهجة المصرية.
- دعم المحادثة النصية والصوتية محلياً.
- إنشاء تدريبات وأسئلة مرتبطة بأهداف التعلم.
- تقييم الإجابات وتفسير الخطأ.
- حفظ تقدم الطفل على مستوى المهارة.
- تقديم ملخصات وتقارير لولي الأمر.
- تطبيق ضوابط السلامة والخصوصية.
- تشغيل المنظومة دون WAN/Internet بعد تجهيزها.

## 3.2 مؤشرات قياس أولية

الأرقام التالية أهداف قبول مبدئية وليست نتائج مثبتة. يجب تعريف مجموعة اختبار مستقلة، وقياس النتائج وتوثيقها قبل اعتمادها.

| المؤشر | الهدف الأولي | طريقة القياس |
|---|---:|---|
| دقة إجابات المنهج | >= 95% | عينة أسئلة يراجعها مختص تربوي |
| Traceability | 100% للإجابات المنهجية | وجود مرجع درس/صفحة/مصدر صالح |
| فهم اللهجة المصرية ASR | WER <= 20% | مجموعة صوت مصرية ممثلة ومتنوعة |
| طبيعية صوت TTS | >= 4/5 | تقييم بشري أعمى |
| زمن الاستجابة النصية | P95 < 5 ثوانٍ | على العتاد والنموذج المعتمدين |
| تشغيل الوظائف الأساسية Offline | 100% | اختبار فصل WAN |
| اختبارات السلامة الحرجة | 100% Pass | Test suite معتمدة |
| تسريب بيانات بين أولياء الأمور | صفر حالات | اختبارات Authorization/Isolation |
| Backup/Restore | نجاح كامل | استعادة على بيئة نظيفة |

لا يجوز عرض أي هدف على أنه تحقق إلا بعد إرفاق تقرير الاختبار وبيئة القياس وإصدار النموذج.

---

# 4. نطاق المنتج

## 4.1 داخل نطاق V1

- Student Web/Kiosk UI.
- Parent Dashboard.
- Parent authentication وإدارة ملفات الأطفال.
- Curriculum management متعدد الدول والأنظمة.
- رفع واستيراد ملفات PDF المسموح بها.
- استخراج النصوص وحفظ ترقيم الصفحات.
- OCR للملفات الممسوحة عند الحاجة.
- Curriculum RAG مع metadata filters.
- Local LLM inference.
- Local Egyptian Arabic ASR/TTS.
- Tutor conversation/session management.
- Exercises, questions, attempts, scoring.
- Skill progress and review recommendations.
- Parent reports and usage controls.
- Local backups, restore, offline updates.
- Monitoring and audit-safe logs.

## 4.2 خارج نطاق V1

- حركة ذاتية أو مشي أو قيادة محركات.
- تحكم مادي مستقل بواسطة LLM.
- تحليل كاميرا الطفل أو التعرف على الوجه.
- تسجيل صوتي مستمر أو مراقبة دائمة.
- تشخيص نفسي أو طبي أو تصنيف شخصية الطفل.
- شبكة اجتماعية أو محادثات مفتوحة مع مستخدمين خارجيين.
- الاعتماد على Cloud AI أو Cloud Speech أو Cloud database.
- تدريب Foundation Model من الصفر.
- دعم كل الدول والصفوف والمواد دفعة واحدة.

## 4.3 نطاق الإطلاق التجريبي

يتم اختيار **صف دراسي واحد ومادتين أو ثلاث مواد** كبداية، بعد التأكد من توفر محتوى مسموح ومراجعته. لا يُنصح بإدخال كل المناهج في أول إصدار؛ لأن ذلك يرفع تكلفة التحقق ويصعب عزل أخطاء الاسترجاع.

---

# 5. المستخدمون والأدوار والصلاحيات

| الدور | الصلاحيات |
|---|---|
| Child | بدء جلسة، اختيار مادة/درس متاح، سؤال، إجابة، تدريب، إنهاء الجلسة |
| Parent/Guardian | إنشاء ملف طفل، تحديد الصف والمناهج، إدارة الإعدادات، الموافقة، التقارير، حدود الاستخدام، التصدير/الحذف |
| Content Administrator | إدارة مصادر المنهج وإصداراتها وبياناتها الوصفية؛ دون صلاحية افتراضية لقراءة بيانات الطفل |
| System Administrator | تشغيل النظام وصيانته وإدارة النسخ الاحتياطية والنماذج |
| Developer/QA | بيئة تطوير وبيانات اصطناعية؛ لا وصول إلى بيانات أطفال حقيقية إلا بتفويض محدد ومؤقت |

## 5.1 قواعد التفويض

- كل طفل مرتبط بولي أمر أو مالك حساب مخول.
- كل طلب API يمر بفحص Authentication وAuthorization.
- لا يكفي إخفاء زر في الواجهة لمنع الوصول.
- يجب اختبار أن ولي أمر لا يستطيع قراءة أو تعديل طفل تابع لولي أمر آخر.
- صلاحيات النظام منفصلة عن صلاحيات إدارة المحتوى.
- لا يُمنح LLM أي صلاحية مباشرة على قاعدة البيانات أو ملفات النظام أو إعدادات الأمان.

---

# 6. المتطلبات الوظيفية

| ID | المتطلب | معيار تحقق مختصر |
|---|---|---|
| FR-01 | إنشاء وإدارة ملف طفل | إنشاء/تعديل الملف بواسطة ولي الأمر فقط |
| FR-02 | إعداد المنهج | تحديد الدولة والنظام والصف والفصل والمواد |
| FR-03 | إدخال مستند منهجي | قبول PDF مسموح، فحصه وتسجيل المصدر والإصدار |
| FR-04 | استخراج المحتوى | استخراج النص مع رقم الصفحة أو OCR |
| FR-05 | تنظيم المحتوى | ربط كل جزء بالمنهج والصف والمادة والوحدة والدرس |
| FR-06 | البحث المنهجي | استرجاع محتوى ضمن فلاتر الطفل والمنهج المحدد |
| FR-07 | شرح الدرس | إجابة مناسبة للعمر ومسنودة بمصدر |
| FR-08 | عدم اليقين | التصريح عند نقص المصدر أو غموض السؤال |
| FR-09 | التدريب | إنشاء/عرض أسئلة مرتبطة بهدف تعلم واضح |
| FR-10 | تقييم الإجابة | تصحيح حتمي للأسئلة الموضوعية وRubric للأسئلة المفتوحة |
| FR-11 | تقدم المهارات | حفظ أدلة الأداء لكل مهارة |
| FR-12 | التكيف | تعديل مستوى الشرح/السؤال بقواعد موثقة |
| FR-13 | مراجعة | اقتراح مراجعة لاحقة للمهارات غير المتقنة |
| FR-14 | المحادثة الصوتية | ASR/TTS محليان باللهجة المصرية |
| FR-15 | النص كبديل | استمرار الاستخدام عند تعطل الميكروفون أو الصوت |
| FR-16 | تحكم الطفل | إيقاف الصوت/الميكروفون وإنهاء الجلسة بوضوح |
| FR-17 | لوحة ولي الأمر | ملخص الجلسات والمهارات والوقت |
| FR-18 | حدود الاستخدام | حد يومي وراحة وإيقاف حسب إعداد ولي الأمر |
| FR-19 | إدارة البيانات | تصدير/حذف ملف الطفل حسب السياسة |
| FR-20 | Offline operation | الوظائف الأساسية تعمل عند فصل الإنترنت |

---

# 7. المتطلبات غير الوظيفية

## 7.1 الخصوصية

- تخزين البيانات محلياً على السيرفر المخصص.
- عدم إرسال صوت أو نصوص أو بيانات طفل إلى أي خدمة خارجية.
- عدم الاحتفاظ بالصوت الخام افتراضياً؛ المعالجة في الذاكرة ثم التخلص منه بعد التفريغ، إلا إذا فُعّلت ميزة محددة بموافقة واضحة وسياسة احتفاظ.
- تقليل البيانات المسجلة في Logs.
- تشفير البيانات الحساسة أثناء التخزين والاتصال المحلي.
- توفير آلية حذف موثقة مع بيان أثرها على النسخ الاحتياطية.

## 7.2 الاعتمادية

- Health checks لكل خدمة.
- حدود واضحة لإعادة المحاولة وTimeout.
- عدم فقد إجابة أو محاولة عند إعادة إرسال الطلب؛ استخدام Idempotency عند الحاجة.
- التعامل مع تعطل LLM أو ASR أو TTS برسالة مفهومة وFallback للنص.
- نسخ احتياطي دوري واختبار استعادة.

## 7.3 الأداء

- قياس زمن كل مرحلة منفصلة: ASR، Retrieval، LLM، TTS، API.
- قياس P50/P95/P99، وليس المتوسط فقط.
- اختبار حمل متزامن على العدد المستهدف من الأطفال.
- عدم تثبيت عدد الجلسات المتزامنة قبل Benchmark فعلي.
- مراقبة VRAM/RAM/CPU/temperature/storage.

## 7.4 قابلية الصيانة

- فصل الخدمات إلى Modules واضحة.
- API contracts موثقة ومصدرة عبر OpenAPI.
- Database migrations باستخدام Alembic.
- اختبارات آلية في CI.
- إدارة إعدادات من ملفات بيئة؛ لا أسرار داخل Git.
- تسجيل كل تغيير معماري في ADR.
- تثبيت إصدارات Dependencies والنماذج.

---

# 8. المعمارية التقنية المعتمدة

## 8.1 قرارات المعمارية

| القرار | القيمة | الحالة |
|---|---|---|
| التشغيل | Dedicated Server | Approved |
| الأجهزة | Hardware Upgrade | Approved direction; BOM pending benchmark |
| الاتصال | Fully Offline during operation | Approved |
| الصوت | Egyptian Arabic | Approved requirement; model pending benchmark |
| Backend | Python + FastAPI | Proposed baseline |
| Frontend | React + TypeScript + Vite | Proposed baseline |
| Database | PostgreSQL + pgvector | Proposed baseline |
| ORM/Migrations | SQLAlchemy 2 + Alembic | Proposed baseline |
| Containers | Docker Compose | Proposed baseline |
| Local LLM runtime | Ollama and/or llama.cpp | Candidates; benchmark required |
| ASR | whisper.cpp or equivalent local model | Candidate; benchmark required |
| TTS | Piper or other locally deployable model | Candidate; Egyptian quality must be proven |
| Embeddings | Multilingual local embedding model | Candidate; benchmark required |

## 8.2 Logical architecture

```text
[Child Device: Browser/Kiosk]
        | HTTPS over trusted LAN
        v
[Local Reverse Proxy / API Gateway]
        |
        v
[FastAPI Backend]
   |-- Authentication & Authorization
   |-- Child Profiles
   |-- Curriculum Service
   |-- Session Service
   |-- Assessment Service
   |-- Parent Reports
   |-- Safety Policy Service
        |
        v
[AI Orchestrator]
   |-- Speech Input Adapter -> Local ASR
   |-- Intent / Session State
   |-- Curriculum Retrieval -> PostgreSQL + pgvector
   |-- Tutor Context Builder
   |-- Local LLM Runtime
   |-- Output Safety/Grounding Checks
   |-- Speech Output Adapter -> Local Egyptian TTS
        |
        +--------------------+
        |                    |
        v                    v
[PostgreSQL]          [Local File Storage]
- users                - curriculum originals
- children             - extracted artifacts
- curriculum           - model files
- sessions             - backups
- assessments
- progress
- safety events
- vector embeddings

[Parent Device] -- trusted LAN --> [Parent Dashboard/API]
```

## 8.3 Deployment topology

- Dedicated AI Server: يستضيف Backend وAI Runtime وDatabase وStorage.
- Child Device: جهاز عرض/كمبيوتر/تابلت على الشبكة المحلية، لا يحتاج GPU ثقيل.
- Parent Device: يصل إلى لوحة ولي الأمر على الشبكة المحلية.
- Local Network: شبكة خاصة موثوقة؛ لا يلزم اتصال WAN لتشغيل المنتج.
- Server Firewall: يسمح فقط بالمنافذ المطلوبة من LAN، ويرفض الاتصالات الخارجية افتراضياً.
- الإدارة والتحديث: يتمان عبر وسيط محلي موثوق وحزم موقعة ومتحقق من سلامتها.

**Fully Offline definition:** بعد اكتمال التثبيت وتجهيز النماذج والمناهج، يجب أن تعمل جميع وظائف الطفل الأساسية دون اتصال WAN. قد يحتاج تجهيز الجهاز أول مرة إلى نقل ملفات تثبيت/نماذج ومناهج بطريقة Offline. لا يُسمح لأي مكوّن بإرسال بيانات إلى الإنترنت.

---

# 9. وحدات النظام ومسؤولياتها

## 9.1 Frontend

### Student Application
- اختيار المادة والدرس.
- شاشة محادثة بسيطة.
- زر Push-to-talk واضح.
- إظهار حالة الميكروفون: Idle / Listening / Processing / Speaking.
- عرض الشرح والمصدر عند الحاجة.
- زر إيقاف فوري للصوت والجلسة.
- إدخال نصي بديل.
- واجهة مناسبة للأطفال وإمكانية الوصول.

### Parent Dashboard
- تسجيل الدخول.
- إدارة ملفات الأطفال.
- اختيار المنهج والصف والمواد.
- إدارة مصادر المناهج.
- ضبط وقت الاستخدام والصوت والخصوصية.
- تقارير التقدم والجلسات.
- التصدير والحذف.

## 9.2 Backend API
مسؤول عن قواعد الأعمال والصلاحيات والتخزين والتنسيق بين الخدمات. لا يضع منطقاً تعليمياً حساساً داخل الواجهة الأمامية.

## 9.3 AI Orchestrator
يدير دورة المحادثة. لا ينفذ أوامر نظام ولا يملك صلاحية مباشرة على قاعدة البيانات. يتعامل مع الخدمات عبر Interfaces محددة.

## 9.4 Local LLM Service
- توليد الشرح وصياغة الأسئلة والتفسير.
- يتلقى فقط السياق الضروري.
- لا يُسمح له باختراع مصادر.
- يجب أن يخرج بيانات منظمة عند المهام التي تتطلب ذلك.
- لا يملك أدوات تنفيذ أو صلاحيات إدارية.

## 9.5 Curriculum Ingestion
- التحقق من نوع الملف وحجمه وبصمته.
- استخراج النص مع الصفحات.
- OCR عند الحاجة.
- مراجعة جودة الاستخراج.
- تقسيم المحتوى إلى Chunks.
- إنشاء Embeddings محلية.
- حفظ بيانات المصدر والإصدار.
- دعم إعادة الفهرسة عند تغيير نموذج Embedding.

## 9.6 Retrieval / RAG
- تطبيق فلاتر المنهج والصف والمادة والفصل قبل الاسترجاع.
- استرجاع المقاطع الأكثر صلة.
- إرجاع معرفات المصادر والصفحات.
- منع خلط مناهج أو صفوف أو إصدارات مختلفة.
- عدم إجبار النموذج على الإجابة إذا لم يكن السياق كافياً.

## 9.7 Voice Engine
- Local ASR: تحويل كلام الطفل إلى نص.
- Local TTS: توليد صوت مصري.
- VAD/endpointing عند الحاجة.
- إلغاء الكلام عند ضغط Stop أو عند مقاطعة الطفل.
- عدم التسجيل الدائم.
- توفير Text fallback.
- قياس زمن ASR وTTS منفصلين.

## 9.8 Assessment & Adaptive Learning
- تعريف Learning Objectives وSkill Tags.
- أنواع أسئلة متعددة.
- تصحيح حتمي للإجابات الموضوعية.
- Rubrics موثقة للإجابات المفتوحة.
- تقدير إتقان شفاف مبني على عدة محاولات.
- اقتراح مراجعة لاحقة.
- عدم اتخاذ قرارات مدرسية عالية التأثير بناءً على تقدير النموذج وحده.

## 9.9 Safety Service
- فحص المدخلات والمخرجات.
- سياسات مناسبة للعمر.
- حماية البيانات الشخصية.
- مقاومة Prompt Injection في الملفات.
- إيقاف المحتوى غير المناسب.
- تسجيل حدث أمان مختصر دون تخزين نص حساس غير ضروري.

---

# 10. تدفق جلسة تعليمية End-to-End

1. يسجل ولي الأمر الدخول ويختار الطفل والصف والمنهج.
2. يختار الطفل مادة أو درساً متاحاً.
3. ينشئ Backend جلسة مرتبطة بالطفل والمحتوى المحدد.
4. يبدأ الطفل الحديث أو يكتب سؤاله.
5. إذا كان صوتاً، يمر الصوت إلى Local ASR.
6. يحلل Orchestrator حالة الجلسة ونوع الطلب.
7. ينفذ Retrieval باستخدام فلاتر الدولة/النظام/الصف/الفصل/المادة/الدرس/الإصدار.
8. يبني Context محدوداً يحتوي المقاطع ذات الصلة ومصادرها.
9. يطلب من Local LLM صياغة شرح مناسب للعمر.
10. تمر الإجابة على فحص السلامة والارتباط بالمصدر.
11. إذا لم يوجد دليل كافٍ، يطلب Ron توضيحاً أو يصرح بعدم توفر المعلومة.
12. تعرض الإجابة نصياً، ثم يحولها TTS إلى صوت مصري عند تفعيل الصوت.
13. يقدم Ron سؤال تحقق أو تدريباً.
14. تحفظ الإجابة والمحاولة والمهارة والدليل.
15. عند انتهاء الجلسة ينشأ ملخص مناسب للطفل وملخص لولي الأمر.
16. تُحفظ البيانات محلياً وفق سياسة الاحتفاظ.

## 10.1 Session state machine

`IDLE -> LISTENING -> TRANSCRIBING -> UNDERSTANDING -> RETRIEVING -> GENERATING -> SAFETY_CHECK -> SPEAKING -> AWAITING_CHILD -> ENDING -> COMPLETED`

حالات الخطأ:
- `ASR_FAILED`
- `RETRIEVAL_EMPTY`
- `LLM_UNAVAILABLE`
- `SAFETY_BLOCKED`
- `TTS_FAILED`
- `CANCELLED`
- `TIMEOUT`

كل انتقال يجب أن يكون صريحاً وقابلاً للاختبار. يجب أن يؤدي Stop إلى إلغاء TTS وأي عمل قابل للإلغاء، لا مجرد إخفاء الصوت من الواجهة.

---

# 11. تصميم Curriculum RAG

## 11.1 هرمية المنهج

`Country -> Education System -> Academic Year -> Grade -> Term -> Subject -> Unit -> Lesson -> Learning Objective`

يجب عدم افتراض أن كل دولة تستخدم نفس التقسيمات؛ بعض الحقول قد تكون اختيارية أو تختلف تسميتها. لذلك تُصمم طبقة Curriculum لتكون قابلة للتهيئة.

## 11.2 Document ingestion

1. استلام ملف من مصدر مسموح.
2. فحص الامتداد وMIME والحجم وChecksum.
3. فحص الملف ضد الملفات التالفة والمحتوى النشط/الضار.
4. استخراج النص مع أرقام الصفحات.
5. OCR محلي للصفحات المصورة.
6. تسجيل جودة OCR والتحذيرات.
7. ربط المحتوى بالمنهج والصف والمادة والفصل.
8. تقسيم النص وفق العناوين والصفحات والمعنى.
9. إنشاء Embeddings محلية.
10. حفظ Chunks ومراجع المصدر.
11. تشغيل اختبارات عينة قبل تفعيل المحتوى.

## 11.3 Chunk metadata

الحقول المقترحة:
- `country_id`
- `education_system_id`
- `academic_year`
- `grade_id`
- `term_id`
- `subject_id`
- `unit_id`
- `lesson_id`
- `learning_objective_id`
- `document_id`
- `document_version`
- `page_start`
- `page_end`
- `language`
- `content_type`
- `chunk_index`
- `embedding_model_version`

## 11.4 قواعد الاسترجاع

- لا يتم البحث عبر كل المناهج بلا قيود.
- يجب تحديد منهج الطفل وسياق الدرس أولاً.
- لا تخلط طبعات أو سنوات دراسية مختلفة دون قاعدة صريحة.
- لا تعرض مرجع صفحة إلا إذا كان محفوظاً ويمكن التحقق منه.
- لا تعتبر أعلى نتيجة دليلاً كافياً وحدها؛ استخدم حد صلة يتم ضبطه بالتقييم.
- عند عدم كفاية الأدلة: اسأل أو امتنع عن الإجابة المنهجية.

## 11.5 Evaluation dataset

يجب إنشاء مجموعة اختبار تضم:
- أسئلة مباشرة من الدروس.
- أسئلة تحتاج دمج فقرتين.
- أسئلة باللهجة المصرية.
- أخطاء إملائية ونطقية شائعة.
- أسئلة خارج المنهج.
- أسئلة ملتبسة.
- أسئلة تتطلب الاعتراف بعدم المعرفة.
- مستندات بها OCR ضعيف.
- محتوى يتضمن Prompt Injection.

المقاييس:
- Recall@K.
- Precision@K.
- MRR أو NDCG عند الحاجة.
- Citation/page accuracy.
- Answer groundedness.
- Abstention accuracy.

---

# 12. الصوت المصري

## 12.1 متطلبات ASR

- فهم المصرية اليومية وليس العربية الفصحى فقط.
- التعامل مع نطق الأطفال وسرعات الكلام المختلفة.
- اختبار الضوضاء المنزلية وبعد الميكروفون.
- دعم كلمات المواد والأسماء والمصطلحات الدراسية.
- قياس WER وCER حسب الفئة.
- الاحتفاظ بنص التفريغ فقط عند الحاجة وبحسب سياسة البيانات.

## 12.2 متطلبات TTS

- صوت مصري طبيعي ومفهوم وغير آلي قدر الإمكان.
- نطق سليم للأرقام والكسور والمعادلات والمصطلحات.
- سرعة مناسبة لطفل ابتدائي.
- وقفات وتعبير صوتي غير مبالغ فيه.
- عدم استخدام صوت شخص حقيقي دون ترخيص وموافقة واضحة.
- تقييم بشري يشمل أولياء أمور ومراجعين لغويين.

**شرط حاسم:** لا يُقبل صوت عربي عام على أنه صوت مصري لمجرد أنه ينطق الحروف العربية. يجب اجتياز اختبار لهجة مصرية مستقل.

## 12.3 اختيار النماذج

النماذج المقترحة أسماء مرشحين فقط:
- ASR: whisper.cpp أو بديل محلي يدعم العربية.
- TTS: Piper baseline أو نموذج آخر قابل للتشغيل المحلي.
- LLM: نموذج متعدد اللغات مثل عائلة Qwen أو مرشح مكافئ.

لا اعتماد نهائي قبل:
- فحص الترخيص والاستخدام التجاري/التوزيعي.
- اختبار اللهجة المصرية.
- اختبار السلامة وجودة الشرح.
- قياس الذاكرة والسرعة.
- التحقق من إمكانية حفظ الملفات وتشغيلها دون اتصال.

---

# 13. قاعدة البيانات — الكيانات الأساسية

التصميم النهائي يتحدد في ERD وSQL migrations، لكن الكيانات الأساسية هي:

| الكيان | الغرض |
|---|---|
| `parents` | حسابات أولياء الأمور |
| `child_profiles` | ملفات الأطفال |
| `parent_child_links` | ربط وصلاحيات ولي الأمر والطفل عند الحاجة |
| `countries` | الدول |
| `education_systems` | الأنظمة التعليمية |
| `academic_years` | السنوات الدراسية |
| `grades` | الصفوف |
| `terms` | الفصول |
| `subjects` | المواد |
| `curricula` | تعريف المنهج وإصداره |
| `units` | الوحدات |
| `lessons` | الدروس |
| `learning_objectives` | أهداف التعلم |
| `documents` | ملفات المصادر الأصلية |
| `document_versions` | إصدارات الملفات |
| `document_chunks` | مقاطع النص وبياناتها |
| `embedding_records` | متجهات البحث وإصدار نموذجها |
| `sessions` | جلسات الطفل |
| `session_turns` | رسائل/أدوار الجلسة |
| `skills` | المهارات |
| `questions` | الأسئلة |
| `attempts` | محاولات الإجابة |
| `skill_mastery_events` | أدلة تقدم المهارات |
| `parent_controls` | إعدادات ولي الأمر |
| `consent_records` | الموافقات |
| `safety_events` | أحداث السلامة |
| `model_registry` | النماذج وإصداراتها وإعداداتها |
| `audit_events` | أحداث إدارية آمنة |

## 13.1 قواعد تصميم البيانات

- استخدام UUID أو معرفات ثابتة مناسبة.
- Foreign Keys وUnique Constraints.
- Indexes على `parent_id`, `child_id`, curriculum filters.
- Migrations فقط؛ لا تعديل يدوي غير موثق على الإنتاج.
- فصل الملفات الكبيرة عن جداول البيانات التشغيلية.
- كل Chunk مرتبط بمستند وإصدار وصفحة.
- كل Embedding مرتبط بنموذج وإصدار محدد.
- مراعاة حذف بيانات الطفل من الجداول والملفات والنسخ الاحتياطية وفق سياسة موثقة.
- استخدام UTC داخلياً وعرض الوقت المحلي في الواجهات.

---

# 14. API Specification — Initial Contract

كل المسارات تحت `/api/v1`. هذه قائمة أولية وليست OpenAPI نهائية. يجب تثبيت schemas، status codes، validation، pagination، error format، authentication، authorization، وidempotency قبل تنفيذ كل endpoint.

| Method | Endpoint | الوظيفة |
|---|---|---|
| POST | `/auth/login` | دخول ولي الأمر |
| POST | `/auth/logout` | إنهاء الجلسة |
| GET | `/me` | بيانات المستخدم الحالي |
| POST | `/children` | إنشاء ملف طفل |
| GET | `/children/{child_id}` | عرض ملف طفل مخول |
| PATCH | `/children/{child_id}` | تعديل ملف طفل |
| GET | `/children/{child_id}/curriculum` | عرض المنهج المتاح للطفل |
| POST | `/documents` | إدخال مستند منهجي |
| GET | `/documents/{document_id}/status` | حالة المعالجة |
| DELETE | `/documents/{document_id}` | حذف مستند بصلاحية |
| POST | `/sessions` | بدء جلسة |
| GET | `/sessions/{session_id}` | حالة/تفاصيل جلسة مخولة |
| POST | `/sessions/{session_id}/turn` | إرسال نص/تفريغ صوت |
| POST | `/sessions/{session_id}/end` | إنهاء جلسة |
| POST | `/lessons/{lesson_id}/practice` | بدء تدريب |
| POST | `/attempts` | تسجيل إجابة |
| GET | `/children/{child_id}/progress` | تقدم المهارات |
| GET | `/parent/reports` | تقارير ولي الأمر |
| PATCH | `/parent/controls/{child_id}` | إعدادات الاستخدام |
| DELETE | `/children/{child_id}/data` | طلب حذف بيانات الطفل |
| GET | `/health/live` | فحص حياة الخدمة |
| GET | `/health/ready` | فحص جاهزية الاعتماديات |

## 14.1 قواعد API

- لا يقبل endpoint معرف طفل دون التحقق من ملكية/صلاحية المستخدم.
- لا تعاد transcripts كاملة في Logs.
- استخدام Pydantic schemas للمدخلات والمخرجات.
- Error response موحد، مثل: `code`, `message`, `request_id`, `details`.
- لا تُكشف تفاصيل داخلية أو stack traces للعميل.
- الصوت يمكن أن يستخدم Streaming/WebSocket لاحقاً، لكن لا يضاف قبل تحديد متطلبات latency والأمان.
- توثيق حدود حجم الملفات والطلبات ومعدلات الاستخدام.

---

# 15. الأمن السيبراني والخصوصية وسلامة الطفل

## 15.1 نموذج التهديد

التهديدات التي يجب اختبارها:
- محاولة طفل الوصول إلى إعدادات ولي الأمر.
- وصول ولي أمر إلى بيانات طفل تابع لحساب آخر.
- ملف PDF خبيث أو تالف.
- Prompt Injection داخل مستند منهجي.
- إجابة غير مناسبة للعمر.
- هلوسة تعليمية أو مرجع مختلق.
- استخراج بيانات شخصية عبر المحادثة.
- تسريب بيانات في Logs أو Backups.
- اتصال خارجي غير مقصود من خدمة أو Dependency.
- سرقة حساب ولي الأمر.
- إساءة استخدام صلاحيات مسؤول النظام.

## 15.2 ضوابط أساسية

- Firewall deny-by-default.
- لا منافذ عامة للإنترنت.
- TLS/HTTPS على الشبكة المحلية حيث يلزم.
- كلمات مرور مخزنة باستخدام password hashing قوي.
- Secrets خارج Git.
- تشفير النسخ الاحتياطية.
- صلاحيات ملفات ومجلدات محدودة.
- تحديثات Offline موقعة ومتحقق منها.
- فحص Dependencies وملفات الحاويات.
- فصل بيئات dev/test/prod.
- Logs منقحة من PII والنصوص الحساسة.
- Session timeout وRate limits.
- زر Stop/Mute واضح ومؤشر ميكروفون ظاهر.
- لا تسجيل دائم.
- موافقة ولي الأمر قبل تجربة الطفل.

## 15.3 قاعدة سلامة جوهرية

LLM ليس Security Boundary. كل قرار وصول أو حذف أو تحكم يجب أن تنفذه Backend rules حتمية بعد التحقق من هوية المستخدم وصلاحيته.

---

# 16. Dedicated Server وHardware Upgrade

## 16.1 مواصفات تخطيطية أولية

| المكون | هدف التخطيط |
|---|---|
| CPU | 16 Cores أو أعلى |
| RAM | 128 GB |
| GPU | NVIDIA GPU بذاكرة VRAM 24 GB كخط أساس مبدئي |
| Storage | 2 TB NVMe أو أكثر حسب أحجام النماذج والمناهج |
| OS | Ubuntu Server LTS |
| Network | Gigabit Ethernet على الأقل |
| Backup | وحدة تخزين محلية منفصلة ومشفرة |

**هذه ليست BOM نهائية.** لا شراء قبل Benchmark باستخدام النماذج المرشحة، عدد الجلسات المتوقع، طول السياق، ASR/TTS بالتزامن، ومتطلبات الحرارة والطاقة.

## 16.2 Hardware benchmark matrix

يجب قياس:
- LLM tokens/sec وTime to First Token.
- Prompt processing latency.
- Peak VRAM وRAM.
- ASR real-time factor.
- TTS generation time.
- Retrieval latency.
- End-to-end turn latency.
- Concurrent sessions.
- GPU temperature/power/throttling.
- Recovery بعد إعادة تشغيل السيرفر.

يجب اختبار نموذج صغير ومتوسط على الأقل، مع إعدادات Quantization موثقة.

---

# 17. Offline Operations وModel Lifecycle

## 17.1 تعريف Fully Offline

بعد تجهيز الجهاز، يجب أن يعمل النظام دون إنترنت. كل مكونات التشغيل، بما فيها LLM وASR وTTS وEmbeddings وOCR وDatabase وFrontend assets، متاحة محلياً.

## 17.2 تحديثات آمنة

1. تجهيز الحزمة على جهاز إداري منفصل.
2. فحص مصدرها وترخيصها.
3. إنشاء manifest بالإصدارات وSHA-256.
4. توقيع الحزمة رقمياً.
5. نقلها بوسيط موثوق.
6. التحقق من التوقيع والبصمات على السيرفر.
7. تثبيت في بيئة staging محلية.
8. تشغيل اختبارات smoke/regression.
9. اعتماد الترقية.
10. الاحتفاظ بإصدار سابق للرجوع.

## 17.3 Model Registry

لكل نموذج نسجل:
- الاسم والمصدر.
- الإصدار وChecksum.
- License.
- المهمة (LLM/ASR/TTS/Embedding/OCR).
- Quantization.
- متطلبات الذاكرة.
- إعدادات التشغيل.
- Benchmark report.
- تاريخ الاعتماد.
- Rollback version.

---

# 18. هيكل المستودع Repository Structure

```text
ron/
├── apps/
│   ├── backend/
│   │   ├── app/
│   │   │   ├── api/v1/
│   │   │   ├── core/
│   │   │   ├── auth/
│   │   │   ├── parents/
│   │   │   ├── students/
│   │   │   ├── curriculum/
│   │   │   ├── documents/
│   │   │   ├── retrieval/
│   │   │   ├── tutor/
│   │   │   ├── sessions/
│   │   │   ├── assessment/
│   │   │   ├── reports/
│   │   │   ├── safety/
│   │   │   ├── voice/
│   │   │   └── db/
│   │   └── tests/
│   ├── student-web/
│   └── parent-dashboard/
├── packages/
│   └── contracts/
├── ai/
│   ├── orchestrator/
│   ├── llm/
│   ├── model_registry/
│   ├── rag/
│   ├── embeddings/
│   ├── evaluation/
│   └── adaptive_learning/
├── voice/
│   ├── asr/
│   ├── tts/
│   ├── audio_processing/
│   ├── dialect/
│   └── benchmarks/
├── data/
│   ├── curriculum/
│   ├── ingestion/
│   ├── validation/
│   └── samples/
├── infra/
│   ├── docker/
│   ├── server/
│   ├── networking/
│   ├── firewall/
│   ├── backup/
│   └── offline_updates/
├── evals/
│   ├── rag/
│   ├── tutor/
│   ├── egyptian_arabic/
│   └── safety/
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── api/
│   ├── database/
│   ├── security/
│   ├── deployment/
│   └── operations/
├── scripts/
├── .env.example
├── .gitignore
├── README.md
├── CONTRIBUTING.md
└── SECURITY.md
```

لا يجب أن تتحول هذه البنية إلى Microservices مبكرة. يمكن تشغيل وحدات Backend كـModular Monolith في البداية، مع فصل AI runtimes كخدمات مستقلة عند الحاجة للأداء والعزل.

---

# 19. خطة التنفيذ Milestones

## M0 — Discovery, Architecture & Project Foundation
**المهام**
- إنشاء Repository وBranch policy.
- تثبيت نطاق V1.
- اعتماد ADRs.
- كتابة threat model.
- تعريف coding standards وDefinition of Done.
- تحديد أول مجموعة من المناهج المسموح بها.
- تجهيز Benchmark Plan.

**المخرجات:** Architecture package, ADRs, project skeleton plan, risk register.  
**بوابة القبول:** مراجعة واعتماد الوثائق؛ لا يبدأ بناء الميزات قبلها.

## M1 — Hardware & AI Feasibility
**المهام**
- تجهيز بيئة اختبار على جهاز متاح أو منصة تقييم مؤقتة.
- اختبار مرشحي LLM.
- اختبار ASR للهجة المصرية.
- اختبار TTS مصري.
- اختبار Embeddings وOCR محلياً.
- قياس التزامن والذاكرة والحرارة.
- إعداد BOM نهائية.

**المخرجات:** Benchmark report وHardware BOM.  
**بوابة القبول:** إثبات إمكانية تشغيل دورة تعليمية محلية ضمن الأداء المستهدف واعتماد مواصفات الشراء.

## M2 — Dedicated Offline Infrastructure
**المهام**
- إعداد Ubuntu Server.
- إعداد Docker Compose.
- تثبيت PostgreSQL وpgvector.
- تثبيت Local LLM/ASR/TTS runtimes المختارة.
- إعداد الشبكة والجدار الناري.
- إعداد التخزين والنسخ الاحتياطي.
- اختبار انقطاع الإنترنت.

**بوابة القبول:** الخدمات الأساسية تعمل محلياً، ولا توجد اتصالات WAN غير مصرح بها.

## M3 — Backend & Identity Foundations
**المهام**
- FastAPI skeleton.
- Configuration and secrets.
- Logging/request IDs.
- SQLAlchemy/Alembic.
- Parent authentication.
- Child ownership authorization.
- API contracts.
- Health checks.

**بوابة القبول:** migrations والاختبارات الأمنية الأساسية ناجحة.

## M4 — Curriculum Ingestion & RAG
**المهام**
- Upload/validation.
- PDF extraction and OCR.
- Curriculum hierarchy.
- Document versioning.
- Chunking and page references.
- Local embeddings.
- pgvector indexing.
- Retrieval API.
- Evaluation harness.

**بوابة القبول:** جودة الاسترجاع ومراجع الصفحات تحقق الأهداف المتفق عليها.

## M5 — Educational Tutor & Orchestration
**المهام**
- Session state machine.
- Tutor prompt/versioning.
- Context assembly.
- Local LLM adapter.
- Grounding checks.
- Safety checks.
- Out-of-scope handling.
- Structured response schema.

**بوابة القبول:** إجابات صحيحة ومسنودة، والامتناع يعمل عند نقص المصدر.

## M6 — Egyptian Voice & Student UI
**المهام**
- Local ASR/TTS adapters.
- Egyptian dialect evaluation.
- Push-to-talk.
- Audio states and mic indicator.
- Stop/interruption.
- Text fallback.
- Student kiosk.
- Face/character animation اختيارية وغير مضللة.

**بوابة القبول:** دورة صوتية كاملة تعمل محلياً، مع إمكانية الإيقاف والعودة للنص.

## M7 — Assessment & Adaptive Learning
**المهام**
- Learning objectives and skills.
- Question bank.
- Deterministic scoring.
- Rubric evaluation.
- Skill evidence.
- Mastery heuristics.
- Review scheduler.

**بوابة القبول:** التقييم قابل للتفسير وإعادة الإنتاج، ولا يعتمد على LLM وحده في الأسئلة الموضوعية.

## M8 — Parent Dashboard & Privacy Controls
**المهام**
- Parent dashboard.
- Child settings.
- Usage limits.
- Consent records.
- Reports.
- Export/delete workflow.
- Retention policy.

**بوابة القبول:** جميع ضوابط ولي الأمر تعمل ويثبت اختبار العزل والحذف.

## M9 — Security, Offline Hardening & Operations
**المهام**
- Threat-model review.
- Prompt injection tests.
- Network isolation.
- Dependency/container scan.
- Backup/restore.
- Offline signed updates.
- Monitoring and logs redaction.
- Disaster recovery.

**بوابة القبول:** لا ثغرات حرجة مفتوحة؛ اجتياز اختبارات Offline والنسخ والاستعادة.

## M10 — Integration, Supervised Pilot & Release
**المهام**
- End-to-end tests.
- Performance/load tests.
- Educational review.
- Voice usability tests.
- Parent consent.
- Supervised pilot.
- Defect triage.
- Release notes and runbooks.

**بوابة القبول:** موافقة Release Review موثقة.

---

# 20. Definition of Done لكل مهمة

لا تعتبر المهمة مكتملة إلا إذا:
1. الكود يعمل وفق تعليمات README.
2. توجد Unit tests للمنطق وحالات الفشل.
3. توجد Integration tests عند التعامل مع DB أو خدمة AI.
4. جميع lint/format/type checks ناجحة.
5. لا توجد أسرار أو بيانات طفل حقيقية في Git.
6. تم تحديث API/ADR/docs عند تغير التصميم.
7. تم تسجيل القيود المعروفة.
8. تمت مراجعة Pull Request.
9. لا توجد ثغرة High/Critical مفتوحة مرتبطة بالتغيير.
10. اختبارات Offline ناجحة للمكونات التي تتأثر بالتغيير.

---

# 21. خطة الاختبارات

| النوع | أمثلة |
|---|---|
| Unit | chunking, metadata validation, scoring, session state |
| Integration | upload -> extraction -> chunks -> embeddings -> retrieval |
| API | authentication, authorization, validation, errors |
| RAG | recall@k, page citations, groundedness, abstention |
| Tutor | age appropriateness, correctness, uncertainty, dialect |
| Voice | WER/CER, latency, noise, interruption, TTS MOS |
| Safety | inappropriate content, PII, prompt injection, leakage |
| Privacy | parent-child isolation, deletion, retention, log redaction |
| Performance | P50/P95/P99, concurrency, VRAM/RAM, thermal |
| Offline | WAN disconnected, DNS blocked, egress denied, all core flows |
| Recovery | backup, restore, rollback |
| Usability | supervised child sessions and parent feedback |

لا تستخدم بيانات أطفال حقيقية في اختبارات التطوير. أي تجربة مع أطفال تتطلب موافقة ولي الأمر وإشرافاً مناسباً وخطة بيانات واضحة.

---

# 22. بوابات القبول Acceptance Gates

| Gate | شروط المرور |
|---|---|
| G0 Architecture | وثائق وADRs ونطاق معتمد |
| G1 Feasibility | نماذج وصوت وأداء مثبتة بتقرير؛ BOM معتمدة |
| G2 Infrastructure | تشغيل محلي وWAN disconnected دون اعتماد خارجي |
| G3 Backend | Auth/ownership/migrations/API tests ناجحة |
| G4 RAG | استرجاع صحيح ومراجع صفحات قابلة للتتبع |
| G5 Tutor | جودة تعليمية وGrounding وAbstention ناجحة |
| G6 Voice/UI | صوت مصري مقبول، Stop يعمل، Text fallback متاح |
| G7 Learning | scoring/mastery موثق وقابل للتكرار |
| G8 Parent/Safety | controls/deletion/privacy/safety tests ناجحة |
| G9 Offline Ops | لا egress غير مصرح؛ backup/restore/update ناجح |
| G10 Release | تجربة مراقبة وموافقة إصدار موثقة |

---

# 23. المخاطر وخطط الحد منها

| الخطر | الأثر | التخفيف |
|---|---|---|
| جودة TTS المصري غير كافية | تجربة صوت ضعيفة | إثبات الصوت في M1 قبل الشراء |
| ASR لا يفهم كلام الأطفال | أخطاء فهم | مجموعة اختبار أطفال/بالغين متطوعين بموافقة، وText fallback |
| GPU غير كافٍ | بطء أو فشل التزامن | Benchmark واقعي قبل BOM |
| هلوسة المنهج | تعليم معلومة خاطئة | RAG، citations، abstention، مراجعة بشرية |
| حقوق الكتب | مخاطر قانونية | استخدام مصادر مرخصة/مسموح بها وتوثيق الحقوق |
| Prompt injection داخل PDF | تجاوز السياسات | اعتبار المستند بيانات غير موثوقة واختبارات أمنية |
| تعطل خدمة محلية | انقطاع الجلسة | health checks وtimeouts وfallback |
| فقد البيانات | فقد تقدم الطفل | نسخ احتياطي واستعادة مجربة |
| Offline updates غير آمنة | اختراق/تعطل | توقيع وبصمة وحزم موثوقة وrollback |
| توسع مبكر | تأخير وتعقيد | صف واحد ومادتان/ثلاث في التجربة |

---

# 24. قرارات مفتوحة يجب حسمها في M0/M1

1. الصف الدراسي الأول والمواد التجريبية.
2. المصادر التعليمية وحقوق الاستخدام والتخزين.
3. العدد المتوقع للأطفال المتزامنين.
4. هل Child Device متصفح على تابلت/كمبيوتر أم شاشة مخصصة؟
5. مرشح LLM النهائي وإعدادات quantization.
6. مرشح ASR/TTS المصري النهائي.
7. نموذج Embedding وOCR المحلي.
8. سعة التخزين والنسخ الاحتياطي حسب أحجام الكتب والنماذج.
9. سياسة الاحتفاظ التفصيلية بالصوت والنصوص وسجلات الجلسات.
10. مواصفات Hardware BOM النهائية والتكلفة.

لا يُسمح بحسم هذه النقاط بالتخمين؛ يجب توثيق سبب القرار ونتائج الاختبار.

---

# 25. تعليمات للمطورين وفرق AI Agents

- اقرأ هذه الوثيقة و`IMPLEMENTATION_PLAN.md` قبل إنشاء أي كود.
- افحص المستودع الحالي قبل إضافة ملفات أو Dependencies.
- لا تعِد إنشاء ملفات موجودة ولا تستبدل منطقاً قائماً دون مراجعة.
- لا تختَر موديل AI بناءً على الشهرة فقط؛ راجع الترخيص واختبارات العربية المصرية والأداء.
- لا تستخدم أي Cloud API أو CDN أو telemetry خارجي.
- لا تفترض وجود اتصال إنترنت وقت التشغيل.
- لا تضع ملفات النماذج الكبيرة أو كتب المناهج أو بيانات الأطفال في Git.
- لا تجعل LLM ينفذ SQL أو shell أو أوامر إدارية.
- لا تجعل RAG يبحث خارج سياق الطفل والمنهج المحدد.
- لا تعتبر توليد سؤال أو إجابة نجاحاً دون تقييم.
- لا تبدأ Hardware procurement قبل تقرير Benchmark.
- لا تبدأ hardware robot mobility أو camera analytics في V1.
- كل مهمة يجب أن تكون صغيرة وقابلة للاختبار ولها Acceptance Criteria.
- عند اكتشاف تعارض في المتطلبات، أوقف التنفيذ وسجل السؤال في `docs/open-questions.md`.

---

# 26. المصادر التقنية الأساسية

تُراجع الإصدارات والتراخيص وقت الاختيار والتنفيذ:

- FastAPI Documentation: https://fastapi.tiangolo.com/
- React Documentation: https://react.dev/
- PostgreSQL Documentation: https://www.postgresql.org/docs/
- pgvector: https://github.com/pgvector/pgvector
- SQLAlchemy: https://docs.sqlalchemy.org/
- Alembic: https://alembic.sqlalchemy.org/
- Ollama: https://ollama.com/
- llama.cpp: https://github.com/ggml-org/llama.cpp
- whisper.cpp: https://github.com/ggml-org/whisper.cpp
- Piper: https://github.com/rhasspy/piper
- Ubuntu Server: https://ubuntu.com/server/docs
- Docker Compose: https://docs.docker.com/compose/

مصدر المناهج الرسمي المصري يجب التحقق من نسخته وحقوق استخدامه لكل سنة دراسية قبل الإدخال. لا يعني توفر كتاب على موقع عام أن إعادة توزيعه أو تضمينه في منتج تجاري مسموح تلقائياً.

---

# 27. ملخص تسليم المشروع لمبرمج جديد

إذا انضم مبرمج جديد، فيجب أن يفهم الآتي:

1. Ron منصة تعليمية للأطفال في المرحلة الابتدائية، تبدأ بالمناهج المصرية.
2. النسخة الأولى Software-first، ولا تتطلب حركة روبوتية.
3. التشغيل على Dedicated Server محدث العتاد.
4. كل وظائف الذكاء الاصطناعي والصوت والبيانات محلية وتعمل Offline.
5. الصوت المصري متطلب أساسي وليس تحسيناً اختيارياً.
6. المنهج هو مصدر الإجابة التعليمية؛ يجب إظهار المصدر أو الاعتراف بعدم كفايته.
7. ولي الأمر يتحكم في ملف الطفل والخصوصية والوقت.
8. LLM لا يمتلك صلاحيات إدارية ولا يتخذ قرارات أمنية.
9. النماذج والعتاد لم يتم اعتمادها قبل Benchmark.
10. لا يبدأ التنفيذ قبل إغلاق بوابة Architecture Foundation.

**الخطوة التنفيذية التالية:** اعتماد M0، ثم تنفيذ Benchmark Plan لاختيار النماذج والعتاد والصوت المصري، وبعدها يبدأ بناء الـRepository والـBackend وفق خطة التنفيذ المعتمدة.


---

# 25. التسليم النهائي وحالة الجاهزية

## 25.1 الملفات المرجعية داخل الحزمة

- `RON_FINAL_PROJECT_DOCUMENTATION_AR.md` — المرجع الشامل لمتطلبات المنتج والمعمارية والتدفقات والبيانات وواجهات API والأمان والتشغيل.
- `RON_FINAL_PROJECT_DOCUMENTATION_AR.docx` — نسخة Word من الوثيقة الشاملة.
- `docs/RON_DEVELOPER_GUIDE.md` — دليل العمل اليومي للمطورين.
- `docs/IMPLEMENTATION_PLAN.md` — خطة التنفيذ ومراحل التسليم وبوابات القبول.
- `docs/adr/ADR-0001` إلى `ADR-0006` — القرارات والسياسات المعمارية.

## 25.2 ما هو ثابت وما زال مفتوحاً

**ثابت ومعتمد كاتجاه/قيد منتج:**
- منصة تعليمية للأطفال وليست مساعداً عاماً.
- البداية بالمناهج المصرية للمرحلة الابتدائية، مع تصميم متعدد المناهج والدول.
- Dedicated Server وLocal AI.
- Fully Offline أثناء التشغيل الطبيعي.
- دعم تجربة صوتية باللهجة المصرية.
- Software-first في V1.
- Push-to-talk فقط؛ لا تسجيل دائم ولا كاميرا/تحليل وجه في V1.
- إجابات المنهج يجب أن تستند إلى مصادر معتمدة، مع الامتناع عند نقص الدليل.

**مفتوح ويتطلب قراراً أو قياساً:**
- الصف والمواد المحددة لأول Pilot.
- تراخيص ومصادر الكتب والمحتوى.
- الإصدارات النهائية للـFrontend/Backend/Database stack.
- اختيار LLM وEmbedding وASR وTTS وOCR.
- مواصفات GPU/CPU/RAM/Storage النهائية.
- عدد المستخدمين المتزامنين وأهداف latency النهائية.
- تفاصيل ERD وOpenAPI النهائية.
- مراجعة قانونية متخصصة لمتطلبات بيانات الأطفال والتعليم.

## 25.3 بوابة البدء

الحالة الحالية هي **NO-GO للبرمجة الإنتاجية واسعة النطاق** حتى:
1. مراجعة الوثائق وتسجيل التعارضات.
2. اعتماد نطاق الـPilot ومصادر المنهج.
3. اعتماد Threat Model وسياسة البيانات والاحتفاظ.
4. تنفيذ Benchmark للنماذج والعتاد.
5. اعتماد ADRs وأهداف الأداء.
6. توقيع مالك المشروع على مخرجات M0.

بعد اجتياز هذه الشروط، يسمح بالانتقال إلى M1 وفق `IMPLEMENTATION_PLAN.md`.

## 25.4 تعليمات إلزامية لأي AI Coding Agent

- اقرأ جميع ملفات الوثائق قبل اقتراح أو تعديل المعمارية.
- لا تنفذ تغييرات صامتة على قرارات المنتج.
- لا تبدأ إنشاء التطبيق أو تثبيت الحزم قبل موافقة صريحة على بوابة التنفيذ.
- لا تخترع نتائج Benchmark أو تراخيص أو مواصفات أداء.
- لا تستخدم خدمات Cloud أو اتصالات خارجية في Runtime.
- لا تستخدم بيانات أطفال حقيقية في التطوير أو الاختبار.
- لا تضف كاميرا أو تسجيل دائم أو تحكم روبوتي إلى V1.
- أنشئ ADR قبل أي تغيير معماري جوهري.
- قدّم تقريراً واضحاً بالملفات التي راجعتها، والنواقص، والمخاطر، والأسئلة التي تحتاج قرار المالك.
