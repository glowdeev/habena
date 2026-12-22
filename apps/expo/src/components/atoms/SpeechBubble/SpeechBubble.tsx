import type { ViewProps } from "react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, AppState, Text, View } from "react-native";
import { LocalSvg } from "react-native-svg/css";
import { useFonts } from "expo-font";

import nunito from "../../assets/speechBubble/Nunito.ttf";
import outline from "../../assets/speechBubble/outline.svg";
import tailBottom from "../../assets/speechBubble/tail-bottom.svg";

interface SpeechBubbleProps extends ViewProps {
  message: string;
  /** No Figma design yet. Reveals the message with a typing effect. */
  animated?: boolean;
  /** No Figma design yet for "bottom"; "left" is the Figma bubble. */
  tail?: "left" | "bottom";
  /** The scaled left-tail instance in an onboarding intro. */
  compact?: boolean;
}

const typingInterval = 45;
// The outline stroke (2.25) extends 1.125 past each edge of the bubble.
const strokeOverflow = 2.25;
// react-native-css has no utility for includeFontPadding (checked with its compiler).
const textStyle = { includeFontPadding: false };

function SpeechBubble({
  message,
  animated = true,
  tail = "left",
  compact = false,
  accessibilityLabel = message,
  className,
  onLayout,
  ...props
}: SpeechBubbleProps) {
  const [fontsLoaded] = useFonts({ NunitoSpeechBubble: nunito });
  const [reduceMotion, setReduceMotion] = useState(false);
  const [frame, setFrame] = useState({ message, length: 0 });
  const [size, setSize] = useState({ width: 303, height: 105 });
  const startedAtRef = useRef<{ message: string; time: number } | null>(null);
  const characters = useMemo(() => Array.from(message), [message]);
  const shouldAnimate =
    animated && !reduceMotion && fontsLoaded && characters.length > 0;
  const visibleMessage =
    animated && !reduceMotion
      ? characters
          .slice(0, frame.message === message ? frame.length : 0)
          .join("")
      : message;
  const leftTextClass = compact
    ? "font-[family-name:NunitoSpeechBubble] text-[18px] leading-[25.875px] tracking-[0.1688px] text-[#4b4b4b]"
    : "font-[family-name:NunitoSpeechBubble] text-[24px] leading-[34.5px] tracking-[0.23px] text-[#4b4b4b]";

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduceMotion(value);
    });
    const motionSubscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      mounted = false;
      motionSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!shouldAnimate) return;
    const startedAt =
      startedAtRef.current?.message === message
        ? startedAtRef.current.time
        : Date.now();
    startedAtRef.current = { message, time: startedAt };
    let timer: ReturnType<typeof setTimeout> | undefined;
    let complete = false;

    function advance() {
      if (complete) return;
      if (timer) clearTimeout(timer);
      const elapsed = Math.max(0, Date.now() - startedAt);
      const count = Math.min(
        characters.length,
        Math.floor(elapsed / typingInterval),
      );
      setFrame({ message, length: count });
      if (count === characters.length) {
        complete = true;
        timer = undefined;
      } else {
        timer = setTimeout(
          advance,
          typingInterval - (elapsed % typingInterval),
        );
      }
    }
    timer = setTimeout(advance, 0);
    const appSubscription = AppState.addEventListener("change", (state) => {
      if (state === "active") advance();
    });
    return () => {
      if (timer) clearTimeout(timer);
      appSubscription.remove();
    };
  }, [characters, message, shouldAnimate]);

  if (tail === "bottom")
    return (
      <View
        {...props}
        accessible={Boolean(message)}
        accessibilityRole="text"
        accessibilityLabel={accessibilityLabel}
        className={`w-[320px] max-w-full self-center pb-[12.3px] ${className ?? ""}`}
        onLayout={onLayout}
      >
        <View className="rounded-[16px] border-[1.6875px] border-[#e5e5e5] bg-white px-[18px] py-[12px]">
          <View className="relative">
            <Text
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              className="text-center font-[family-name:NunitoSpeechBubble] text-[18px] leading-[25.875px] tracking-[0.225px] text-[#4b4b4b] opacity-0"
              style={textStyle}
            >
              {message || " "}
            </Text>
            <Text
              accessible={false}
              className="absolute inset-x-0 top-0 text-center font-[family-name:NunitoSpeechBubble] text-[18px] leading-[25.875px] tracking-[0.225px] text-[#4b4b4b]"
              style={textStyle}
            >
              {visibleMessage}
            </Text>
          </View>
        </View>
        <View
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="absolute inset-x-0 bottom-0 items-center"
        >
          <LocalSvg asset={tailBottom} width={30} height={14} />
        </View>
      </View>
    );

  return (
    <View
      {...props}
      accessible={Boolean(message)}
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel}
      className={`max-w-full ${compact ? "w-[252.5px] pt-[12.938px] pr-[11.25px] pb-[14.063px] pl-[26.438px]" : "w-[303px] pt-[17.3px] pr-[15px] pb-[18.8px] pl-[35.3px]"} ${className ?? ""}`}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize({ width, height });
        onLayout?.(event);
      }}
    >
      <View
        pointerEvents="none"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="absolute -top-[1.125px] -left-[1.125px]"
      >
        <LocalSvg
          asset={outline}
          width={size.width + strokeOverflow}
          height={size.height + strokeOverflow}
        />
      </View>
      <View className="relative">
        <Text
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={`${leftTextClass} opacity-0`}
          style={textStyle}
        >
          {message || " "}
        </Text>
        <Text
          accessible={false}
          className={`absolute inset-x-0 top-0 ${leftTextClass}`}
          style={textStyle}
        >
          {visibleMessage}
        </Text>
      </View>
    </View>
  );
}

export { SpeechBubble };
export type { SpeechBubbleProps };
