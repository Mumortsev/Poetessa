import { useLayoutEffect, useRef, useState } from 'react'

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#241F1D' : '#E7E1D6'
}

export default function useTheme() {
  const [darkTheme, setDarkTheme] = useState(false)
  const explicit = useRef(false)

  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem('poetessa-theme')
      explicit.current = saved === 'dark' || saved === 'light'
    } catch { /* The theme still works for the current visit. */ }
    setDarkTheme(document.documentElement.dataset.theme === 'dark')
    const preference = matchMedia('(prefers-color-scheme: dark)')
    const followSystem = ({ matches }) => {
      if (explicit.current) return
      applyTheme(matches ? 'dark' : 'light')
      setDarkTheme(matches)
    }
    preference.addEventListener('change', followSystem)
    return () => preference.removeEventListener('change', followSystem)
  }, [])

  function toggleTheme() {
    const dark = document.documentElement.dataset.theme !== 'dark'
    const theme = dark ? 'dark' : 'light'
    explicit.current = true
    applyTheme(theme)
    setDarkTheme(dark)
    try {
      localStorage.setItem('poetessa-theme', theme)
    } catch { /* The theme still works for the current visit. */ }
  }

  return { darkTheme, toggleTheme }
}
