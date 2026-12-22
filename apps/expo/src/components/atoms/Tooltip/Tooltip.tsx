import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Modal,
  Platform,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { getTooltipPosition } from "./tooltipPosition";

type TooltipVariant = "subtle" | "contrast" | "accent";
type TooltipPosition = "top" | "right" | "bottom" | "left";

interface TooltipProps {
  content: string;
  children: ReactNode;
  /** Selects the Figma set: Tooltip - Subtle, Contrast or Accent. */
  variant?: TooltipVariant;
  position?: TooltipPosition;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger's own name; content is then read as its hint. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const bubbleFill = {
  subtle: "bg-semantic-bg-subtle",
  contrast: "bg-semantic-bg-contrast",
  accent: "bg-semantic-accent-moderate",
};
const labelColor = {
  subtle: "text-semantic-fg-base",
  contrast: "text-semantic-fg-on-contrast",
  accent: "text-semantic-accent-on-accent",
};
// The arrow is a CSS border triangle; each side colors the edge facing the bubble.
const arrowShape = {
  bottom: {
    subtle:
      "border-r-[6px] border-l-[6px] border-b-[6px] border-r-transparent border-l-transparent border-b-semantic-bg-subtle",
    contrast:
      "border-r-[6px] border-l-[6px] border-b-[6px] border-r-transparent border-l-transparent border-b-semantic-bg-contrast",
    accent:
      "border-r-[6px] border-l-[6px] border-b-[6px] border-r-transparent border-l-transparent border-b-semantic-accent-moderate",
  },
  top: {
    subtle:
      "border-r-[6px] border-l-[6px] border-t-[6px] border-r-transparent border-l-transparent border-t-semantic-bg-subtle",
    contrast:
      "border-r-[6px] border-l-[6px] border-t-[6px] border-r-transparent border-l-transparent border-t-semantic-bg-contrast",
    accent:
      "border-r-[6px] border-l-[6px] border-t-[6px] border-r-transparent border-l-transparent border-t-semantic-accent-moderate",
  },
  right: {
    subtle:
      "border-t-[6px] border-b-[6px] border-r-[6px] border-t-transparent border-b-transparent border-r-semantic-bg-subtle",
    contrast:
      "border-t-[6px] border-b-[6px] border-r-[6px] border-t-transparent border-b-transparent border-r-semantic-bg-contrast",
    accent:
      "border-t-[6px] border-b-[6px] border-r-[6px] border-t-transparent border-b-transparent border-r-semantic-accent-moderate",
  },
  left: {
    subtle:
      "border-t-[6px] border-b-[6px] border-l-[6px] border-t-transparent border-b-transparent border-l-semantic-bg-subtle",
    contrast:
      "border-t-[6px] border-b-[6px] border-l-[6px] border-t-transparent border-b-transparent border-l-semantic-bg-contrast",
    accent:
      "border-t-[6px] border-b-[6px] border-l-[6px] border-t-transparent border-b-transparent border-l-semantic-accent-moderate",
  },
};
const arrowFrame = {
  bottom: "-top-[6px] h-[6px] w-[44px] px-space-4 items-center",
  top: "-bottom-[6px] h-[6px] w-[44px] px-space-4 items-center",
  right: "-left-[6px] h-[12px] w-[6px] justify-center",
  left: "-right-[6px] h-[12px] w-[6px] justify-center",
};

function Tooltip({
  content,
  children,
  variant = "contrast",
  position: requestedPosition = "bottom",
  open,
  defaultOpen = false,
  onOpenChange,
  accessibilityLabel,
  style,
}: TooltipProps) {
  const window = useWindowDimensions();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [anchor, setAnchor] = useState({
    x: window.width / 2,
    y: window.height / 2,
    width: 0,
    height: 0,
  });
  const [bubble, setBubble] = useState({ width: 122, height: 37 });
  const trigger = useRef<View>(null);
  const visible = (open ?? internalOpen) && content.trim().length > 0;
  const { position, horizontal, left, top, arrowOffset } = getTooltipPosition(
    anchor,
    bubble,
    window,
    requestedPosition,
  );

  function changeOpen(next: boolean) {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  }

  function measure() {
    trigger.current?.measureInWindow((x, y, width, height) =>
      setAnchor({ x, y, width, height }),
    );
  }

  useEffect(() => {
    if (visible) measure();
  }, [visible, window.width, window.height]);

  useEffect(() => {
    // React Native has no iOS live region; post the content once on open.
    if (!visible || Platform.OS !== "ios") return;
    AccessibilityInfo.announceForAccessibilityWithOptions(content, {
      queue: true,
    });
  }, [visible, content]);

  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? content}
        accessibilityHint={accessibilityLabel ? content : undefined}
        accessibilityState={{ expanded: visible }}
        style={style}
        onPress={() => changeOpen(!visible)}
        onLayout={() => {
          if (visible) measure();
        }}
      >
        {children}
      </Pressable>
      <Modal
        visible={visible}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => changeOpen(false)}
      >
        <View className="flex-1" accessibilityViewIsModal>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss tooltip"
            onPress={() => changeOpen(false)}
            className="absolute inset-0"
          />
          <View
            onLayout={(event) => setBubble(event.nativeEvent.layout)}
            className={`rounded-corner-radius-sm px-space-3 py-space-2 absolute max-w-[200px] shadow-[0px_1px_8px_rgba(20,20,20,0.08),0px_0px_1px_rgba(20,20,20,0.12)] ${bubbleFill[variant]}`}
            // Bubble coordinates come from measuring the trigger at runtime.
            style={{ left, top }}
          >
            <View
              pointerEvents="none"
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              className={`absolute ${arrowFrame[position]}`}
              // The arrow follows the measured trigger centre along the bubble edge.
              style={horizontal ? { top: arrowOffset } : { left: arrowOffset }}
            >
              <View className={`size-0 ${arrowShape[position][variant]}`} />
            </View>
            <Text
              accessibilityLiveRegion="polite"
              className={`text-typography-font-size-sm font-sans leading-[21px] ${labelColor[variant]}`}
            >
              {content}
            </Text>
          </View>
        </View>
      </Modal>
    </>
  );
}

export { Tooltip };
export type { TooltipPosition, TooltipProps, TooltipVariant };
