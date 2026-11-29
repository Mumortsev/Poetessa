import { useEffect, useState } from 'react'
import { defaultFilters, PAGE_SIZE } from './catalogue'

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isPosition = (value) => Number.isFinite(value) && value >= 0
const isPoemId = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}-\d+$/.test(value)

export function read(storage, key, fallback) {
  try { return JSON.parse(window[storage].getItem(key)) ?? fallback } catch { return fallback }
}

export function store(storage, key, value) {
  try { window[storage].setItem(key, JSON.stringify(value)) } catch { /* Browser storage can be unavailable. */ }
}

export function poemIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter(isPoemId))] : []
}

export function readingSettings(value) {
  const size = isRecord(value) && Number.isFinite(value.size) ? Math.max(18, Math.min(40, Math.round(value.size))) : 24
  return { size, still: isRecord(value) && value.still === true }
}

export function libraryContext(value) {
  const context = isRecord(value) ? value : {}
  const filters = { ...defaultFilters }
  const saved = isRecord(context.filters) ? context.filters : {}
  for (const key of ['query', 'category', 'year']) {
    if (typeof saved[key] === 'string') filters[key] = saved[key]
  }
  if (['newest', 'oldest', 'title-asc', 'title-desc'].includes(saved.order)) filters.order = saved.order
  filters.savedOnly = saved.savedOnly === true

  return {
    filters,
    limit: Number.isSafeInteger(context.limit) ? Math.max(PAGE_SIZE, context.limit) : PAGE_SIZE,
    scroll: isPosition(context.scroll) ? context.scroll : 0,
    homeScroll: isPosition(context.homeScroll) ? context.homeScroll : 0,
    anchor: isPoemId(context.anchor) ? context.anchor : null,
    selection: poemIds(context.selection),
    readingPositions: isRecord(context.readingPositions)
      ? Object.fromEntries(Object.entries(context.readingPositions).filter(([path, y]) => path.startsWith('/poem/') && isPosition(y)))
      : {},
  }
}

export function useStoredValue(key, normalize) {
  const [value, setValue] = useState(() => normalize(read('localStorage', key, null)))
  useEffect(() => store('localStorage', key, value), [key, value])
  return [value, setValue]
}
