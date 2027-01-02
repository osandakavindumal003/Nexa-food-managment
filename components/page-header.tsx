export function PageHeader({
  kicker,
  title,
  actions,
}: {
  kicker: string;
  title: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <p className="orders-kicker">{kicker}</p>
        <h1>{title}</h1>
      </div>
      {actions ? <div className="orders-head-actions">{actions}</div> : null}
    </div>
  );
}
