import Link from "next/link";

export function SectionNav({
  items,
  current,
}: {
  items: { href: string; label: string }[];
  current: string;
}) {
  return (
    <div className="section-nav">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={current === item.href ? "active" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
