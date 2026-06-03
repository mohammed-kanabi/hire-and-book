import { motion } from "motion/react";

export function DancingCrew({ reduce }: { reduce: boolean }) {
  // Kurdish Govend / Halparke: a line of dancers holding hands,
  // synchronized side-step with knee bounce and shoulder sway.
  const palette = ["#dc2626", "#16a34a", "#f59e0b", "#3b82f6", "#a855f7", "#ec4899"];
  const skins = ["#fcd5b4", "#f6c4a0", "#e8b48a", "#fcd5b4", "#f6c4a0", "#e8b48a"];
  const count = 6;
  const tempo = 1.6;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute left-0 right-0 bottom-[8%] flex items-end justify-center gap-1 sm:gap-2"
        initial={{ opacity: 0, y: 24 }}
        animate={
          reduce
            ? { opacity: 0.75, y: 0 }
            : { opacity: 0.75, y: 0, x: [-16, 16, -16] }
        }
        transition={
          reduce
            ? { duration: 0.8 }
            : {
                opacity: { duration: 0.8 },
                y: { duration: 0.8 },
                x: { duration: tempo * 2, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" },
              }
        }
      >
        {Array.from({ length: count }).map((_, i) => (
          <Dancer
            key={i}
            color={palette[i % palette.length]}
            skin={skins[i % skins.length]}
            reduce={reduce}
            tempo={tempo}
            handkerchief={i === 0 || i === count - 1}
          />
        ))}
      </motion.div>
      {Array.from({ length: 14 }).map((_, i) => {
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
  handkerchief = false,
}: {
  color: string;
  skin: string;
  reduce: boolean;
  tempo?: number;
  handkerchief?: boolean;
}) {
  // Shared delay=0 so the whole line moves in unison (halparke).
  const t = { duration: tempo, repeat: Infinity, ease: "easeInOut" as const, repeatType: "mirror" as const };
  const tStep = { duration: tempo / 2, repeat: Infinity, ease: "easeInOut" as const, repeatType: "mirror" as const };

  const bodyAnim = reduce ? undefined : { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] };
  const headAnim = reduce ? undefined : { rotate: [-3, 3, -3] };
  const armSwing = reduce ? undefined : { rotate: [-4, 4, -4] };
  const legL = reduce ? undefined : { y: [0, -2, 0], rotate: [-4, 2, -4] };
  const legR = reduce ? undefined : { y: [-2, 0, -2], rotate: [2, -4, 2] };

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
        animate={reduce ? undefined : { rx: [12, 9, 12], opacity: [0.18, 0.1, 0.18] }}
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
      {/* legs — alternating step */}
      <motion.rect
        x="25" y="43" width="4" height="19" rx="2" fill="#334155"
        style={{ originX: "27px", originY: "43px" }}
        animate={legL} transition={tStep}
      />
      <motion.rect
        x="31" y="43" width="4" height="19" rx="2" fill="#334155"
        style={{ originX: "32px", originY: "43px" }}
        animate={legR} transition={tStep}
      />
      <motion.ellipse
        cx="27" cy="64" rx="4" ry="2" fill="#0f172a"
        style={{ originX: "27px", originY: "62px" }}
        animate={legL} transition={tStep}
      />
      <motion.ellipse
        cx="32" cy="64" rx="4" ry="2" fill="#0f172a"
        style={{ originX: "32px", originY: "62px" }}
        animate={legR} transition={tStep}
      />
      {/* leader's handkerchief (govend) */}
      {handkerchief && !reduce && (
        <motion.rect
          x="50" y="14" width="6" height="6" rx="1" fill={color} opacity="0.9"
          style={{ originX: "53px", originY: "20px" }}
          animate={{ rotate: [-25, 25, -25], y: [0, -3, 0] }}
          transition={{ duration: tempo / 1.5, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }}
        />
      )}
    </motion.svg>
  );
}