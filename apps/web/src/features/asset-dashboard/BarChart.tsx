import { useEffect, useRef, useState } from "react";

export interface BarDataset {
  label: string;
  color: string;
  values: number[];
}

interface BarChartProps {
  labels: string[];
  datasets: BarDataset[];
  height?: number;
  orientation?: "vertical" | "horizontal";
}

export default function BarChart({
  labels,
  datasets,
  height = 300,
  orientation = "vertical",
}: BarChartProps) {
  const width = 800;

  // Track the rendered SVG width to compensate for text scaling.
  const svgRef = useRef<SVGSVGElement>(null);
  const [svgScale, setSvgScale] = useState(1);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const updateScale = () => {
      const renderedWidth = svg.getBoundingClientRect().width;

      if (renderedWidth > 0) {
        setSvgScale(renderedWidth / width);
      }
    };

    // Set initial scale.
    updateScale();

    // Track changes to the SVG's rendered dimensions.
    const observer = new ResizeObserver(updateScale);

    observer.observe(svg);

    return () => observer.disconnect();
  }, [width]);

  // Compensate for SVG scaling to maintain a 14px rendered font.
  const labelFontSize = 14 / svgScale;

  const padding = {
    top: 20,
    right: 0,
    bottom: orientation === "vertical" ? 40 / svgScale : 40,
    left: orientation === "horizontal" ? 100 : 0,
  };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const allValues = datasets.flatMap((dataset) => dataset.values);

  const maxValue = Math.max(0, ...allValues);
  const minValue = Math.min(0, ...allValues);

  const range = maxValue - minValue || 1;

  const zeroX =
    padding.left + (Math.abs(minValue) / range) * chartWidth;

  const zeroY =
    padding.top + (maxValue / range) * chartHeight;

  const groupWidth =
    (orientation === "vertical" ? chartWidth : chartHeight) /
    labels.length;

  const barWidth = groupWidth / (datasets.length + 1);

  const getBarWidth = (value: number) =>
    (Math.abs(value) / range) *
    (orientation === "vertical" ? chartHeight : chartWidth);

  return (
    <div className={`forager-bar-chart forager-bar-chart--${orientation}`}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Bar chart"
      >
        {/* Zero baseline */}
        {orientation === "vertical" ? (
          <line
            x1={padding.left}
            y1={zeroY}
            x2={width - padding.right}
            y2={zeroY}
            className="forager-bar-chart__baseline"
          />
        ) : (
          <line
            x1={zeroX}
            y1={0}
            x2={zeroX}
            y2={height}
            className="forager-bar-chart__baseline"
          />
        )}

        {/* Left border */}
        <line
          x1={0}
          y1={padding.top}
          x2={0}
          y2={height - padding.bottom}
          className="forager-bar-chart__border"
        />

        {/* Bars */}
        {labels.map((label, labelIndex) => {
          const groupX =
            orientation === "vertical"
              ? padding.left + labelIndex * groupWidth
              : padding.top + labelIndex * groupWidth;

          return (
            <g key={`${label}-${labelIndex}`}>
              {datasets.map((dataset, datasetIndex) => {
                const value = dataset.values[labelIndex] ?? 0;
                const size = getBarWidth(value);

                const offset =
                  (groupWidth - datasets.length * barWidth) / 2 +
                  datasetIndex * barWidth;

                if (orientation === "vertical") {
                  const x = groupX + offset;
                  const y = value >= 0 ? zeroY - size : zeroY;

                  return (
                    <rect
                      key={dataset.label}
                      x={x}
                      y={y}
                      width={barWidth * 0.8}
                      height={size}
                      fill={dataset.color}
                      rx={2}
                    />
                  );
                }

                const y = groupX + offset;
                const x = value >= 0 ? zeroX : zeroX - size;

                return (
                  <rect
                    key={dataset.label}
                    x={x}
                    y={y}
                    width={size}
                    height={barWidth * 0.8}
                    fill={dataset.color}
                    rx={2}
                  />
                );
              })}

              {/* Category labels */}
              {orientation === "vertical" ? (
                <text
                  x={groupX + groupWidth / 2}
                  y={height - 12 / svgScale}
                  textAnchor="middle"
                  className="forager-bar-chart__label"
                  style={{ fontSize: `${labelFontSize}px` }}
                >
                  {label}
                </text>
              ) : (
                <text
                  x={padding.left - 10}
                  y={groupX + groupWidth / 2}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="forager-bar-chart__label"
                  style={{ fontSize: `${labelFontSize}px` }}
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="forager-bar-chart__legend">
        {datasets.map((dataset) => (
          <div
            key={dataset.label}
            className="forager-bar-chart__legend-item"
          >
            <span
              className="forager-bar-chart__legend-color"
              style={{ backgroundColor: dataset.color }}
            />
            <span>{dataset.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
