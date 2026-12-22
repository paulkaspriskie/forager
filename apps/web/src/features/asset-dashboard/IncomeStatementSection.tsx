import { useState } from "react";
import {
  BarGraph,
  Loader,
  Segment,
  SegmentedControl,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@moxie-design/react";
import type { IncomeStatement } from "../../hooks/useAssetDetails.js";
import useAnnualIncomeStatement from "../../hooks/useAnnualIncomeStatement.js";
import { formatAbbreviateYear, formatCompactNumber } from "../../utils/index.js";

type Period = "quarterly" | "annual";

// Rows of the income statement table, one per metric.
const INCOME_STATEMENT_METRICS: {
  label: string;
  value: (statement: IncomeStatement) => number | null;
}[] = [
  { label: "Revenue", value: (statement) => statement.revenue },
  { label: "Net Income", value: (statement) => statement.netIncome },
  { label: "Gross Profit", value: (statement) => statement.grossProfit },
  {
    label: "Operating Expenses",
    value: (statement) => statement.operatingExpenses,
  },
  { label: "EBITDA", value: (statement) => statement.ebitda },
  { label: "EPS", value: (statement) => statement.eps },
];

// Column heading for a period, such as "Q4 ’26" or "FY ’26". Falls back to
// the statement date when the period or fiscal year is missing.
function formatPeriod(statement: IncomeStatement): string {
  if (!statement.period || !statement.fiscalYear) return statement.date;

  return `${statement.period} ${formatAbbreviateYear(statement.fiscalYear)}`;
}

interface IncomeStatementSectionProps {
  symbol: string;
  /** Quarterly statements, newest first, loaded with the rest of the page. */
  quarterly: IncomeStatement[];
}

/**
 * Income statement table and bar graph with a quarterly/annual toggle.
 *
 * Quarterly data comes in with the page. Annual data is fetched the first
 * time the user selects "Annual", then kept, so switching back and forth
 * costs one request at most. Render with `key={symbol}` so a new symbol
 * resets to quarterly.
 */
export default function IncomeStatementSection({
  symbol,
  quarterly,
}: IncomeStatementSectionProps) {
  const [period, setPeriod] = useState<Period>("quarterly");
  const annual = useAnnualIncomeStatement(symbol);

  function handlePeriodChange(value: string) {
    const next = value as Period;
    setPeriod(next);

    if (next === "annual") annual.load();
  }

  const statements = period === "quarterly" ? quarterly : annual.statements;

  // The API returns statements newest-first; show them oldest → newest.
  const chronological = statements ? [...statements].reverse() : [];

  return (
    <section>
      <h3>Income Statement</h3>
      <SegmentedControl
        label="Income statement period"
        value={period}
        onChange={handlePeriodChange}
      >
        <Segment value="quarterly">Quarterly</Segment>
        <Segment value="annual">Annual</Segment>
      </SegmentedControl>

      {period === "annual" && annual.loading ? (
        <Loader size={40} centered={true} />
      ) : period === "annual" && annual.error ? (
        <p>Error: {annual.error}</p>
      ) : chronological.length === 0 ? (
        <p>No income statement data available.</p>
      ) : (
        <>
          <Table stickyFirstColumn>
            <TableHead>
              <TableRow>
                <TableHeader>Metric</TableHeader>
                {chronological.map((statement) => (
                  <TableHeader key={statement.date} align="end">
                    {formatPeriod(statement)}
                  </TableHeader>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {INCOME_STATEMENT_METRICS.map((metric) => (
                <TableRow key={metric.label}>
                  <TableHeader>{metric.label}</TableHeader>
                  {chronological.map((statement) => (
                    <TableCell key={statement.date} align="end">
                      {formatCompactNumber(metric.value(statement))}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <BarGraph
            labels={chronological.map((s) =>
              // Annual bars read better as a plain year ("2021") than "FY ’21".
              period === "annual"
                ? (s.fiscalYear ?? s.date.slice(0, 4))
                : formatPeriod(s),
            )}
            datasets={[
              {
                label: "Revenue",
                color: "#2196F3",
                values: chronological.map((s) => s.revenue ?? 0),
              },
              {
                label: "Net Income",
                color: "#4CAF50",
                values: chronological.map((s) => s.netIncome ?? 0),
              },
              {
                label: "Gross Profit",
                color: "#FF9800",
                values: chronological.map((s) => s.grossProfit ?? 0),
              },
            ]}
          />
        </>
      )}
    </section>
  );
}
