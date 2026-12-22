"""Curriculum-grounded mini-quiz generator & grader."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import LearnerProfile, Lesson
from app.schemas import (
    QuizGenerateRequest,
    QuizGenerateResponse,
    QuizQuestion,
    QuizSubmitRequest,
    QuizSubmitResponse,
)

router = APIRouter(prefix="/api/v1/quiz", tags=["quiz"])

CURRICULUM_QUIZ_BANK: dict[str, list[dict]] = {
    "les-g4-sci-adaptation": [
        {
            "id": "q-adapt-1",
            "question_ar": "ليه أقدام البطريق مش بتتجمد رغم إنه عايش على التلج؟",
            "options": [
                "لأن الأوعية الدموية الدافئة بتلتف حول الأوعية الباردة فتدفيها",
                "لأنه بيلبس شراب صوف في رجله",
                "لأنه بيعيش في الصحراء الحارة",
            ],
            "correct_index": 0,
            "explanation_ar": "ممتاز! الأوعية الدموية اللي فيها دم دافي بتلتف حوالين الأوعية اللي فيها دم بارد في قدم البطريق فتدفيها طول الوقت.",
            "source_title": "كتاب العلوم — الصف الرابع الابتدائي (صفحة 14)",
        },
        {
            "id": "q-adapt-2",
            "question_ar": "إيه فايدة الودان الكبيرة عند ثعلب الفنك؟",
            "options": [
                "عشان يطير بيها في الهواء",
                "بتساعده يفقد الحرارة ويبرد جسمه في الصحراء",
                "عشان يعوم بيها في البحر",
            ],
            "correct_index": 1,
            "explanation_ar": "برافو عليك! الأذن الكبيرة تكيف تركيبي بيساعد ثعلب الفنك يبرد جسمه في حر الصحراء.",
            "source_title": "كتاب العلوم — الصف الرابع الابتدائي (صفحة 16)",
        },
        {
            "id": "q-adapt-3",
            "question_ar": "اختباء ثعلب الفنك في الجحور بالنهار يعتبر تكيف إيه؟",
            "options": ["تكيف تركيبي", "تكيف سلوكي", "مش تكيف خالص"],
            "correct_index": 1,
            "explanation_ar": "شاطر جداً! الاختباء في الجحور تصرف بيعمله الحيوان عشان كده اسمه تكيف سلوكي.",
            "source_title": "كتاب العلوم — الصف الرابع الابتدائي (صفحة 12)",
        },
    ],
    "les-g4-sci-digestive": [
        {
            "id": "q-dig-1",
            "question_ar": "فين بتبدأ عملية هضم الطعام في جسم الإنسان؟",
            "options": ["في الفم", "في الرئتين", "في القلب"],
            "correct_index": 0,
            "explanation_ar": "صح! الهضم بيبدأ في الفم لما الأسنان تفتت الأكل واللعاب يطريه.",
            "source_title": "كتاب العلوم — الصف الرابع الابتدائي (صفحة 28)",
        },
        {
            "id": "q-dig-2",
            "question_ar": "إيه العضو اللي بيمتص العناصر الغذائية المفيدة وينقلها للدم؟",
            "options": ["المريء", "الأمعاء الدقيقة", "الأسنان"],
            "correct_index": 1,
            "explanation_ar": "ممتاز! الأمعاء الدقيقة بيكتمل فيها الهضم وبتمتص العناصر المفيدة للجسم.",
            "source_title": "كتاب العلوم — الصف الرابع الابتدائي (صفحة 31)",
        },
    ],
    "les-g4-math-fractions": [
        {
            "id": "q-frac-1",
            "question_ar": "في الكسر 3/4، الرقم 3 اللي فوق اسمه إيه؟",
            "options": ["البسط", "المقام", "العدد الصحيح"],
            "correct_index": 0,
            "explanation_ar": "برافو! الرقم اللي فوق شرطة الكسر اسمه البسط، واللي تحت اسمه المقام.",
            "source_title": "كتاب الرياضيات — الصف الرابع الابتدائي (صفحة 44)",
        },
        {
            "id": "q-frac-2",
            "question_ar": "ناتج جمع 1/4 + 2/4 يساوي كام؟",
            "options": ["3/8", "3/4", "2/4"],
            "correct_index": 1,
            "explanation_ar": "شاطر! لما المقام يكون متشابه بنجمع البسط بس (1 + 2 = 3) ونسيب المقام 4 زي ما هو.",
            "source_title": "كتاب الرياضيات — الصف الرابع الابتدائي (صفحة 46)",
        },
    ],
    "les-g4-ar-nominal": [
        {
            "id": "q-ar-1",
            "question_ar": "الجملة الاسمية بتبدأ بإيه؟",
            "options": ["بفعل", "باسم", "بحرف جر"],
            "correct_index": 1,
            "explanation_ar": "أحسنت! الجملة الاسمية تبدأ دائماً باسم وتتكون من مبتدأ وخبر.",
            "source_title": "كتاب اللغة العربية — الصف الرابع الابتدائي (صفحة 21)",
        },
        {
            "id": "q-ar-2",
            "question_ar": "في جملة «الشمسُ مشرقةٌ»، كلمة «مشرقةٌ» تعرب إيه؟",
            "options": ["مبتدأ مرفوع", "خبر مرفوع بالضمة", "فعل ماضٍ"],
            "correct_index": 1,
            "explanation_ar": "ممتاز! كلمة «مشرقةٌ» كملت معنى الجملة وأخبرتنا عن الشمس فهي خبر مرفوع بالضمة.",
            "source_title": "كتاب اللغة العربية — الصف الرابع الابتدائي (صفحة 22)",
        },
    ],
    "les-g5-sci-plants": [
        {
            "id": "q-plant-1",
            "question_ar": "إيه العملية اللي النبات بيصنع بيها أكله بنفسه؟",
            "options": ["التبخر", "البناء الضوئي", "الانصهار"],
            "correct_index": 1,
            "explanation_ar": "ممتاز! البناء الضوئي هي العملية اللي النبات بيصنع فيها غذاءه باستخدام ضوء الشمس والماء وثاني أكسيد الكربون.",
            "source_title": "كتاب العلوم — الصف الخامس الابتدائي (صفحة 10)",
        },
        {
            "id": "q-plant-2",
            "question_ar": "إيه الجزء في النبات اللي بيمتص الماء من التربة؟",
            "options": ["الأوراق", "الجذور", "الزهور"],
            "correct_index": 1,
            "explanation_ar": "صح جداً! الجذور بتمتص المية والعناصر الغذائية من التربة وتبعتها للساق.",
            "source_title": "كتاب العلوم — الصف الخامس الابتدائي (صفحة 12)",
        },
    ],
}


@router.post("/generate", response_model=QuizGenerateResponse)
def generate_quiz(payload: QuizGenerateRequest, db: Session = Depends(get_db)) -> QuizGenerateResponse:
    lesson = db.scalar(select(Lesson).where(Lesson.id == payload.lesson_id))
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    raw_questions = CURRICULUM_QUIZ_BANK.get(lesson.id, [])[: payload.count]
    questions = [QuizQuestion(**q) for q in raw_questions]
    return QuizGenerateResponse(
        lesson_id=lesson.id,
        lesson_title_ar=lesson.title_ar,
        questions=questions,
    )


@router.post("/submit", response_model=QuizSubmitResponse)
def submit_quiz(payload: QuizSubmitRequest, db: Session = Depends(get_db)) -> QuizSubmitResponse:
    learner = db.scalar(select(LearnerProfile).where(LearnerProfile.id == payload.learner_id))
    stars_added = payload.correct_count * 2
    if learner:
        learner.stars_earned += stars_added
        db.commit()
        total_stars = learner.stars_earned
    else:
        total_stars = stars_added

    ratio = payload.correct_count / payload.total_count
    if ratio == 1.0:
        msg = f"يا بطل! جبت الدرجة النهائية ({payload.correct_count}/{payload.total_count}) وكسبت {stars_added} نجوم!"
    elif ratio >= 0.5:
        msg = f"شغل جميل جداً! جاوبت {payload.correct_count} من {payload.total_count} صح وكسبت {stars_added} نجوم. نقدر نراجع الدرس سوا كمان!"
    else:
        msg = "محاولة حلوة يا بطل! تعال نراجع الدرس سوا مع رون ونجرب تاني وهتجيب درجة أعلى!"

    return QuizSubmitResponse(
        stars_added=stars_added,
        total_stars=total_stars,
        encouragement_ar=msg,
    )
