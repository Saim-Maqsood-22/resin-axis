export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20 md:py-28">
      <p className="text-xs tracking-[0.28em] uppercase text-amber-resin">About</p>
      <h1 className="mt-4 font-serif text-4xl leading-tight md:text-6xl">
        Material honesty, cured slowly.
      </h1>

      <div className="mt-12 aspect-[16/9] overflow-hidden rounded-2xl bg-surface">
        <img
          src="/about.jpeg"
          alt="Resin Axis studio workspace"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        <p className="text-base leading-relaxed text-muted">
          Founded as an independent studio, Resin Axis creates functional art pieces
          designed to anchor modern interiors. Every pour is mixed by hand, layered
          over several days, and finished to a calm, lasting surface.
        </p>
        <p className="text-base leading-relaxed text-muted">
          We pair crystal-clear and mineral-tinted epoxy with sustainably sourced
          hardwoods—favoring clean silhouettes, balanced proportions, and pieces
          built to outlast seasonal trends.
        </p>
      </div>
    </div>
  );
}