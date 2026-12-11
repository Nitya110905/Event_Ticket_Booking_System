export const CATEGORIES = [
  { value: 'concert', label: 'Concert', stock: 'bg-stock-pink' },
  { value: 'conference', label: 'Conference', stock: 'bg-stock-blue' },
  { value: 'sports', label: 'Sports', stock: 'bg-stock-green' },
  { value: 'theatre', label: 'Theatre', stock: 'bg-stock-yellow' },
]

const fallback = { value: 'other', label: 'Event', stock: 'bg-stock-grey' }

export function getCategory(value) {
  return CATEGORIES.find((category) => category.value === value?.toLowerCase()) ?? { ...fallback, label: value || fallback.label }
}
