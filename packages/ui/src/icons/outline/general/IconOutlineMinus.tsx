import type { SVGProps } from "react";

function IconOutlineMinus(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Minus"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M20 12L4 12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export { IconOutlineMinus };
