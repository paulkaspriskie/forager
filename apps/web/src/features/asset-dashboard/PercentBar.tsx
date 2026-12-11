
interface PercentBarSegment {
  label: string;
  value: number;
  color: string;
}

interface PercentBarProps {
  segments: PercentBarSegment[];
  height?: number;
  showLabels?: boolean;
}

export default function PercentBar({
  segments,
  height = 10,
  showLabels = false,
}: PercentBarProps) {
  const total = segments.reduce(
    (sum, segment) => sum + segment.value,
    0
  );

  if (total <= 0) {
    return null;
  }

  return (
    <div className="percent-bar">
      <div
        className="percent-bar__track"
        style={{ height }}
      >
        {segments.map((segment, index) => {
          const percentage = (segment.value / total) * 100;

          if (percentage <= 0) return null;

          return (
            <div
              key={`${segment.label}-${index}`}
              className="percent-bar__segment"
              style={{
                width: `${percentage}%`,
                backgroundColor: segment.color,
              }}
              title={`${segment.label}: ${percentage.toFixed(1)}%`}
            />
          );
        })}
      </div>

      {showLabels && (
        <div className="percent-bar__legend">
          {segments.map((segment, index) => {
            const percentage = (segment.value / total) * 100;

            return (
              <div
                key={`${segment.label}-${index}`}
                className="percent-bar__legend-item"
              >
                <span
                  className="percent-bar__legend-color"
                  style={{ backgroundColor: segment.color }}
                />

                <span>{segment.label}</span>

                {/* <span>{percentage.toFixed(1)}%</span> */}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
