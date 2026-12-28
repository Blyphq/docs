import Link from "next/link";
import { ArrowRight } from "lucide-react";

const picks = [
  ["javascript-typescript-logging-libraries", "Choose a JavaScript and TypeScript logging library", "Compare seven libraries"],
  ["open-source-logging-tools", "Open-source logging tools", "From loggers to storage"],
  ["pino-vs-winston-vs-blyp", "Pino vs Winston vs Blyp", "Test a declined payment"],
];

export function LoggingGuides() {
  return (
    <section className="mx-auto max-w-[90rem] px-5 py-16 sm:px-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-4xl font-semibold tracking-tight">Learn about logging</h2>
        <Link href="/docs/guides" className="underline underline-offset-4">All guides</Link>
      </div>
      {picks.map(([slug, title, detail]) => (
        <Link key={slug} href={`/docs/guides/${slug}`}
          className="group grid grid-cols-[1fr_auto] items-center gap-2 border-t border-border py-6 last:border-b md:grid-cols-[1fr_auto_auto] md:gap-6">
          <span className="font-heading text-xl font-medium tracking-tight group-hover:text-primary">{title}</span>
          <span className="col-start-1 font-mono text-xs text-muted-foreground md:col-auto">{detail}</span>
          <ArrowRight aria-hidden className="col-start-2 row-start-1 size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none md:col-auto md:row-auto" />
        </Link>
      ))}
    </section>
  );
}
