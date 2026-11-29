import { useLayoutEffect, useRef, useState } from 'react'

function applyTheme(mode) {
  const dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]').content = dark ? '#241F1D' : '#E7E1D6'
}

export default function useTheme() {
  const [themeMode, setThemeMode] = useState('system')
  const selected = useRef('system')

  useLayoutEffect(() => {
    let saved
    try { saved = localStorage.getItem('poetessa-theme') } catch {}
    const mode = saved === 'dark' || saved === 'light' ? saved : 'system'
    selected.current = mode
    setThemeMode(mode)
    applyTheme(mode)
    const preference = matchMedia('(prefers-color-scheme: dark)')
    const follow = () => { if (selected.current === 'system') applyTheme('system') }
    preference.addEventListener('change', follow)
    return () => preference.removeEventListener('change', follow)
  }, [])

  function changeTheme(mode) {
    selected.current = mode
    setThemeMode(mode)
    applyTheme(mode)
    try { localStorage.setItem('poetessa-theme', mode) } catch {}
  }
  return { themeMode, changeTheme }
}
