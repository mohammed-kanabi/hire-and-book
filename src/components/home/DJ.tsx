import { motion } from "motion/react";

export function DJ({ reduce }: { reduce: boolean }) {
  const t = { duration: 0.9, repeat: Infinity, ease: "easeInOut" as const, repeatType: "mirror" as const };
  const spin = { duration: 2.4, repeat: Infinity, ease: "linear" as const };

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute bottom-[18%] left-[3%] sm:left-[5%]"
      style={{ width: 150, height: 170 }}
    >
      {/* music notes */}
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute text-base font-bold"
          style={{ left: 110 + i * 6, top: 10, color: ["#ec4899", "#6366f1", "#f59e0b"][i] }}
          initial={{ opacity: 0, y: 0 }}
          animate={reduce ? { opacity: 0.6 } : { opacity: [0, 1, 0], y: [0, -28, -42] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.6, ease: "easeOut" }}
        >
          {i % 2 === 0 ? "♪" : "♫"}
        </motion.span>
      ))}

      <svg viewBox="0 0 150 170" width="150" height="170">
        {/* shadow */}
        <ellipse cx="75" cy="166" rx="44" ry="3" fill="#0f172a" opacity="0.18" />

        {/* DJ booth / table */}
        <rect x="10" y="110" width="130" height="38" rx="6" fill="#1e293b" />
        <rect x="10" y="110" width="130" height="6" rx="3" fill="#334155" />
        {/* equalizer bars on booth */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <motion.rect
            key={i}
            x={20 + i * 14}
            y={132}
            width="6"
            height="10"
            rx="1"
            fill={["#ec4899", "#6366f1", "#22c55e", "#f59e0b"][i % 4]}
            animate={reduce ? undefined : { height: [4, 12, 6, 14, 4], y: [138, 130, 136, 128, 138] }}
            transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.08, ease: "easeInOut" }}
          />
        ))}

        {/* turntables (left and right discs) */}
        <motion.g
          style={{ originX: "32px", originY: "108px" }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={spin}
        >
          <circle cx="32" cy="108" r="14" fill="#0f172a" />
          <circle cx="32" cy="108" r="4" fill="#f59e0b" />
          <rect x="31" y="96" width="2" height="12" fill="#475569" />
        </motion.g>
        <motion.g
          style={{ originX: "118px", originY: "108px" }}
          animate={reduce ? undefined : { rotate: -360 }}
          transition={spin}
        >
          <circle cx="118" cy="108" r="14" fill="#0f172a" />
          <circle cx="118" cy="108" r="4" fill="#22c55e" />
          <rect x="117" y="96" width="2" height="12" fill="#475569" />
        </motion.g>

        {/* DJ body */}
        <motion.g
          animate={reduce ? undefined : { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] }}
          transition={t}
          style={{ originX: "75px", originY: "108px" }}
        >
          {/* torso */}
          <rect x="60" y="58" width="30" height="48" rx="8" fill="#6366f1" />
          {/* arms reaching to decks */}
          <motion.rect
            x="40" y="74" width="24" height="6" rx="3" fill="#6366f1"
            style={{ originX: "62px", originY: "77px" }}
            animate={reduce ? undefined : { rotate: [10, -6, 10] }}
            transition={t}
          />
          <motion.rect
            x="86" y="74" width="24" height="6" rx="3" fill="#6366f1"
            style={{ originX: "88px", originY: "77px" }}
            animate={reduce ? undefined : { rotate: [-10, 6, -10] }}
            transition={t}
          />
          {/* hands */}
          <circle cx="36" cy="80" r="4" fill="#fcd5b4" />
          <circle cx="114" cy="80" r="4" fill="#fcd5b4" />

          {/* head */}
          <motion.g
            style={{ originX: "75px", originY: "52px" }}
            animate={reduce ? undefined : { rotate: [-4, 4, -4] }}
            transition={t}
          >
            <circle cx="75" cy="46" r="13" fill="#fcd5b4" stroke="#1e293b" strokeWidth="1.2" />
            {/* hair / cap */}
            <path d="M62 44 Q75 28 88 44 L88 48 L62 48 Z" fill="#1e293b" />
            {/* headphones */}
            <path d="M61 46 Q75 32 89 46" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <rect x="57" y="44" width="7" height="10" rx="2" fill="#ec4899" />
            <rect x="86" y="44" width="7" height="10" rx="2" fill="#ec4899" />
            {/* face */}
            <circle cx="71" cy="48" r="0.9" fill="#1e293b" />
            <circle cx="79" cy="48" r="0.9" fill="#1e293b" />
            <path d="M70 52 Q75 56 80 52" fill="none" stroke="#1e293b" strokeWidth="1.4" strokeLinecap="round" />
            {/* sunglasses tint */}
            <rect x="68" y="46" width="14" height="3" rx="1" fill="#0f172a" opacity="0.6" />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}