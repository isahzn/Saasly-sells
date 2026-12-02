"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const surfaces = [
  { href: "/", label: "Call" },
  { href: "/lab", label: "Audio test" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex h-14 shrink-0 items-center justify-between gap-6 border-b border-line px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <Image
              src="/logo.png"
              alt=""
              width={24}
              height={24}
              priority
              className="logo-tile h-6 w-6 rounded-[5px]"
            />
            <span className="text-[15px] font-medium tracking-[-0.01em]">Sally Sells</span>
          </Link>

          <nav aria-label="Surfaces" className="flex items-center gap-5 text-[13px]">
            {surfaces.map((surface) => {
              const active =
                surface.href === "/" ? pathname === "/" : pathname.startsWith(surface.href);

              return (
                <Link
                  key={surface.href}
                  href={surface.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-sm pb-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    active
                      ? "border-b border-ink text-ink"
                      : "border-b border-transparent text-muted transition-colors hover:text-ink"
                  }`}
                >
                  {surface.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted sm:flex">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full border border-muted"
            />
            No call
          </span>
          <ThemeToggle />
        </div>
      </header>

      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}
