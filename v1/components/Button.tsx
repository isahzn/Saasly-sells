import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 text-[11px] font-medium tracking-[0.01em] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-35";

const VARIANTS: Record<Variant, string> = {
  primary:
    "border-text bg-text text-black hover:bg-white/90 hover:border-white/90 disabled:border-line disabled:bg-[#141414] disabled:text-faint",
  secondary:
    "border-line bg-white/[0.02] text-text hover:border-white/35 hover:bg-white/[0.05]",
  ghost:
    "border-transparent bg-transparent px-2 text-muted hover:bg-white/[0.05] hover:text-text",
};

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`${BASE} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
