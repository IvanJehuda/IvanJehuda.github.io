export function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-10 md:mb-14">
      <div
        aria-hidden="true"
        className="mb-3 h-1 w-10 rounded-full bg-gradient-to-r from-accent to-accent-strong"
      />
      <h2 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-3 max-w-[60ch] text-base text-ink-muted">{subtitle}</p>
      ) : null}
    </div>
  );
}
