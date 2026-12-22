import type { SVGProps } from "react";

function IconSolidCircle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Circle"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M20.75 12C20.75 16.82 16.83 20.75 12 20.75C7.17 20.75 3.25 16.82 3.25 12C3.25 7.18 7.18 3.25 12 3.25C16.82 3.25 20.75 7.18 20.75 12Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

export { IconSolidCircle };
