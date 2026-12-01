import { useId } from 'react'

/**
 * The section's glowing gold light curve (Figma "Vector 9" / "Vector 10"):
 * a tapered stroke shape with the design's gradient, double gold glow and
 * slight blur. It is drawn progressively by a mask stroked along its centre
 * line — animate the mask path's `stroke-dashoffset` from 1 (hidden) to 0
 * (fully drawn); the path is marked `data-curve-draw`.
 */
export function GoldCurve({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={className} viewBox="0 0 773.615 274.339" fill="none" aria-hidden="true">
      <defs>
        <filter
          id={`${id}-glow`}
          x="0"
          y="0"
          width="773.615"
          height="274.339"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="clear" />
          <feColorMatrix in="SourceAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="alpha" />
          <feGaussianBlur stdDeviation="16.9" />
          <feComposite in2="alpha" operator="out" />
          <feColorMatrix values="0 0 0 0 0.972549 0 0 0 0 0.592157 0 0 0 0 0.133333 0 0 0 1 0" />
          <feBlend in2="clear" result="wide" />
          <feColorMatrix
            in="SourceAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="alpha2"
          />
          <feGaussianBlur stdDeviation="5.8" />
          <feComposite in2="alpha2" operator="out" />
          <feColorMatrix values="0 0 0 0 0.878431 0 0 0 0 0.658824 0 0 0 0 0.305882 0 0 0 1 0" />
          <feBlend in2="wide" result="glows" />
          <feBlend in="SourceGraphic" in2="glows" result="shape" />
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <linearGradient
          id={`${id}-gold`}
          x1="33.8"
          y1="135.173"
          x2="734.3"
          y2="135.173"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FADE85" />
          <stop offset="0.5" stopColor="#F89722" />
          <stop offset="1" stopColor="#E0A84E" />
        </linearGradient>
        <mask id={`${id}-reveal`} maskUnits="userSpaceOnUse" x="0" y="0" width="773.615" height="274.339">
          {/* Centre line of the shape, from its thin tail to its thick end. */}
          <path
            data-curve-draw=""
            d="M28 58 L71 50 C292 11 544 44 709.7 205.7 C718 214 726 222 736 238"
            pathLength={1}
            stroke="#fff"
            strokeWidth="22"
            strokeLinecap="round"
            strokeDasharray="1 1"
            strokeDashoffset="0"
          />
        </mask>
      </defs>
      <g filter={`url(#${id}-glow)`}>
        <g mask={`url(#${id}-reveal)`}>
          <path
            d="M729.869 238.286C730.724 239.467 732.012 240.257 733.454 240.477C734.896 240.697 736.374 240.329 737.558 239.459C738.742 238.589 739.533 237.288 739.753 235.846C739.973 234.403 739.604 232.939 738.731 231.77C731.027 221.464 722.563 211.873 713.488 202.609C544.531 40.4384 291.88 9.39771 71.018 49.7549C58.7369 51.9429 46.3645 54.3581 33.8 57.0279C46.4013 54.5377 58.8046 52.3033 71.1105 50.2971C292.404 12.9317 543.471 48.9138 705.976 209.873C714.651 218.986 722.685 228.376 729.869 238.286Z"
            fill={`url(#${id}-gold)`}
          />
        </g>
      </g>
    </svg>
  )
}
