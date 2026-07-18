export const formatScore = (value) => `${Math.round(value)}%`

export const formatCurrency = (value) => `$${value.toLocaleString()}k`

export const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
