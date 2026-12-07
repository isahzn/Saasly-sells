import Link from "next/link";

export default function PreviewIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="max-w-2xl text-balance text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
        Audio Lab screens
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
        Sample data only. These routes are not linked from the app and are
        excluded from search.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/preview/live"
          className="surface p-6 transition-colors hover:border-white/30"
        >
          <h2 className="text-lg font-medium">Live</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Transcript, consent, signal, notes.
          </p>
        </Link>
        <Link
          href="/preview/report"
          className="surface p-6 transition-colors hover:border-white/30"
        >
          <h2 className="text-lg font-medium">Report</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Verdict, evidence, transcript, export.
          </p>
        </Link>
      </div>
      <Link
        href="/"
        className="mt-10 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-text"
      >
        ← Back to the app
      </Link>
    </div>
  );
}
