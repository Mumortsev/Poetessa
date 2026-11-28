export const BASE = import.meta.env.BASE_URL
export const HOME = '/'
export const LIBRARY = '/library/'
export const ABOUT = '/about/'
export const POEM_PATH = '/poem/'
export const PROFILE = 'https://stihi.ru/avtor/anzhela25'

export const poemPath = (id) => `${POEM_PATH}${id}/`
export const href = (path) => `${BASE}${path.slice(1)}`

export function currentPath() {
  const { pathname, hash } = window.location
  const path = hash.startsWith('#/') ? hash.slice(1)
    : pathname.startsWith(BASE) ? `/${pathname.slice(BASE.length)}` : pathname
  return path.replace(/\/?$/, '/')
}

export function getPoemId(path) {
  return path.startsWith(POEM_PATH) ? path.slice(POEM_PATH.length, -1) : null
}
