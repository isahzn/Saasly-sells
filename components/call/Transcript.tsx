"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import type { TranscriptRow } from "@/lib/fixtures";

export default function Transcript({ rows }: { rows: TranscriptRow[] }) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, []);

  return (
    <ol
      ref={listRef}
      aria-label="Transcript"
      className="min-h-0 flex-1 overflow-y-auto px-8 pb-8 pt-1"
    >
      {rows.map((row, index) => {
        const you = row.speaker === "you";

        return (
          <li
            key={row.id}
            style={{ "--delay": `${Math.min(index, 9) * 30}ms` } as CSSProperties}
            className={`transcript-row flex flex-col gap-1.5 py-2.5 ${
              you ? "items-end" : "items-start"
            }`}
          >
            <div className="flex items-center gap-2 px-1.5 font-mono text-[10.5px] uppercase leading-none tracking-[0.12em]">
              {row.live ? (
                <span aria-hidden="true" className="h-[5px] w-[5px] rounded-[1px] bg-accent" />
              ) : null}
              <span className={you ? "text-ink" : "text-muted"}>
                {you ? "You" : "Them"}
              </span>
              <span className="tabular-nums text-muted/70">{row.time}</span>
            </div>

            <p
              className={`bubble max-w-[min(78%,58ch)] px-4 py-3 text-[18px] leading-[1.45] tracking-[-0.005em] ${
                you ? "bubble-you" : "bubble-them"
              } ${row.live ? "bubble-live" : ""}`}
            >
              {row.text}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
