import type { SVGProps } from 'react'

// The stroke style all the chat's icons share, the skills' included.
export type IconProps = SVGProps<SVGSVGElement>
export const base = (size: number): IconProps => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})
