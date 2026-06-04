import { motion } from "motion/react";

type Props = { reduce: boolean };

/**
 * Decorative hero backdrop depicting a wedding reception hall:
 * draped ceiling, hanging chandeliers, swag string lights, a floral arch
 * with bride & groom silhouettes, perspective floor and banquet tables.
 * Pure SVG/CSS — no external images.
 */
export function WeddingHall({ reduce }: Props) {
  const sway = reduce
    ? undefined
    : { rotate: [-1.5, 1.5, -1.5] as number[] };
  const swayT = { duration: 6, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Warm hall wash */}
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50/40 via-white to-violet-50/60" />

      {/* Ceiling drape */}
      <svg
        className="absolute inset-x-0 top-0 h-40 w-full text-rose-100"
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="drape" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L1200,0 L1200,40 Q1050,140 900,40 Q750,140 600,40 Q450,140 300,40 Q150,140 0,40 Z"
          fill="url(#drape)"
        />
      </svg>

      {/* Swag string lights */}
      <svg
        className="absolute inset-x-0 top-10 h-32 w-full text-amber-400"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,20 Q200,90 400,30 T800,30 T1200,30"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {Array.from({ length: 18 }).map((_, i) => {
          const x = 30 + i * 65;
          // approximate swag y for each x along the path
          const t = (x % 400) / 400;
          const y = 20 + Math.sin(t * Math.PI) * 55;
          return (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r={2.5}
              fill="currentColor"
              initial={{ opacity: 0.4 }}
              animate={
                reduce
                  ? undefined
                  : { opacity: [0.4, 1, 0.4] }
              }
              transition={{
                duration: 2.4 + (i % 5) * 0.3,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.15,
              }}
            />
          );
        })}
      </svg>

      {/* Chandeliers */}
      {[
        { left: "18%", scale: 1, delay: 0 },
        { left: "50%", scale: 1.15, delay: 0.4 },
        { left: "82%", scale: 1, delay: 0.8 },
      ].map((c, i) => (
        <motion.div
          key={i}
          className="absolute top-0"
          style={{
            left: c.left,
            transform: `translateX(-50%) scale(${c.scale})`,
            transformOrigin: "top center",
          }}
          animate={sway}
          transition={{ ...swayT, delay: c.delay }}
        >
          <svg width="56" height="90" viewBox="0 0 56 90" fill="none">
            <line x1="28" y1="0" x2="28" y2="28" stroke="#cbd5e1" strokeWidth="1" />
            <path
              d="M10 40 Q28 60 46 40 Q46 50 28 56 Q10 50 10 40 Z"
              fill="#fde68a"
              stroke="#d4a017"
              strokeWidth="0.8"
              opacity="0.9"
            />
            <circle cx="28" cy="32" r="3" fill="#fbbf24" />
            <circle cx="14" cy="46" r="2" fill="#fcd34d" />
            <circle cx="42" cy="46" r="2" fill="#fcd34d" />
            <circle cx="28" cy="58" r="2.5" fill="#fbbf24" />
            <circle cx="28" cy="68" r="1.5" fill="#fde68a" />
          </svg>
        </motion.div>
      ))}

      {/* Perspective floor */}
      <div className="absolute inset-x-0 bottom-0 h-[55%]">
        <div
          className="absolute inset-0 bg-gradient-to-b from-slate-50 to-rose-50/40"
          style={{ clipPath: "polygon(8% 0%, 92% 0%, 100% 100%, 0% 100%)" }}
        />
        {/* Aisle runner */}
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1/3 bg-gradient-to-b from-white/90 to-rose-100/70 shadow-inner"
          style={{ clipPath: "polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)" }}
        />
        {/* Aisle petals */}
        <div className="absolute inset-x-0 top-0 h-full">
          {Array.from({ length: 14 }).map((_, i) => {
            const top = (i / 14) * 100;
            const offset = (i % 2 === 0 ? -1 : 1) * (4 + (i % 4));
            return (
              <div
                key={i}
                className="absolute h-1.5 w-1.5 rounded-full bg-rose-300/70"
                style={{
                  top: `${top}%`,
                  left: `calc(50% + ${offset}%)`,
                  transform: "translate(-50%, -50%)",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Floral arch + silhouettes */}
      <div className="absolute left-1/2 bottom-[36%] -translate-x-1/2">
        <svg width="220" height="180" viewBox="0 0 220 180" fill="none">
          {/* Arch frame */}
          <path
            d="M30,180 Q30,20 110,20 Q190,20 190,180"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="3"
          />
          {/* Floral cluster top */}
          <g>
            <circle cx="110" cy="18" r="10" fill="#f9a8d4" />
            <circle cx="98" cy="22" r="7" fill="#fbcfe8" />
            <circle cx="122" cy="22" r="7" fill="#fbcfe8" />
            <circle cx="105" cy="10" r="5" fill="#e9d5ff" />
            <circle cx="118" cy="10" r="5" fill="#e9d5ff" />
          </g>
          {/* Side florals */}
          <circle cx="36" cy="60" r="6" fill="#f9a8d4" />
          <circle cx="28" cy="74" r="4" fill="#fbcfe8" />
          <circle cx="184" cy="60" r="6" fill="#f9a8d4" />
          <circle cx="192" cy="74" r="4" fill="#fbcfe8" />
          <circle cx="44" cy="110" r="4" fill="#e9d5ff" />
          <circle cx="176" cy="110" r="4" fill="#e9d5ff" />
          {/* Drapes */}
          <path d="M34,30 Q50,90 44,180" fill="#fdf2f8" opacity="0.7" />
          <path d="M186,30 Q170,90 176,180" fill="#fdf2f8" opacity="0.7" />
        </svg>
        {/* Bride & groom silhouettes */}
        <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
          <div className="h-12 w-3 rounded-t-md bg-slate-800" />
          <div
            className="h-11 w-5 bg-slate-200"
            style={{ clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)" }}
          />
        </div>
      </div>

      {/* Banquet tables — left side */}
      <div className="absolute bottom-6 left-2 sm:left-6 flex flex-col gap-6 sm:gap-8">
        {[0, 1, 2].map((i) => (
          <BanquetTable key={`l-${i}`} scale={0.7 + i * 0.15} />
        ))}
      </div>
      {/* Banquet tables — right side */}
      <div className="absolute bottom-6 right-2 sm:right-6 flex flex-col gap-6 sm:gap-8 items-end">
        {[0, 1, 2].map((i) => (
          <BanquetTable key={`r-${i}`} scale={0.7 + i * 0.15} />
        ))}
      </div>

      {/* Foreground sparkles */}
      {!reduce && (
        <>
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute h-1 w-1 rounded-full bg-amber-300/80"
              style={{
                left: `${10 + i * 8}%`,
                bottom: `${20 + (i % 4) * 12}%`,
                filter: "blur(0.5px)",
              }}
              animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.3, 0.8] }}
              transition={{
                duration: 3 + (i % 3),
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.2,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}

function BanquetTable({ scale = 1 }: { scale?: number }) {
  return (
    <div
      className="relative"
      style={{ transform: `scale(${scale})`, transformOrigin: "bottom left" }}
    >
      <div className="relative h-6 w-20 rounded-full border border-slate-200 bg-white shadow-sm">
        {/* Chairs around */}
        <div className="absolute -top-1.5 left-2 h-3 w-3 rounded-full bg-slate-200" />
        <div className="absolute -top-1.5 right-2 h-3 w-3 rounded-full bg-slate-200" />
        <div className="absolute -bottom-1.5 left-2 h-3 w-3 rounded-full bg-slate-200" />
        <div className="absolute -bottom-1.5 right-2 h-3 w-3 rounded-full bg-slate-200" />
        {/* Centerpiece */}
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-300" />
      </div>
    </div>
  );
}