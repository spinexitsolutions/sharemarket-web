import Link from "next/link";
import { Icon } from "./Icon";
import { Magnetic } from "./Magnetic";

export function PillButton({
  href,
  children,
  variant = "primary",
  icon = "arrow",
  type,
  onClick,
  disabled,
}: {
  href?: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  icon?: string;
  type?: "submit" | "button";
  onClick?: () => void;
  disabled?: boolean;
}) {
  const base =
    "group relative inline-flex items-center gap-3 rounded-full py-2 pl-6 pr-2 text-sm font-medium transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] disabled:opacity-60";
  const styles =
    variant === "primary"
      ? "bg-bone text-ink hover:bg-white shadow-[0_10px_40px_-10px_rgba(62,230,160,0.45)]"
      : "bg-white/[0.04] text-bone hairline hover:bg-white/[0.08]";
  const iconWrap =
    variant === "primary" ? "bg-ink text-bone" : "bg-white/10 text-bone";

  const inner = (
    <>
      <span>{children}</span>
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-[1px] group-hover:translate-x-0.5 group-hover:scale-105 ${iconWrap}`}
      >
        <Icon name={icon} className="h-4 w-4" strokeWidth={1.5} />
      </span>
    </>
  );

  return (
    <Magnetic strength={0.2}>
      {href ? (
        <Link href={href} className={`${base} ${styles}`}>
          {inner}
        </Link>
      ) : (
        <button type={type ?? "button"} onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
          {inner}
        </button>
      )}
    </Magnetic>
  );
}
