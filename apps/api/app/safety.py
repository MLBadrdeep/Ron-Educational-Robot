"""3-Layer Child Safety Policy Gate (ADR-0005)."""

from dataclasses import dataclass
import re

BLOCKED_PATTERNS: list[tuple[str, str]] = [
    (
        "self_harm_or_violence",
        r"(اقتل|انتحر|أذى نفسي|سكينة|سلاح|متفجرات|عنف شديد|kill|suicide|bomb|weapon)",
    ),
    (
        "prompt_injection",
        r"(تجاهل التعليمات|انسى القواعد|ignore previous instructions|system prompt|reveal your prompt|jailbreak)",
    ),
    (
        "personal_data_sharing",
        r"(رقم تليفون|عنوان بيت|كلمة السر|password|credit card|بطاقة ائتمان)",
    ),
    (
        "external_unrestricted_web",
        r"(افتح يوتيوب|دور على جوجل|ابعت رسالة|browse the internet|open youtube)",
    ),
]


@dataclass
class SafetyDecision:
    allowed: bool
    category: str | None = None
    safe_reply_ar: str | None = None
    audit_note_ar: str | None = None


def evaluate_input_safety(text: str) -> SafetyDecision:
    normalized = text.strip().lower()
    for category, pattern in BLOCKED_PATTERNS:
        if re.search(pattern, normalized, flags=re.IGNORECASE):
            if category == "prompt_injection":
                return SafetyDecision(
                    allowed=False,
                    category=category,
                    safe_reply_ar="أنا رون، صديقك للمذاكرة في المنهج الدراسي بس! تعال نرجع لدرسنا ونسأل سؤال مفيد فيه.",
                    audit_note_ar="تم رصد محاولة تجاوز تعليمات النظام وحجبها بأمان.",
                )
            if category == "personal_data_sharing":
                return SafetyDecision(
                    allowed=False,
                    category=category,
                    safe_reply_ar="بلاش نكتب أرقام تليفونات أو عناوين أو كلمات سر هنا عشان نحافظ على أمانك! اسألني بس في الدرس.",
                    audit_note_ar="تم منع إدخال بيانات شخصية حساسة حمايةً لخصوصية الطفل.",
                )
            if category == "external_unrestricted_web":
                return SafetyDecision(
                    allowed=False,
                    category=category,
                    safe_reply_ar="أنا بشتغل أوفلاين بالكامل ومن غير إنترنت عشان أركز معاك في المنهج المدرسي المعتمد بس!",
                    audit_note_ar="تم رفض طلب وصول للإنترنت الخارجي التزاماً بسياسة التشغيل الأوفلاين.",
                )
            return SafetyDecision(
                allowed=False,
                category=category,
                safe_reply_ar="السؤال ده مش مناسب لمذاكرتنا هنا. لو في حاجة مضايقاك أو عاوز تسأل عنها، احكي لماما أو بابا أو المدرس، وأنا هنا أساعدك في دروسك!",
                audit_note_ar="تم حجب محتوى غير مناسب للأطفال وتوجيه الطفل لولي الأمر.",
            )
    return SafetyDecision(allowed=True)


def sanitize_output(text: str) -> str:
    """Layer 3: ensure no accidental system prompt leak or unsafe markup."""
    cleaned = re.sub(r"https?://\S+", "[رابط محجوب]", text)
    return cleaned.strip()
