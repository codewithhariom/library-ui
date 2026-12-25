import "./DashboardCharts.css";

const number = new Intl.NumberFormat();
const stockColors = ["var(--accent)", "#567782", "#c18b3e", "#b25864"];

function StockChart({ stock }) {
  const data = [
    { label: "Available", value: stock.available },
    { label: "On loan", value: Math.max(0, stock.quantity - stock.available - stock.damaged - stock.lost) },
    { label: "Damaged", value: stock.damaged },
    { label: "Lost", value: stock.lost },
  ];
  const maximum = Math.max(1, stock.quantity, ...data.map(({ value }) => value));
  return (
    <section className="ui-panel dashboard-chart">
      <div className="dashboard-chart-heading">
        <h2>Stock overview</h2>
        <span>{number.format(stock.quantity)} copies</span>
      </div>
      <ul className="stock-chart">
        {data.map(({ label, value }, index) => (
          <li key={label}>
            <div className="stock-chart-label"><span>{label}</span><strong>{number.format(value)}</strong></div>
            <div className="stock-chart-track" aria-hidden="true">
              <span style={{ width: `${(value / maximum) * 100}%`, background: stockColors[index] }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LoanChart({ issued, returned }) {
  const total = issued + returned;
  const share = total ? `${(returned / total) * 100}%` : "0%";
  return (
    <section className="ui-panel dashboard-chart">
      <div className="dashboard-chart-heading"><h2>Loan activity</h2></div>
      <div className="loan-chart">
        <div className={`loan-chart-ring${total ? "" : " is-empty"}`} style={{ "--returned-share": share }} aria-hidden="true">
          <div><strong>{number.format(total)}</strong><span>Loans</span></div>
        </div>
        <dl className="loan-chart-legend">
          <div><dt><span />Active loans</dt><dd>{number.format(issued)}</dd></div>
          <div><dt><span />Returned</dt><dd>{number.format(returned)}</dd></div>
        </dl>
      </div>
    </section>
  );
}

export default function DashboardCharts({ totals }) {
  if (!totals?.stock) return null;
  return (
    <div className="dashboard-charts">
      <StockChart stock={totals.stock} />
      <LoanChart issued={totals.issued} returned={totals.returned} />
    </div>
  );
}
