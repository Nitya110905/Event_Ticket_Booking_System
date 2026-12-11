import Perforation from './Perforation'

export default function AuthShell({ title, subtitle, stock = 'bg-stock-yellow', children }) {
  return (
    <div className="grid items-center gap-12 py-4 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16 lg:py-10">
      <section className="max-w-xl">
        <h1 className="font-display text-[52px] font-black uppercase leading-[0.9] sm:text-[72px]">
          Concerts, talks, matches and plays
        </h1>
        <p className="mt-6 max-w-md text-lg text-ink-soft">
          See what's coming up, pick how many seats you need, and keep every booking in one place.
        </p>
      </section>

      <section className={`flex rounded-xl ${stock}`}>
        <div className="min-w-0 flex-1 p-6 sm:p-8">
          <h2 className="font-display text-[34px] font-extrabold uppercase leading-none">{title}</h2>
          <p className="mt-2 text-[15px] text-ink-soft">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <Perforation />
        <div className="hidden w-16 shrink-0 items-center justify-center sm:flex" aria-hidden="true">
          <span className="font-display rotate-90 whitespace-nowrap text-2xl font-black uppercase tracking-wide">Admit one</span>
        </div>
      </section>
    </div>
  )
}
