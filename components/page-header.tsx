export function PageHeader({
  kicker,
  title,
  lede,
  actions,
}: {
  kicker: string;
  title: string;
  lede?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="page-header page-head">
      <div className="page-header-copy">
        <p className="page-kicker">{kicker}</p>
        <h1 className="page-title">{title}</h1>
        {lede ? <p className="page-lede">{lede}</p> : null}
      </div>
      {actions ? <div className="page-header-actions orders-head-actions">{actions}</div> : null}
    </div>
  );
}
