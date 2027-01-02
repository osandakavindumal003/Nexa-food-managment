type IconProps = { className?: string };

function Svg({ children, className }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function DashboardIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6.5 10.5V20h11V10.5" />
    </Svg>
  );
}

export function OrdersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="20" r="1.2" />
      <circle cx="18" cy="20" r="1.2" />
      <path d="M3 4h2l2.2 11h11.3L21 8H7" />
    </Svg>
  );
}

export function ProductionIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 20V10l5 3V10l5 3V8l8 4v8H3z" />
    </Svg>
  );
}

export function RawMaterialsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 21c4-4 6-7.2 6-10a6 6 0 1 0-12 0c0 2.8 2 6 6 10z" />
      <path d="M12 11.5c1.4-1.6 1.4-3.4 0-5-1.4 1.6-1.4 3.4 0 5z" />
    </Svg>
  );
}

export function BuyMaterialsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 8.5 12 4l9 4.5-9 4.5L3 8.5z" />
      <path d="M3 8.5V16l9 4.5 9-4.5V8.5" />
      <path d="M12 13v7.5" />
    </Svg>
  );
}

export function FinishedGoodsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7z" />
      <path d="M12 12.5 20 8.5" />
      <path d="M12 12.5 4 8.5" />
      <path d="M12 12.5V20" />
    </Svg>
  );
}

export function DispatchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 7h11v10H3z" />
      <path d="M14 10h4l3 3v4h-7" />
      <circle cx="7" cy="18.5" r="1.4" />
      <circle cx="17.5" cy="18.5" r="1.4" />
    </Svg>
  );
}

export function ReportsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 19V10" />
      <path d="M10 19V6" />
      <path d="M15 19v-7" />
      <path d="M20 19V8" />
    </Svg>
  );
}

export function HistoryIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 12a8 8 0 1 0 2.2-5.5" />
      <path d="M4 5v4h4" />
      <path d="M12 8v5l3 2" />
    </Svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.8 6.5l1.6 1.6M17.6 15.9l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.5l1.6-1.6M17.6 8.1l1.6-1.6" />
    </Svg>
  );
}

export function BrandMark() {
  return (
    <svg className="brand-logo" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#1b4f86" />
      <path d="M0 27c7-9 15-8 24-2 8-7 16-9 24-3v26H0z" fill="#3aa35a" />
      <path d="M0 33c9-6 17-4 24 1 8-6 16-7 24-2v16H0z" fill="#2b7a43" />
      <path d="M8 18c3-5 8-7 12-4" stroke="#d7eefc" strokeWidth="2" fill="none" />
    </svg>
  );
}
