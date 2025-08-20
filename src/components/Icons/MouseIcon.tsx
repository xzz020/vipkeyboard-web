import * as React from "react"
const SvgComponent = (props: React.JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" {...props}>
    <path
      stroke="#FFF"
      strokeLinecap="round"
      strokeWidth={3}
      d="M14 9.09v5.69"
    />
    <rect
      width={25}
      height={38.482}
      x={1.5}
      y={1.5}
      stroke="#FFF"
      strokeWidth={3}
      rx={12.5}
    />
    <path
      stroke="#FFF"
      strokeWidth={3}
      d="M1.16 19.33c4.59 3.43 16.15 8.23 25.67 0"
    />
  </svg>
)
export { SvgComponent as MouseIcon }