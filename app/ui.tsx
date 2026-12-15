import Link from "next/link";
import { MAX_BOX } from "@/lib/leitner";

// Shared styles so every screen uses the same buttons and fields.
export const buttonPrimary =
  "inline-flex items-center justify-center rounded-md bg-pen px-5 py-2.5 font-bold text-white hover:bg-pen-dark disabled:opacity-50";
export const buttonQuiet =
  "inline-flex items-center justify-center rounded-md border-2 border-ink px-5 py-2 font-bold text-ink hover:bg-white disabled:opacity-50";
export const field =
  "w-full rounded-md border border-pencil/40 bg-white px-3 py-2.5 text-base text-ink placeholder:text-pencil/70 aria-[invalid=true]:border-error";
export const errorText = "min-h-5 text-sm text-error";

// Five squares: how far a card has climbed through the Leitner boxes.
export function BoxStrip({ box }: { box: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Box ${box} of ${MAX_BOX}`} role="img">
      {Array.from({ length: MAX_BOX }, (_, i) => (
        <span
          key={i}
          className={`h-2.5 w-2.5 rounded-[2px] ${i < box ? "bg-pen" : "border border-pencil/50"}`}
        />
      ))}
    </span>
  );
}

// A row of five columns: how many cards are in each Leitner box.
export function BoxCounts({ counts }: { counts: number[] }) {
  return (
    <dl className="grid max-w-sm grid-cols-5 border-y border-line text-center">
      {counts.map((n, i) => (
        <div key={i} className="flex flex-col py-2">
          <dt className="text-xs text-pencil">Box {i + 1}</dt>
          <dd className={`font-serif text-xl ${n === 0 ? "text-pencil/60" : ""}`}>{n}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-sm text-pencil underline underline-offset-4 hover:text-ink">
      ← {children}
    </Link>
  );
}
