import Perforation from './Perforation'

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid items-center lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16">
      <section className="hidden max-w-xl lg:block">
        <h1 className="font-display text-[72px] font-black uppercase leading-[0.9] [text-wrap:balance]">
          Concerts, talks, matches and plays
        </h1>
        <p className="mt-6 max-w-md text-lg text-ink-soft">
          See what's coming up, pick how many seats you need, and keep every booking in one place.
        </p>
      </section>

      <section className="mx-auto flex w-full max-w-lg flex-col rounded-xl bg-stock-yellow sm:flex-row lg:max-w-none">
        <div className="min-w-0 flex-1 p-6 sm:p-7">
          <h2 className="font-display text-[34px] font-extrabold uppercase leading-none">{title}</h2>
          <p className="mt-2 text-[15px] text-ink-soft">{subtitle}</p>
          <div className="mt-5">{children}</div>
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
          <div className="font-display py-2.5 text-center text-lg font-black uppercase tracking-wide">Admit one</div>
        </div>
      </section>
    </div>
  )
}
