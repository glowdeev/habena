import type { ComponentProps } from "react";

import { cn } from "../utils/cn";

type SpeechBubbleTail = "left" | "bottom";

interface SpeechBubbleProps extends Omit<ComponentProps<"div">, "children"> {
  message: string;
  /** "left" is the Figma bubble. "bottom": No Figma design yet. */
  tail?: SpeechBubbleTail;
  /** The scaled left-tail bubble of an onboarding intro. */
  compact?: boolean;
}

// Nunito is not bundled on web yet, so the stack falls back to the app font.
const fontClass =
  "font-[family-name:Nunito,var(--typography-font-family-primary),sans-serif] text-[#4b4b4b]";

// Artwork paths come from apps/expo/src/components/assets/speechBubble; the spec colours are raw hex.
function SpeechBubble({
  message,
  tail = "left",
  compact = false,
  className,
  ...props
}: SpeechBubbleProps) {
  if (tail === "bottom") {
    return (
      <div
        data-slot="speech-bubble"
        className={cn(
          "relative w-[320px] max-w-full self-center pb-[12.3px]",
          className,
        )}
        {...props}
      >
        <div className="rounded-lg border-[1.6875px] border-[#e5e5e5] bg-white px-[18px] py-[12px]">
          <p
            className={cn(
              "text-center text-[18px] leading-[25.875px] tracking-[0.225px]",
              fontClass,
            )}
          >
            {message}
          </p>
        </div>
        <svg
          aria-hidden
          focusable="false"
          width="30"
          height="14"
          viewBox="0 0 30 14"
          fill="none"
          className="absolute bottom-0 left-1/2 -translate-x-1/2"
        >
          <path
            d="M0 0H30V0.85H29.3C27.7 0.85 26.8 1.25 25.8 2.3L16.5 11.5C15.7 12.28 14.3 12.28 13.5 11.5L4.2 2.3C3.2 1.25 2.3 0.85 0.7 0.85H0Z"
            fill="white"
          />
          <path
            d="M0 0.85H0.7C2.3 0.85 3.2 1.25 4.2 2.3L13.5 11.5C14.3 12.28 15.7 12.28 16.5 11.5L25.8 2.3C26.8 1.25 27.7 0.85 29.3 0.85H30"
            stroke="#E5E5E5"
            strokeWidth="1.6875"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      data-slot="speech-bubble"
      className={cn(
        "relative max-w-full",
        compact
          ? "w-[252.5px] pt-[12.938px] pr-[11.25px] pb-[14.063px] pl-[26.438px]"
          : "w-[303px] pt-[17.3px] pr-[15px] pb-[18.8px] pl-[35.3px]",
        className,
      )}
      {...props}
    >
      <svg
        aria-hidden
        focusable="false"
        preserveAspectRatio="none"
        viewBox="0 0 305.25 107.25"
        fill="none"
        className="pointer-events-none absolute -top-[1.125px] -left-[1.125px] h-[calc(100%+2.25px)] w-[calc(100%+2.25px)] overflow-visible"
      >
        <path
          d="M32.5754 1.125H289.018C299.09 1.125 304.125 6.23449 304.125 16.4535V90.7965C304.125 101.016 299.09 106.125 289.018 106.125H32.5754C22.5041 106.125 17.4684 101.016 17.4684 90.7965V62.0557H2.36128C0.850572 62.0557 0.724679 61.417 1.9836 60.1396L17.4684 46.7272V16.4535C17.4684 6.23449 22.5041 1.125 32.5754 1.125Z"
          fill="white"
          stroke="#E5E5E5"
          strokeWidth="2.25"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <p
        className={cn(
          "relative",
          compact
            ? "text-[18px] leading-[25.875px] tracking-[0.1688px]"
            : "text-[24px] leading-[34.5px] tracking-[0.23px]",
          fontClass,
        )}
      >
        {message}
      </p>
    </div>
  );
}

export { SpeechBubble };
export type { SpeechBubbleProps, SpeechBubbleTail };
