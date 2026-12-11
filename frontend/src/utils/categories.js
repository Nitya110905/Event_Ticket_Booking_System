export const CATEGORIES = [
  { value: 'concert', label: 'Concert', emoji: '🎸', gradient: 'from-fuchsia-600 via-pink-500 to-orange-400' },
  { value: 'conference', label: 'Conference', emoji: '🎤', gradient: 'from-sky-600 via-cyan-500 to-emerald-400' },
  { value: 'sports', label: 'Sports', emoji: '🏟️', gradient: 'from-emerald-600 via-lime-500 to-yellow-400' },
  { value: 'theatre', label: 'Theatre', emoji: '🎭', gradient: 'from-violet-700 via-purple-500 to-rose-400' },
]

const fallback = { value: 'other', label: 'Event', emoji: '✨', gradient: 'from-slate-600 via-slate-500 to-slate-400' }

export function getCategory(value) {
  return CATEGORIES.find((category) => category.value === value?.toLowerCase()) ?? { ...fallback, label: value || fallback.label }
}
