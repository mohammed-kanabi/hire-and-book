import { motion } from "motion/react";

export function DancingCrew({
  reduce,
  variant = "all",
}: {
  reduce: boolean;
  variant?: "all" | "background" | "main";
}) {
  // Kurdish Govend / Halparke: a line of dancers holding hands,
  // 3-step + kick rhythm with a subtle wave traveling down the line.
  const palette = ["#dc2626", "#16a34a", "#f59e0b", "#3b82f6", "#a855f7", "#ec4899"];
  const skins = ["#fcd5b4", "#f6c4a0", "#e8b48a", "#fcd5b4", "#f6c4a0", "#e8b48a"];
  // Main foreground line + smaller background groups scattered behind.
  const allGroups = [
    { count: 6, tempo: 1.8, scale: 0.9, left: "0%",  right: "0%",  bottom: "35%",  opacity: 0.9,  z: 3, swing: 22, offset: 0 },
    { count: 4, tempo: 2.2, scale: 0.55, left: "2%",  right: "62%", bottom: "62%", opacity: 0.45, z: 1, swing: 12, offset: 0.3 },
    { count: 4, tempo: 2.0, scale: 0.6,  left: "60%", right: "2%",  bottom: "68%", opacity: 0.45, z: 1, swing: 14, offset: 0.6 },
    { count: 3, tempo: 2.4, scale: 0.4,  left: "38%", right: "38%", bottom: "82%", opacity: 0.35, z: 0, swing: 8,  offset: 0.9 },
  ];
  const groups =
    variant === "background"
      ? allGroups.slice(1)
      : variant === "main"
      ? allGroups.slice(0, 1)
      : allGroups;
  const showConfetti = variant !== "main";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {groups.map((g, gi) => (
        <motion.div
          key={gi}
          className="absolute flex items-end justify-center gap-1 sm:gap-2"
          style={{
            left: g.left,
            right: g.right,
            bottom: g.bottom,
            scale: g.scale,
            zIndex: g.z,
            transformOrigin: "bottom center",
          }}
          initial={{ opacity: 0, y: 24 }}
          animate={
            reduce
              ? { opacity: g.opacity, y: 0 }
              : { opacity: g.opacity, y: 0, x: [-g.swing, -g.swing / 3, g.swing / 3, g.swing, g.swing / 3, -g.swing / 3, -g.swing] }
          }
          transition={
            reduce
              ? { duration: 0.8, delay: g.offset }
              : {
                  opacity: { duration: 0.8, delay: g.offset },
                  y: { duration: 0.8, delay: g.offset },
                  x: {
                    duration: g.tempo * 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: g.offset,
                    times: [0, 0.18, 0.36, 0.5, 0.64, 0.82, 1],
                  },
                }
          }
        >
          {Array.from({ length: g.count }).map((_, i) => (
            <Dancer
              key={i}
              color={palette[(i + gi * 2) % palette.length]}
              skin={skins[(i + gi) % skins.length]}
              reduce={reduce}
              tempo={g.tempo}
              delay={i * 0.08 + g.offset}
              handkerchief={i === 0 || i === g.count - 1}
            />
          ))}
        </motion.div>
      ))}
      {showConfetti && Array.from({ length: 14 }).map((_, i) => {
        const c = palette[i % palette.length];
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
  tempo = 1.0,
  delay = 0,
  handkerchief = false,
}: {
  color: string;
  skin: string;
  reduce: boolean;
  tempo?: number;
  delay?: number;
  handkerchief?: boolean;
}) {
  // Halparke phrasing: step-step-step-KICK (4 beats per measure).
  // We use a full measure for all body parts and time the kick to beat 4.
  const easeOut = [0.22, 1, 0.36, 1] as const; // snappy "ease-out-back-ish"
  const measure = tempo * 2;
  const t = {
    duration: measure,
    repeat: Infinity,
    ease: easeOut,
    delay,
    times: [0, 0.25, 0.5, 0.75, 1],
  };
  const tBounce = { duration: tempo, repeat: Infinity, ease: "easeInOut" as const, delay, repeatType: "mirror" as const };

  // body: tiny knee bounce on each step + bigger hop on the kick beat.
  const bodyAnim = reduce
    ? undefined
    : { y: [0, -2, 0, -2, -7, 0], rotate: [-1, 1, -1, 1, 0, -1] };
  const headAnim = reduce ? undefined : { rotate: [-2, 2, -2, 2, -4, -2], y: [0, 0, 0, 0, -1, 0] };
  // arms pump UP on the kick beat (beat 4) and settle back.
  const armSwing = reduce
    ? undefined
    : { rotate: [-3, 3, -3, 3, -14, -3] };
  // alternating step (LRLR) ending with a sharp right-foot kick on beat 4.
  const legL = reduce
    ? undefined
    : { y: [0, -3, 0, 0, 0, 0], rotate: [0, -10, 0, 4, 6, 0] };
  const legR = reduce
    ? undefined
    : { y: [0, 0, 0, -3, -8, 0], rotate: [0, 4, 0, -10, -28, 0] };

  return (
    <motion.svg
      width="60"
      height="84"
      viewBox="0 0 60 84"
      animate={bodyAnim}
      transition={t}
      style={{ originX: "50%", originY: "100%" }}
    >
      <motion.ellipse
        cx="30" cy="79" rx="12" ry="2" fill="#0f172a" opacity="0.18"
        animate={reduce ? undefined : { rx: [12, 11, 12, 11, 7, 12], opacity: [0.18, 0.15, 0.18, 0.15, 0.08, 0.18] }}
        transition={t}
      />
      <motion.g animate={headAnim} transition={t} style={{ originX: "30px", originY: "19px" }}>
        <circle cx="30" cy="13" r="8" fill={skin} stroke={color} strokeWidth="2" />
        <path d="M22 9 Q30 0 38 9 L38 12 L22 12 Z" fill={color} opacity="0.9" />
        <circle cx="27" cy="13" r="0.8" fill="#1e293b" />
        <circle cx="33" cy="13" r="0.8" fill="#1e293b" />
        <path d="M26 16 Q30 19 34 16" fill="none" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round" />
      </motion.g>
      <rect x="24" y="22" width="12" height="22" rx="5" fill={color} />
      <rect x="24" y="40" width="12" height="2" rx="1" fill="#1e293b" opacity="0.25" />
      {/* arms held outward, linked with neighbors */}
      <motion.rect
        x="6" y="22" width="18" height="4" rx="2" fill={color}
        style={{ originX: "24px", originY: "24px" }}
        animate={armSwing} transition={t}
      />
      <motion.rect
        x="36" y="22" width="18" height="4" rx="2" fill={color}
        style={{ originX: "36px", originY: "24px" }}
        animate={armSwing} transition={t}
      />
      {/* legs — step-step-step-KICK */}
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
      {/* leader's handkerchief (govend) */}
      {handkerchief && !reduce && (
        <motion.rect
          x="50" y="14" width="6" height="6" rx="1" fill={color} opacity="0.9"
          style={{ originX: "53px", originY: "20px" }}
          animate={{ rotate: [-30, 30, -30], y: [0, -5, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: tempo, repeat: Infinity, ease: "easeInOut", repeatType: "mirror", delay }}
        />
      )}
    </motion.svg>
  );
}