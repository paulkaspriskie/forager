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
  return (
    <section>
      <h2>Weekly Price Chart</h2>
      <p>{data.length} candles loaded.</p>
    </section>
  );
}