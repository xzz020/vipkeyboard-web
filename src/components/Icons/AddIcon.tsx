import * as React from "react"
const SvgComponent = (props: React.JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1024 1024"
    height="48"
    width="48"
    {...props}
  >
    <path
      fill="#dbdbdb"
      d="M469.333 469.333v-256h85.334v256h256v85.334h-256v256h-85.334v-256h-256v-85.334z"
    />
  </svg>
)
export { SvgComponent as AddIcon }