interface Slice {
  label: string;
  value: number;
  color: string;
}

interface Props {
  data: Slice[];
  size?: number;
  thickness?: number;
}

export default function DonutChart({ data, size = 160, thickness = 22 }: Props) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const radius = size / 2;
  const inner = radius - thickness;
  const circumference = 2 * Math.PI * (radius - thickness / 2);
  let offset = 0;

  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={radius}
          cy={radius}
          r={radius - thickness / 2}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={thickness}
        />
        {total > 0 &&
          data.map((d, i) => {
            const length = (d.value / total) * circumference;
            const seg = (
              <circle
                key={i}
                cx={radius}
                cy={radius}
                r={radius - thickness / 2}
                fill="none"
                stroke={d.color}
                strokeWidth={thickness}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${radius} ${radius})`}
              />
            );
            offset += length;
            return seg;
          })}
        <text
          x={radius}
          y={radius - 4}
          textAnchor="middle"
          className="fill-slate-700 font-semibold"
          style={{ fontSize: 22 }}
        >
          {total}
        </text>
        <text
          x={radius}
          y={radius + 16}
          textAnchor="middle"
          className="fill-slate-400"
          style={{ fontSize: 11 }}
        >
          tasks
        </text>
      </svg>
      <div className="space-y-1 text-sm">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-sm"
              style={{ background: d.color }}
            />
            <span className="text-slate-600 w-14">{d.label}</span>
            <span className="font-medium text-slate-800 tabular-nums">
              {d.value}
            </span>
          </div>
        ))}
        {inner > 0 ? null : null}
      </div>
    </div>
  );
}
