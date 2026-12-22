import type { SVGProps } from "react";

function IconOutlineLayers(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Layers"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M4 16L10.6584 19.3292C11.5029 19.7515 12.4971 19.7515 13.3416 19.3292L20 16M4 12L10.6584 15.3292C11.5029 15.7515 12.4971 15.7515 13.3416 15.3292L20 12M4 8L10.6584 4.67082C11.5029 4.24853 12.4971 4.24853 13.3416 4.67082L20 8L13.3416 11.3292C12.4971 11.7515 11.5029 11.7515 10.6584 11.3292L4 8Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export { IconOutlineLayers };
