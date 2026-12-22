import type { SVGProps } from "react";

function IconOutlineCircleWarning(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Circle warning"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M12 12.2V8.75416M12 15.8C12 15.8 12.0049 15.8 12.008 15.8M20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export { IconOutlineCircleWarning };
