import { motion } from "motion/react";

export function Newlyweds({ reduce }: { reduce: boolean }) {
  const sway = { duration: 2.4, repeat: Infinity, ease: "easeInOut" as const, repeatType: "mirror" as const };
  const heart = { duration: 1.6, repeat: Infinity, ease: "easeOut" as const };

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute bottom-[14%] right-[1%] sm:right-[2%]"
      style={{ width: 180, height: 190 }}
    >
      {/* floating hearts above the couple */}
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute text-base"
          style={{ left: 70 + i * 14, top: 30, color: ["#ec4899", "#f43f5e", "#a855f7"][i] }}
          initial={{ opacity: 0, y: 0, scale: 0.6 }}
          animate={
            reduce
              ? { opacity: 0.6, scale: 1 }
              : { opacity: [0, 1, 0], y: [0, -34, -52], scale: [0.6, 1.1, 0.9] }
          }
          transition={{ ...heart, delay: i * 0.5 }}
        >
          ♥
        </motion.span>
      ))}

      <svg viewBox="0 0 180 190" width="180" height="190">
        {/* shadow */}
        <ellipse cx="90" cy="184" rx="60" ry="3.5" fill="#0f172a" opacity="0.18" />

        {/* sofa */}
        {/* back cushion */}
        <rect x="14" y="92" width="152" height="42" rx="14" fill="#7c3aed" />
        <rect x="14" y="92" width="152" height="10" rx="6" fill="#a78bfa" opacity="0.6" />
        {/* seat */}
        <rect x="6" y="128" width="168" height="36" rx="10" fill="#6d28d9" />
        {/* arms */}
        <rect x="0" y="118" width="20" height="50" rx="8" fill="#5b21b6" />
        <rect x="160" y="118" width="20" height="50" rx="8" fill="#5b21b6" />
        {/* legs */}
        <rect x="14" y="166" width="6" height="10" fill="#1e293b" />
        <rect x="160" y="166" width="6" height="10" fill="#1e293b" />

        {/* couple group — gentle sway together */}
        <motion.g
          animate={reduce ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
          transition={sway}
          style={{ originX: "90px", originY: "150px" }}
        >
          {/* === GROOM (left) === */}
          <g>
            {/* legs */}
            <rect x="46" y="130" width="8" height="28" rx="3" fill="#1e293b" />
            <rect x="58" y="130" width="8" height="28" rx="3" fill="#1e293b" />
            {/* shoes */}
            <ellipse cx="50" cy="160" rx="6" ry="2.5" fill="#0f172a" />
            <ellipse cx="62" cy="160" rx="6" ry="2.5" fill="#0f172a" />
            {/* torso - tuxedo */}
            <rect x="40" y="88" width="32" height="46" rx="6" fill="#0f172a" />
            {/* shirt + bowtie */}
            <path d="M52 88 L60 102 L56 122 L60 122 L64 102 L72 88 Z" fill="#ffffff" />
            <path d="M54 100 L60 104 L66 100 L64 96 L56 96 Z" fill="#ec4899" />
            {/* arm around partner */}
            <motion.rect
              x="62" y="92" width="36" height="7" rx="3" fill="#0f172a"
              style={{ originX: "64px", originY: "95px" }}
              animate={reduce ? undefined : { rotate: [-4, 2, -4] }}
              transition={sway}
            />
            {/* head */}
            <motion.g
              style={{ originX: "56px", originY: "82px" }}
              animate={reduce ? undefined : { rotate: [-3, 3, -3] }}
              transition={sway}
            >
              <circle cx="56" cy="74" r="11" fill="#f6c4a0" stroke="#1e293b" strokeWidth="1.2" />
              {/* hair */}
              <path d="M46 72 Q56 58 66 72 L66 76 L46 76 Z" fill="#1e293b" />
              {/* eyes */}
              <circle cx="52" cy="74" r="0.9" fill="#1e293b" />
              <circle cx="60" cy="74" r="0.9" fill="#1e293b" />
              {/* smile */}
              <path d="M51 78 Q56 82 61 78" fill="none" stroke="#1e293b" strokeWidth="1.4" strokeLinecap="round" />
            </motion.g>
          </g>

          {/* === BRIDE (right) === */}
          <g>
            {/* legs hidden under dress */}
            <rect x="114" y="132" width="7" height="24" rx="3" fill="#fcd5b4" />
            <rect x="124" y="132" width="7" height="24" rx="3" fill="#fcd5b4" />
            <ellipse cx="117" cy="158" rx="5" ry="2.2" fill="#ec4899" />
            <ellipse cx="127" cy="158" rx="5" ry="2.2" fill="#ec4899" />
            {/* dress (flared) */}
            <path d="M104 96 L140 96 L150 138 L94 138 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
            {/* dress ruffle */}
            <path d="M94 138 Q122 132 150 138 L150 142 L94 142 Z" fill="#f1f5f9" />
            {/* sash */}
            <rect x="100" y="112" width="44" height="4" fill="#ec4899" />
            {/* bouquet */}
            <motion.g
              style={{ originX: "138px", originY: "118px" }}
              animate={reduce ? undefined : { rotate: [-6, 6, -6] }}
              transition={sway}
            >
              <circle cx="138" cy="118" r="6" fill="#ec4899" />
              <circle cx="142" cy="116" r="4" fill="#f9a8d4" />
              <circle cx="135" cy="115" r="3.5" fill="#fb7185" />
              <circle cx="139" cy="121" r="3" fill="#22c55e" />
              <rect x="137" y="120" width="2" height="10" fill="#16a34a" />
            </motion.g>
            {/* head */}
            <motion.g
              style={{ originX: "122px", originY: "82px" }}
              animate={reduce ? undefined : { rotate: [3, -3, 3] }}
              transition={sway}
            >
              {/* veil behind */}
              <path d="M108 72 Q122 56 136 72 L138 96 L106 96 Z" fill="#ffffff" opacity="0.7" />
              <circle cx="122" cy="74" r="11" fill="#fcd5b4" stroke="#1e293b" strokeWidth="1.2" />
              {/* hair bun */}
              <circle cx="122" cy="62" r="5" fill="#78350f" />
              {/* tiara */}
              <path d="M114 65 L118 60 L122 65 L126 60 L130 65" fill="none" stroke="#f59e0b" strokeWidth="1.4" strokeLinecap="round" />
              {/* eyes */}
              <circle cx="118" cy="74" r="0.9" fill="#1e293b" />
              <circle cx="126" cy="74" r="0.9" fill="#1e293b" />
              {/* smile */}
              <path d="M117 78 Q122 82 127 78" fill="none" stroke="#1e293b" strokeWidth="1.4" strokeLinecap="round" />
              {/* lips */}
              <ellipse cx="122" cy="79" rx="2" ry="0.7" fill="#ec4899" />
            </motion.g>
          </g>
        </motion.g>
      </svg>
    </div>
  );
}