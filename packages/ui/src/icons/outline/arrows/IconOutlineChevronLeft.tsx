import type { SVGProps } from "react";

function IconOutlineChevronLeft(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Chevron left"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M15 18L9.3146 12.7071C8.89512 12.3166 8.89512 11.6834 9.3146 11.2929L15 5.99999"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export { IconOutlineChevronLeft };
