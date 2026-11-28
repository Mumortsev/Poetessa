export default function Bookmark({ active }) {
  return (
    <svg aria-hidden="true" width="18" height="22" viewBox="0 0 18 22" fill={active ? 'currentColor' : 'none'}>
      <path d="M3 2h12v17l-6-4-6 4V2Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
    </svg>
  )
}
