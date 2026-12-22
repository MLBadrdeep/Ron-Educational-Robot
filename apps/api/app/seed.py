"""Declarative sample seed for Egyptian Primary School curriculum (Grades 4 & 5).

Contains original, copyright-safe educational summaries aligned with Egyptian
primary-school topics for prototype testing only.
"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    ContentChunk,
    Curriculum,
    Grade,
    LearnerProfile,
    Lesson,
    Subject,
)
from app.rag import compute_local_embedding


def seed_initial_data(db: Session) -> None:
    existing = db.scalar(select(Curriculum).where(Curriculum.id == "curr-eg-primary"))
    if existing:
        return

    curriculum = Curriculum(
        id="curr-eg-primary",
        country_code="EG",
        name_ar="المنهج المصري — المرحلة الابتدائية (بيانات تجريبية)",
        name_en="Egyptian Primary Curriculum (Prototype Seed)",
        academic_year="2025-2026",
        version_tag="2025-2026.v1",
    )
    db.add(curriculum)

    # Grades
    g4 = Grade(
        id="grade-eg-4",
        curriculum_id=curriculum.id,
        grade_number=4,
        name_ar="الصف الرابع الابتدائي",
        age_min=9,
        age_max=10,
    )
    g5 = Grade(
        id="grade-eg-5",
        curriculum_id=curriculum.id,
        grade_number=5,
        name_ar="الصف الخامس الابتدائي",
        age_min=10,
        age_max=11,
    )
    db.add_all([g4, g5])

    # Subjects
    g4_sci = Subject(id="subj-g4-sci", grade_id=g4.id, code="SCI", name_ar="العلوم", icon="flask")
    g4_math = Subject(id="subj-g4-math", grade_id=g4.id, code="MATH", name_ar="الرياضيات", icon="calculator")
    g4_ar = Subject(id="subj-g4-ar", grade_id=g4.id, code="AR", name_ar="اللغة العربية", icon="book")
    g5_sci = Subject(id="subj-g5-sci", grade_id=g5.id, code="SCI", name_ar="العلوم", icon="flask")
    db.add_all([g4_sci, g4_math, g4_ar, g5_sci])

    # Lessons
    lessons = [
        Lesson(
            id="les-g4-sci-adaptation",
            subject_id=g4_sci.id,
            unit_title_ar="الوحدة الأولى: الأنظمة الحية",
            title_ar="التكيف والبقاء في الحيوانات",
            summary_ar="إزاي الحيوانات زي البطريق وثعلب الفنك والجمل بتتكيف مع البيئة عشان تعيش وتتحمل الحر والبرد.",
            starter_questions=[
                "إزاي البطريق بيستحمل البرد ومش بيسقع؟",
                "ليه ودن ثعلب الفنك كبيرة؟",
                "إيه الفرق بين التكيف التركيبي والسلوكي؟",
            ],
        ),
        Lesson(
            id="les-g4-sci-digestive",
            subject_id=g4_sci.id,
            unit_title_ar="الوحدة الأولى: الأنظمة الحية",
            title_ar="الجهاز الهضمي في الإنسان",
            summary_ar="رحلة الأكل من الفم لحد ما يتحول لطاقة بتساعد جسمنا يلعب ويكبر.",
            starter_questions=[
                "الأكل بيروح فين بعد الفم؟",
                "إيه وظيفة المعدة في الهضم؟",
                "إيه دور الأمعاء الدقيقة؟",
            ],
        ),
        Lesson(
            id="les-g4-math-fractions",
            subject_id=g4_math.id,
            unit_title_ar="الوحدة التاسعة: الكسور الاعتيادية",
            title_ar="الكسور الاعتيادية وجمعها",
            summary_ar="نتعلم يعني إيه بسط ومقام وإزاي نجمع الكسور اللي ليها نفس المقام بسهولة.",
            starter_questions=[
                "يعني إيه بسط ومقام؟",
                "إزاي أجمع ربع زائد ربعين؟",
                "إيه هو كسر الوحدة؟",
            ],
        ),
        Lesson(
            id="les-g4-ar-nominal",
            subject_id=g4_ar.id,
            unit_title_ar="القواعد النحوية",
            title_ar="الجملة الاسمية: المبتدأ والخبر",
            summary_ar="إزاي نعرف الجملة الاسمية ونطلع المبتدأ والخبر بعلامات الرفع.",
            starter_questions=[
                "إزاي أعرف الجملة الاسمية؟",
                "إيه الفرق بين المبتدأ والخبر؟",
                "اديني مثال على جملة اسمية",
            ],
        ),
        Lesson(
            id="les-g5-sci-plants",
            subject_id=g5_sci.id,
            unit_title_ar="الوحدة الأولى: احتياجات النبات",
            title_ar="عملية البناء الضوئي في النبات",
            summary_ar="إزاي النبات بيصنع أكله بنفسه باستخدام ضوء الشمس والمية وثاني أكسيد الكربون.",
            starter_questions=[
                "النبات محتاج إيه عشان يصنع أكله؟",
                "إيه هي عملية البناء الضوئي؟",
                "إيه وظيفة الجذور والأوراق؟",
            ],
        ),
    ]
    db.add_all(lessons)

    # Curriculum Chunks (Grounded Knowledge Base)
    raw_chunks = [
        # Adaptation
        (
            "chk-adapt-1", "les-g4-sci-adaptation", g4.id, g4_sci.id,
            "كتاب العلوم — الصف الرابع الابتدائي (نسخة تجريبية)", 12,
            "التكيف هو سمة أو خاصية تساعد الكائن الحي على البقاء والتكاثر في البيئة التي يعيش فيها. ينقسم التكيف إلى نوعين: التكيف التركيبي (تغير في جسم الحيوان مثل الفراء الكثيف أو الأذن الطويلة) والتكيف السلوكي (تغير في تصرف الحيوان مثل الاختباء في الجحور أو الهجرة).",
            ["تكيف", "تركيبي", "سلوكي", "فرق", "بيئة", "بقاء"],
        ),
        (
            "chk-adapt-2", "les-g4-sci-adaptation", g4.id, g4_sci.id,
            "كتاب العلوم — الصف الرابع الابتدائي (نسخة تجريبية)", 14,
            "يعيش البطريق في القارة القطبية الجنوبية شديدة البرودة. يغطي جسمه ريش كثيف وطبقة سميكة من الدهون لتدفئته. أما قدماه فلا تتجمدان لأن الأوعية الدموية التي تحمل الدم الدافئ من الجسم تلتف حول الأوعية التي تحمل الدم البارد من القدمين فتدفئها باستمرار.",
            ["بطريق", "برد", "قدمين", "ريش", "دهون", "اوعيه دمويه", "سقع"],
        ),
        (
            "chk-adapt-3", "les-g4-sci-adaptation", g4.id, g4_sci.id,
            "كتاب العلوم — الصف الرابع الابتدائي (نسخة تجريبية)", 16,
            "يعيش ثعلب الفنك في الصحراء الحارة، ويمتلك أذنين كبيرتين جداً تساعدانه على فقد الحرارة وتبريد جسمه، كما يغطي جسمه فراء ذهبي اللون يساعده على التخفي وسط الرمال. ومن تكيفه السلوكي أنه يلهث مثل الكلاب ليبرد جسمه ويختبئ في الجحور نهاراً.",
            ["ثعلب الفنك", "ودن", "اذن", "صحراء", "حر", "فراء", "جحور"],
        ),
        # Digestive System
        (
            "chk-dig-1", "les-g4-sci-digestive", g4.id, g4_sci.id,
            "كتاب العلوم — الصف الرابع الابتدائي (نسخة تجريبية)", 28,
            "يبدأ الهضم في الفم حيث تقوم الأسنان بتفتيت الطعام ويقوم اللعاب بترطيبه وتليينه ليسهل بلعه. بعد الفم ينتقل الطعام عبر البلعوم ثم المريء، وهو أنبوب عضلي يدفع الطعام إلى المعدة.",
            ["فم", "اسنان", "لعاب", "بلعوم", "مريء", "هضم"],
        ),
        (
            "chk-dig-2", "les-g4-sci-digestive", g4.id, g4_sci.id,
            "كتاب العلوم — الصف الرابع الابتدائي (نسخة تجريبية)", 30,
            "المعدة عضو عضلي يخلط الطعام بحمض المعدة والعصارات الهاضمة ليتحول الطعام إلى سائل يشبه العصير الكثيف، ويظل الطعام في المعدة لعدة ساعات قبل أن ينتقل إلى الأمعاء الدقيقة.",
            ["معده", "حمض", "عصارات", "هضم", "سائل"],
        ),
        (
            "chk-dig-3", "les-g4-sci-digestive", g4.id, g4_sci.id,
            "كتاب العلوم — الصف الرابع الابتدائي (نسخة تجريبية)", 31,
            "في الأمعاء الدقيقة يكتمل هضم الطعام بمساعدة عصارات الكبد والبنكرياس، ثم يمتص جدار الأمعاء الدقيقة العناصر الغذائية المفيدة لينقلها الدم إلى كل خلايا الجسم للحصول على الطاقة.",
            ["امعاء دقيقه", "كبد", "بنكرياس", "امتصاص", "طاقه", "دم"],
        ),
        # Fractions
        (
            "chk-frac-1", "les-g4-math-fractions", g4.id, g4_math.id,
            "كتاب الرياضيات — الصف الرابع الابتدائي (نسخة تجريبية)", 44,
            "الكسر الاعتيادي يتكون من بسط ومقام تفصل بينهما شرطة الكسر. البسط هو الرقم العلوي ويدل على عدد الأجزاء المظللة أو المختارة، والمقام هو الرقم السفلي ويدل على العدد الكلي للأجزاء المتساوية في الواحد الصحيح.",
            ["كسر", "بسط", "مقام", "اجزاء", "شرطه الكسر"],
        ),
        (
            "chk-frac-2", "les-g4-math-fractions", g4.id, g4_math.id,
            "كتاب الرياضيات — الصف الرابع الابتدائي (نسخة تجريبية)", 46,
            "كسر الوحدة هو كسر بسطه يساوي 1 دائماً مثل 1/2 أو 1/4 أو 1/5. وعند جمع كسور لها نفس المقام نجمع البسط مع البسط فقط ونترك المقام كما هو؛ مثلاً 1/4 + 2/4 = 3/4 (ربع زائد ربعين يساوي ثلاثة أرباع).",
            ["كسر الوحده", "جمع", "ربع", "ربعين", "مقام", "بسط"],
        ),
        # Arabic Nominal Sentence
        (
            "chk-ar-1", "les-g4-ar-nominal", g4.id, g4_ar.id,
            "كتاب اللغة العربية — الصف الرابع الابتدائي (نسخة تجريبية)", 21,
            "الجملة الاسمية هي الجملة التي تبدأ باسم، وتتكون من ركنين أساسيين هما: المبتدأ والخبر. المبتدأ هو الاسم الذي تبدأ به الجملة، والخبر هو الكلمة التي تكمل معنى الجملة وتخبرنا شيئاً مفيداً عن المبتدأ.",
            ["جمله اسميه", "مبتدا", "خبر", "اسم", "ركنين"],
        ),
        (
            "chk-ar-2", "les-g4-ar-nominal", g4.id, g4_ar.id,
            "كتاب اللغة العربية — الصف الرابع الابتدائي (نسخة تجريبية)", 22,
            "المبتدأ والخبر دائماً مرفوعان. إذا كان الاسم مفرداً يكون مرفوعاً وعلامة رفعه الضمة. مثال: «الشمسُ مشرقةٌ» — كلمة «الشمسُ» مبتدأ مرفوع بالضمة، وكلمة «مشرقةٌ» خبر مرفوع بالضمة.",
            ["مرفوع", "ضمه", "مثال", "الشمس مشرقه", "مبتدا", "خبر"],
        ),
        # Grade 5 Photosynthesis
        (
            "chk-plant-1", "les-g5-sci-plants", g5.id, g5_sci.id,
            "كتاب العلوم — الصف الخامس الابتدائي (نسخة تجريبية)", 10,
            "النبات كائن حي يصنع غذاءه بنفسه في عملية تسمى البناء الضوئي. يحتاج النبات إلى ثلاثة احتياجات أساسية: الماء، والهواء (غاز ثاني أكسيد الكربون)، وضوء الشمس.",
            ["نبات", "بناء ضوئي", "شمس", "ماء", "ميه", "ثاني اكسيد الكربون", "غذاء"],
        ),
        (
            "chk-plant-2", "les-g5-sci-plants", g5.id, g5_sci.id,
            "كتاب العلوم — الصف الخامس الابتدائي (نسخة تجريبية)", 12,
            "تمتص الجذور الماء والعناصر الغذائية من التربة، وينقلها الساق إلى الأوراق. وتقوم الأوراق بامتصاص ضوء الشمس وثاني أكسيد الكربون لصنع سكر الجلوكوز الذي يمد النبات بالطاقة، كما يطلق النبات غاز الأكسجين الذي نتنفسه.",
            ["جذور", "ساق", "اوراق", "جلوكوز", "اكسجين", "تربه"],
        ),
    ]

    for cid, lid, gid, sid, src, page, content, kws in raw_chunks:
        db.add(
            ContentChunk(
                id=cid,
                lesson_id=lid,
                grade_id=gid,
                subject_id=sid,
                source_title=src,
                page_number=page,
                content_ar=content,
                keywords=kws,
                embedding=compute_local_embedding(content + " " + " ".join(kws)),
            )
        )

    # Sample Learner Profile
    db.add(
        LearnerProfile(
            id="learner-youssef",
            display_name="يوسف",
            grade_id=g4.id,
            age=9,
            voice_enabled=True,
            guardian_consent_given=True,
            stars_earned=5,
        )
    )
    db.commit()
