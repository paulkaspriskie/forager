import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  createChart,
  type CandlestickData,
  type Time,
} from "lightweight-charts";

interface HistoricalPrice {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface AssetChartProps {
  data: HistoricalPrice[];
}

export default function AssetChart({ data }: AssetChartProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = chartContainerRef.current;

    if (!container || data.length === 0) return;

    // Filter out records containing invalid or null values.
    const candleData: CandlestickData<Time>[] = data
      .filter((item) => {
        return (
          item.date &&
          /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
          [item.open, item.high, item.low, item.close].every(
            (value) =>
              value !== null &&
              value !== undefined &&
              Number.isFinite(Number(value)),
          )
        );
      })
      .map((item) => ({
        time: item.date as Time,
        open: Number(item.open),
        high: Number(item.high),
        low: Number(item.low),
        close: Number(item.close),
      }))
      .sort((a, b) => String(a.time).localeCompare(String(b.time)));

    if (candleData.length === 0) {
      console.warn("No valid historical candles available.", data);
      return;
    }

    const chart = createChart(container, {
      width: container.clientWidth,
      height: 400,
      autoSize: true,
      layout: {
        background: { color: "transparent" },
        textColor: "#c5c5c5",
        attributionLogo: false
      },
      grid: {
        vertLines: { color: "#2b2b2b" },
        horzLines: { color: "#2b2b2b" },
      },
      rightPriceScale: {
        borderColor: "#444",
      },
      timeScale: {
        borderColor: "#444",
        timeVisible: false,
      },
    });

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: "#26a69a",
      downColor: "#ef5350",
      borderVisible: false,
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
    });

    candles.setData(candleData);
    
    const visibleCandles = 52;

    chart.timeScale().setVisibleLogicalRange({
      from: Math.max(0, candleData.length - visibleCandles),
      to: candleData.length + 2,
    });

    const resizeObserver = new ResizeObserver(() => {
      chart.applyOptions({
        width: container.clientWidth,
      });
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [data]);

  return (
    <section className="asset-chart">
      <div
        ref={chartContainerRef}
        className="asset-chart__container"
      />
    </section>
  );
}