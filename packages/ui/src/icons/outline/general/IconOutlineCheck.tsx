import type { SVGProps } from "react";

function IconOutlineCheck(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Check"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M20 6.95L10.4142 16.5358C9.63317 17.3168 8.36683 17.3168 7.58579 16.5358L4 12.95"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export { IconOutlineCheck };
