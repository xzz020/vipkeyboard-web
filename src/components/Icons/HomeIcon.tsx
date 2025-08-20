import * as React from "react"
const SvgComponent = (props: React.JSX.IntrinsicAttributes & React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 32.986 33.5"
    {...props}
  >
    <path
      stroke="#FFF"
      strokeLinecap="round"
      strokeWidth={3}
      d="m1.5 32 .13-15.66c0-1.06.44-2.07 1.19-2.81L13.76 2.76a3.996 3.996 0 0 1 5.62 0L30.29 13.5c.77.76 1.19 1.8 1.19 2.88l-.1 11.65c-.02 2.2-1.8 3.97-4 3.97H9.72M10.2 23.94h11.62"
    />
  </svg>
)
export { SvgComponent as HomeIcon }