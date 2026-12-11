import Perforation from './Perforation'

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid items-center gap-10 py-2 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16 lg:py-10">
      <section className="max-w-xl">
        <h1 className="font-display text-[48px] font-black uppercase leading-[0.9] [text-wrap:balance] sm:text-[72px]">
          Concerts, talks, matches and plays
        </h1>
        <p className="mt-5 max-w-md text-lg text-ink-soft sm:mt-6">
          See what's coming up, pick how many seats you need, and keep every booking in one place.
        </p>
      </section>

      <section className="flex flex-col rounded-xl bg-stock-yellow sm:flex-row">
        <div className="min-w-0 flex-1 p-6 sm:p-8">
          <h2 className="font-display text-[34px] font-extrabold uppercase leading-none">{title}</h2>
          <p className="mt-2 text-[15px] text-ink-soft">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>

        <div className="hidden sm:flex">
          <Perforation />
          <div className="flex w-16 shrink-0 items-center justify-center" aria-hidden="true">
            <span className="font-display rotate-90 whitespace-nowrap text-2xl font-black uppercase tracking-wide">Admit one</span>
          </div>
        </div>

        <div className="sm:hidden" aria-hidden="true">
          <div className="relative h-0">
            <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-paper" />
            <span className="absolute inset-x-3 -top-px h-0.5 bg-[linear-gradient(to_right,var(--color-ink)_50%,transparent_50%)] bg-[length:8px_2px] opacity-35" />
            <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-paper" />
          </div>
          <div className="font-display py-3 text-center text-xl font-black uppercase tracking-wide">Admit one</div>
        </div>
      </section>
    </div>
  )
}
