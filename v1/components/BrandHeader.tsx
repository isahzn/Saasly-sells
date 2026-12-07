import Image from "next/image";

export function BrandHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-black/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <Image
            src="/logo.png"
            alt=""
            width={24}
            height={24}
            className="rounded-[5px]"
            priority
          />
          <span className="truncate text-[13px] font-medium tracking-[-0.01em]">
            Saasly Sells
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.04em] text-faint sm:inline">
            Audio lab
          </span>
        </div>
        <span className="font-mono text-[10px] tracking-[0.04em] text-faint">
          Local · v0.1
        </span>
      </div>
    </header>
  );
}
