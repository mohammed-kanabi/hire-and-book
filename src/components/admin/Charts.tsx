type Item = { label: string; value: number };

function maxOf(items: Item[]) {
  return Math.max(1, ...items.map((i) => i.value));
}

export function BarChart({ items, height = 160 }: { items: Item[]; height?: number }) {
  const max = maxOf(items);
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {items.map((it) => {
        const h = (it.value / max) * (height - 24);
        return (
          <div key={it.label} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t bg-primary/80"
              style={{ height: `${h}px` }}
              title={`${it.label}: ${it.value}`}
            />
            <span className="truncate text-[10px] text-muted-foreground">
              {it.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function LineChart({
  points,
  height = 160,
}: {
  points: number[];
  height?: number;
}) {
  const max = Math.max(1, ...points);
  const w = 100;
  const path = points
    .map((p, i) => {
      const x = (i / Math.max(1, points.length - 1)) * w;
      const y = height - (p / max) * (height - 8) - 4;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" preserveAspectRatio="none">
      <path d={path} fill="none" stroke="currentColor" className="text-primary" strokeWidth="1.5" />
    </svg>
  );
}

export function PieChart({ items, size = 160 }: { items: Item[]; size?: number }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  let acc = 0;
  const r = size / 2;
  const palette = [
    "hsl(var(--primary))",
    "hsl(var(--accent))",
    "hsl(var(--secondary))",
    "hsl(var(--muted-foreground))",
    "oklch(0.7 0.12 30)",
    "oklch(0.7 0.12 140)",
    "oklch(0.7 0.12 220)",
    "oklch(0.7 0.12 320)",
  ];
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="block" style={{ width: size, height: size }}>
      {items.map((it, i) => {
        const start = (acc / total) * Math.PI * 2;
        acc += it.value;
        const end = (acc / total) * Math.PI * 2;
        const x1 = r + r * Math.sin(start);
        const y1 = r - r * Math.cos(start);
        const x2 = r + r * Math.sin(end);
        const y2 = r - r * Math.cos(end);
        const large = end - start > Math.PI ? 1 : 0;
        const d = `M${r},${r} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
        return <path key={it.label} d={d} fill={palette[i % palette.length]} />;
      })}
    </svg>
  );
}