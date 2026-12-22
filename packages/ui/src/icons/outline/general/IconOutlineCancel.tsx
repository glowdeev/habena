import type { SVGProps } from "react";

function IconOutlineCancel(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Cancel"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M5.99996 6.00002L12 12M12 12L18 18M12 12L18 6.00002M12 12L5.99996 18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export { IconOutlineCancel };
