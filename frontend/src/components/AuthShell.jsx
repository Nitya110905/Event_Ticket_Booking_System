import Logo from './Logo'

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[calc(100vh-10rem)] items-center gap-10 lg:grid-cols-2">
      <section className="hidden lg:block">
        <Logo />
        <h1 className="mt-8 text-5xl font-extrabold leading-tight">
          Live moments,
          <br />
          <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
            one tap away.
          </span>
        </h1>
        <p className="mt-4 max-w-md text-slate-400">
          Concerts, conferences, sports and theatre. Find what is happening next and grab your seats before they are gone.
        </p>
        <div className="mt-10 flex gap-3">
          {['🎸 Concerts', '🎤 Conferences', '🏟️ Sports', '🎭 Theatre'].map((tag) => (
            <span key={tag} className="rounded-full border border-ink-600 bg-ink-800/60 px-3 py-1.5 text-xs text-slate-300">
              {tag}
            </span>
          ))}
        </div>
      </section>

      <section className="card mx-auto w-full max-w-md p-8 shadow-2xl shadow-violet-950/50">
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </section>
    </div>
  )
}
