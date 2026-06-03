import { motion } from "motion/react";

export function DancingCrew({ reduce }: { reduce: boolean }) {
  const dancers = [
    { x: "6%",  y: "58%", scale: 1.05, hue: "#6366f1", skin: "#fcd5b4", delay: 0.0, tempo: 0.55 },
    { x: "72%", y: "16%", scale: 0.85, hue: "#ec4899", skin: "#f6c4a0", delay: 0.2, tempo: 0.7  },
    { x: "86%", y: "66%", scale: 0.95, hue: "#f59e0b", skin: "#fcd5b4", delay: 0.45, tempo: 0.6 },
    { x: "28%", y: "10%", scale: 0.7,  hue: "#10b981", skin: "#e8b48a", delay: 0.8, tempo: 0.8 },
    { x: "50%", y: "78%", scale: 0.8,  hue: "#3b82f6", skin: "#f6c4a0", delay: 1.1, tempo: 0.65 },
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
            className="absolute top-0 h-2 w-2 rounded-sm"
            style={{ left, background: c }}
            initial={{ y: -20, opacity: 0, rotate: 0 }}
            animate={
              reduce
                ? { opacity: 0.5 }
                : { y: ["-10%", "110%"], opacity: [0, 0.7, 0], rotate: [0, 360] }
            }
            transition={{ duration: 6 + (i % 4), repeat: Infinity, delay, ease: "linear" }}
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
  tempo = 0.6,
  variant = 0,
}: {
  color: string;
  skin: string;
  reduce: boolean;
  delay: number;
  tempo?: number;
  variant?: number;
}) {
  // Variants give each dancer its own choreography
  // 0 = classic bounce, 1 = side-step + tilt, 2 = spin-hop
  const dur = tempo;
  const t = { duration: dur, repeat: Infinity, ease: "easeInOut" as const, delay, repeatType: "mirror" as const };
  const tLong = { duration: dur * 2, repeat: Infinity, ease: "easeInOut" as const, delay };

  const bodyAnim = reduce
    ? undefined
    : variant === 1
    ? { y: [0, -10, 0], x: [0, 6, -6, 0], rotate: [-4, 4, -4] }
    : variant === 2
    ? { y: [0, -14, 0], rotate: [0, 8, -8, 0] }
    : { y: [0, -10, 0, -5, 0], rotate: [-2, 2, -2] };

  const headAnim = reduce ? undefined : { rotate: [-6, 6, -6], y: [0, -2, 0] };
  const armL = reduce
    ? undefined
    : variant === 2
    ? { rotate: [-40, 60, -40] }
    : { rotate: [-30, 45, -30] };
  const armR = reduce
    ? undefined
    : variant === 2
    ? { rotate: [60, -40, 60] }
    : { rotate: [45, -30, 45] };
  const legL = reduce ? undefined : { rotate: [-12, 18, -12], y: [0, -2, 0] };
  const legR = reduce ? undefined : { rotate: [18, -12, 18], y: [0, -2, 0] };

  return (
    <motion.svg
      width="100"
      height="140"
      viewBox="0 0 100 140"
      animate={bodyAnim}
      transition={t}
      style={{ originX: "50%", originY: "100%" }}
    >
      {/* shadow */}
      <motion.ellipse
        cx="50" cy="132" rx="20" ry="3" fill="#0f172a" opacity="0.18"
        animate={reduce ? undefined : { rx: [20, 14, 20], opacity: [0.18, 0.08, 0.18] }}
        transition={t}
      />
      {/* head */}
      <motion.g animate={headAnim} transition={t} style={{ originX: "50px", originY: "32px" }}>
        <circle cx="50" cy="22" r="13" fill={skin} stroke={color} strokeWidth="2" />
        {/* hair tuft */}
        <path d={`M38 17 Q50 4 62 17`} fill={color} opacity="0.85" />
        {/* eyes */}
        <circle cx="45" cy="22" r="1.4" fill="#1e293b" />
        <circle cx="55" cy="22" r="1.4" fill="#1e293b" />
        {/* smile */}
        <path d="M44 27 Q50 32 56 27" fill="none" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round" />
      </motion.g>
      {/* body */}
      <rect x="40" y="36" width="20" height="36" rx="8" fill={color} />
      {/* belt accent */}
      <rect x="40" y="66" width="20" height="4" rx="2" fill="#1e293b" opacity="0.25" />
      {/* left arm */}
      <motion.rect
        x="32" y="38" width="7" height="30" rx="3.5" fill={color}
        style={{ originX: "36px", originY: "40px" }}
        animate={armL} transition={t}
      />
      {/* right arm */}
      <motion.rect
        x="61" y="38" width="7" height="30" rx="3.5" fill={color}
        style={{ originX: "64px", originY: "40px" }}
        animate={armR} transition={t}
      />
      {/* legs */}
      <motion.rect
        x="42" y="72" width="7" height="32" rx="3.5" fill="#334155"
        style={{ originX: "45px", originY: "72px" }}
        animate={legL} transition={t}
      />
      <motion.rect
        x="51" y="72" width="7" height="32" rx="3.5" fill="#334155"
        style={{ originX: "54px", originY: "72px" }}
        animate={legR} transition={t}
      />
      {/* shoes */}
      <motion.ellipse
        cx="45" cy="106" rx="6" ry="3" fill="#0f172a"
        style={{ originX: "45px", originY: "104px" }}
        animate={legL} transition={t}
      />
      <motion.ellipse
        cx="54" cy="106" rx="6" ry="3" fill="#0f172a"
        style={{ originX: "54px", originY: "104px" }}
        animate={legR} transition={t}
      />
      {/* musical sparkle */}
      {!reduce && (
        <motion.circle
          cx="78" cy="20" r="2" fill={color}
          animate={{ y: [0, -8, 0], opacity: [0, 1, 0] }}
          transition={tLong}
        />
      )}
    </motion.svg>
  );
}