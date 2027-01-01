export function Metrics({
  items,
}: {
  items: { label: string; value: string; negative?: boolean }[];
}) {
  return (
    <section className="grid-stats">
      {items.map((item) => (
        <article className="card stat-card" key={item.label}>
          <div className="stat-label">{item.label}</div>
          <div className={`stat-value${item.negative ? " neg" : ""}`}>{item.value}</div>
        </article>
      ))}
    </section>
  );
}
