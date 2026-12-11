export default function Perforation({ notch = 'bg-paper' }) {
  return (
    <div className="relative w-0 shrink-0" aria-hidden="true">
      <span className={`absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full ${notch}`} />
      <span className="perforation absolute inset-y-3 -left-px w-0.5" />
      <span className={`absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full ${notch}`} />
    </div>
  )
}
