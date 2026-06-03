import { motion } from "motion/react";

export function DancingCrew({ reduce }: { reduce: boolean }) {
  const dancers = [
    { x: "6%",  y: "58%", scale: 0.7, hue: "#6366f1", skin: "#fcd5b4", delay: 0.0, tempo: 1.0 },
    { x: "72%", y: "16%", scale: 0.55, hue: "#ec4899", skin: "#f6c4a0", delay: 0.2, tempo: 1.3 },
    { x: "86%", y: "66%", scale: 0.6, hue: "#f59e0b", skin: "#fcd5b4", delay: 0.45, tempo: 1.1 },
    { x: "28%", y: "10%", scale: 0.5,  hue: "#10b981", skin: "#e8b48a", delay: 0.8, tempo: 1.5 },
    { x: "50%", y: "78%", scale: 0.55,  hue: "#3b82f6", skin: "#f6c4a0", delay: 1.1, tempo: 1.2 },
  ];
  const colors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {dancers.map((d, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: d.x, top: d.y, scale: d.scale }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 0.6, y: 0 }}
          transition={{ duration: 0.8, delay: d.delay }}
        >
          <Dancer color={d.hue} skin={d.skin} reduce={reduce} delay={d.delay} tempo={d.tempo} variant={i % 3} />
        </motion.div>
      ))}
      {Array.from({ length: 14 }).map((_, i) => {
        const c = colors[i % colors.length];
        const left = `${(i * 7.3) % 100}%`;
        const delay = (i % 5) * 0.4;
        return (
          <motion.span
            key={`c-${i}`}
            className="absolute top-0 h-1.5 w-1.5 rounded-sm"
            style={{ left, background: c }}
            initial={{ y: -20, opacity: 0, rotate: 0 }}
            animate={
              reduce
                ? { opacity: 0.5 }
                : { y: ["-10%", "110%"], opacity: [0, 0.7, 0], rotate: [0, 360] }
            }
            transition={{ duration: 10 + (i % 4), repeat: Infinity, delay, ease: "linear" }}
          />
        );
      })}
    </div>
  );
}

function Dancer({
  color,
  skin,
  reduce,
  delay,
  tempo = 1.0,
  variant = 0,
}: {
  color: string;
  skin: string;
  reduce: boolean;
  delay: number;
  tempo?: number;
  variant?: number;
}) {
  const dur = tempo;
  const t = { duration: dur, repeat: Infinity, ease: "easeInOut" as const, delay, repeatType: "mirror" as const };
  const tLong = { duration: dur * 2, repeat: Infinity, ease: "easeInOut" as const, delay };

  const bodyAnim = reduce
    ? undefined
    : variant === 1
    ? { y: [0, -6, 0], x: [0, 4, -4, 0], rotate: [-3, 3, -3] }
    : variant === 2
    ? { y: [0, -8, 0], rotate: [0, 5, -5, 0] }
    : { y: [0, -6, 0, -3, 0], rotate: [-1.5, 1.5, -1.5] };

  const headAnim = reduce ? undefined : { rotate: [-4, 4, -4], y: [0, -1, 0] };
  const armL = reduce
    ? undefined
    : variant === 2
    ? { rotate: [-24, 36, -24] }
    : { rotate: [-18, 27, -18] };
  const armR = reduce
    ? undefined
    : variant === 2
    ? { rotate: [36, -24, 36] }
    : { rotate: [27, -18, 27] };
  const legL = reduce ? undefined : { rotate: [-7, 11, -7], y: [0, -1, 0] };
  const legR = reduce ? undefined : { rotate: [11, -7, 11], y: [0, -1, 0] };

  return (
    <motion.svg
      width="60"
      height="84"
      viewBox="0 0 60 84"
      animate={bodyAnim}
      transition={t}
      style={{ originX: "50%", originY: "100%" }}
    >
      {/* shadow */}
      <motion.ellipse
        cx="30" cy="79" rx="12" ry="2" fill="#0f172a" opacity="0.18"
        animate={reduce ? undefined : { rx: [12, 8, 12], opacity: [0.18, 0.08, 0.18] }}
        transition={t}
      />
      {/* head */}
      <motion.g animate={headAnim} transition={t} style={{ originX: "30px", originY: "19px" }}>
        <circle cx="30" cy="13" r="8" fill={skin} stroke={color} strokeWidth="2" />
        {/* hair tuft */}
        <path d="M23 10 Q30 2 37 10" fill={color} opacity="0.85" />
        {/* eyes */}
        <circle cx="27" cy="13" r="0.8" fill="#1e293b" />
        <circle cx="33" cy="13" r="0.8" fill="#1e293b" />
        {/* smile */}
        <path d="M26 16 Q30 19 34 16" fill="none" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round" />
      </motion.g>
      {/* body */}
      <rect x="24" y="22" width="12" height="22" rx="5" fill={color} />
      {/* belt accent */}
      <rect x="24" y="40" width="12" height="2" rx="1" fill="#1e293b" opacity="0.25" />
      {/* left arm */}
      <motion.rect
        x="19" y="23" width="4" height="18" rx="2" fill={color}
        style={{ originX: "22px", originY: "24px" }}
        animate={armL} transition={t}
      />
      {/* right arm */}
      <motion.rect
        x="37" y="23" width="4" height="18" rx="2" fill={color}
        style={{ originX: "38px", originY: "24px" }}
        animate={armR} transition={t}
      />
      {/* legs */}
      <motion.rect
        x="25" y="43" width="4" height="19" rx="2" fill="#334155"
        style={{ originX: "27px", originY: "43px" }}
        animate={legL} transition={t}
      />
      <motion.rect
        x="31" y="43" width="4" height="19" rx="2" fill="#334155"
        style={{ originX: "32px", originY: "43px" }}
        animate={legR} transition={t}
      />
      {/* shoes */}
      <motion.ellipse
        cx="27" cy="64" rx="4" ry="2" fill="#0f172a"
        style={{ originX: "27px", originY: "62px" }}
        animate={legL} transition={t}
      />
      <motion.ellipse
        cx="32" cy="64" rx="4" ry="2" fill="#0f172a"
        style={{ originX: "32px", originY: "62px" }}
        animate={legR} transition={t}
      />
      {/* musical sparkle */}
      {!reduce && (
        <motion.circle
          cx="47" cy="12" r="1.2" fill={color}
          animate={{ y: [0, -5, 0], opacity: [0, 1, 0] }}
          transition={tLong}
        />
      )}
    </motion.svg>
  );
}
