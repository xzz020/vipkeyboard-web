import { SVGProps } from "react"
const SvgComponent = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" height={32} width={32} {...props}>
    <path
      fill="#000000"
      d="M790.912 834.859A425.003 425.003 0 0 1 512 938.667C276.352 938.667 85.333 747.648 85.333 512S276.352 85.333 512 85.333 938.667 276.352 938.667 512c0 91.136-28.587 175.616-77.227 244.907L725.333 512h128a341.333 341.333 0 1 0-104.96 246.272l42.539 76.587z"
    />
  </svg>
)
export { SvgComponent as ReloadIcon }