import { motion } from "motion/react";

export function DancingCrew({ reduce }: { reduce: boolean }) {
  const dancers = [
    { x: "8%", y: "62%", scale: 1, hue: "#6366f1", skin: "#fcd5b4", delay: 0 },
    { x: "72%", y: "18%", scale: 0.85, hue: "#ec4899", skin: "#f6c4a0", delay: 0.3 },
    { x: "85%", y: "70%", scale: 0.95, hue: "#f59e0b", skin: "#fcd5b4", delay: 0.6 },
    { x: "30%", y: "12%", scale: 0.7, hue: "#10b981", skin: "#e8b48a", delay: 0.9 },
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
          animate={{ opacity: 0.55, y: 0 }}
          transition={{ duration: 0.8, delay: d.delay }}
        >
          <Dancer color={d.hue} skin={d.skin} reduce={reduce} delay={d.delay} />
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
}: {
  color: string;
  skin: string;
  reduce: boolean;
  delay: number;
}) {
  const bounce = reduce ? undefined : { y: [0, -8, 0, -4, 0] };
  const swayL = reduce ? undefined : { rotate: [-15, 25, -15] };
  const swayR = reduce ? undefined : { rotate: [25, -15, 25] };
  const legL = reduce ? undefined : { rotate: [-10, 15, -10] };
  const legR = reduce ? undefined : { rotate: [15, -10, 15] };
  const t = { duration: 1.2, repeat: Infinity, ease: "easeInOut" as const, delay };
  return (
    <motion.svg width="90" height="120" viewBox="0 0 90 120" animate={bounce} transition={t}>
      <circle cx="45" cy="20" r="12" fill={skin} stroke={color} strokeWidth="2" />
      <rect x="38" y="32" width="14" height="32" rx="6" fill={color} />
      <motion.rect
        x="32" y="34" width="6" height="26" rx="3" fill={color}
        style={{ originX: "100%", originY: "0%" }}
        animate={swayL} transition={t}
      />
      <motion.rect
        x="52" y="34" width="6" height="26" rx="3" fill={color}
        style={{ originX: "0%", originY: "0%" }}
        animate={swayR} transition={t}
      />
      <motion.rect
        x="38" y="64" width="6" height="30" rx="3" fill="#334155"
        style={{ originX: "50%", originY: "0%" }}
        animate={legL} transition={t}
      />
      <motion.rect
        x="46" y="64" width="6" height="30" rx="3" fill="#334155"
        style={{ originX: "50%", originY: "0%" }}
        animate={legR} transition={t}
      />
      <path d="M40 22 Q45 26 50 22" fill="none" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" />
    </motion.svg>
  );
}