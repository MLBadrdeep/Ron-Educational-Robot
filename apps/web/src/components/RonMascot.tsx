export type RonMood = "idle" | "listening" | "thinking" | "speaking" | "happy";

interface RonMascotProps {
  mood: RonMood;
  size?: number;
}

export function RonMascot({ mood, size = 76 }: RonMascotProps) {
  const ringColor =
    mood === "listening"
      ? "#E11D48"
      : mood === "speaking"
      ? "#F59E0B"
      : mood === "thinking"
      ? "#0284C7"
      : "#0B7A75";

  return (
    <div
      className={`ron-mascot ron-mood-${mood}`}
      style={{ width: size, height: size }}
      aria-label={`رون في حالة ${mood}`}
    >
      <svg viewBox="0 0 120 120" width={size} height={size} role="img">
        {/* Outer halo */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="#E6F6F5"
          stroke={ringColor}
          strokeWidth="4"
        />
        {/* Antenna */}
        <line x1="60" y1="12" x2="60" y2="24" stroke="#0B7A75" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="10" r="5" fill={mood === "listening" ? "#E11D48" : "#F59E0B"} />
        {/* Head */}
        <rect x="24" y="24" width="72" height="68" rx="22" fill="#0B7A75" />
        {/* Screen face */}
        <rect x="33" y="34" width="54" height="44" rx="14" fill="#102A43" />

        {/* Eyes */}
        {mood === "happy" ? (
          <>
            <path d="M43 54 Q49 46 55 54" stroke="#FCD34D" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M65 54 Q71 46 77 54" stroke="#FCD34D" strokeWidth="4" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="49" cy="52" r={mood === "listening" ? 6 : 5} fill="#5EEAD4" />
            <circle cx="71" cy="52" r={mood === "listening" ? 6 : 5} fill="#5EEAD4" />
            <circle cx="47" cy="50" r="1.8" fill="#FFFFFF" />
            <circle cx="69" cy="50" r="1.8" fill="#FFFFFF" />
          </>
        )}

        {/* Mouth */}
        {mood === "speaking" ? (
          <ellipse cx="60" cy="67" rx="8" ry="5" fill="#F59E0B" />
        ) : mood === "thinking" ? (
          <line x1="52" y1="67" x2="68" y2="67" stroke="#93C5FD" strokeWidth="3.5" strokeLinecap="round" />
        ) : (
          <path d="M49 65 Q60 74 71 65" stroke="#5EEAD4" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        )}

        {/* Side ears */}
        <rect x="16" y="46" width="8" height="22" rx="4" fill="#F59E0B" />
        <rect x="96" y="46" width="8" height="22" rx="4" fill="#F59E0B" />
      </svg>
    </div>
  );
}
