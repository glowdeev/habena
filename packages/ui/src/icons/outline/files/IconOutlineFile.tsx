import type { SVGProps } from "react";

function IconOutlineFile(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="File"
      focusable="false"
      {...props}
    >
      <g>
        <path
          d="M14 4C14.56 4.16 15.94 4.64 17 6C17.58 6.75 17.86 7.5 18 8V18C18 19.1 17.1 20 16 20H8C6.9 20 6 19.1 6 18V6C6 4.9 6.9 4 8 4H14ZM18 8H14V4M9 13H15M9 16H12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export { IconOutlineFile };
