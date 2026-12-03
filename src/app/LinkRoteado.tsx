import type { ComponentProps } from 'react'
import { Link } from 'react-router'

const FORA_DO_APP = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/v1\/|\/health)/i

export function LinkRoteado({ href, ...resto }: ComponentProps<'a'>) {
  if (!href || FORA_DO_APP.test(href) || resto.target === '_blank') return <a href={href} {...resto} />
  return <Link to={href} {...resto} />
}
