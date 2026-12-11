export const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  date_from: '',
  date_to: '',
  min_price: '',
  max_price: '',
}

export function hasActiveFilters(filters) {
  return Object.values(filters).some((value) => value !== '')
}
