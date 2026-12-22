import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineCancel } from "../../icons";

type DialogDismissReason = "cancel" | "close" | "backdrop" | "back" | "escape";
type DialogAction = "confirm" | "cancel" | "close";

interface DialogProps {
  visible: boolean;
  title: string;
  description?: string;
  /** Shows the primary confirm button when set. */
  confirmLabel?: string;
  /** Shows the text-style cancel button when set. */
  cancelLabel?: string;
  /** No Figma design yet. */
  confirmDisabled?: boolean;
  /** "tall" is the Figma notifications sheet. No Figma design yet for "bottom". */
  placement?: "center" | "bottom" | "tall";
  /** No Figma design yet. Hides both buttons whatever their labels. */
  showActions?: boolean;
  /** No Figma design yet. Name of the close button that sheets show. */
  closeLabel?: string;
  /** No Figma design yet. Use none when children own their body spacing. */
  contentPadding?: "default" | "none";
  /** No Figma design yet. Controls kept visible above the scrolling content. */
  headerContent?: ReactNode;
  /** No Figma design yet. Extra content below the description. */
  children?: ReactNode;
  onConfirm?: () => void;
  /** The caller controls visibility after every action or dismissal. */
  onDismiss: (reason: DialogDismissReason) => void;
}

const focusRing =
  "outline-[length:var(--stroke-stroke-2)] outline-offset-[var(--spacing-space-1)]";
const confirmDepth = {
  light: {
    rest: "shadow-[0px_5px_0px_#B62E2B]",
    pressed: "shadow-[0px_5px_0px_#692021]",
  },
  dark: {
    rest: "shadow-[0px_5px_0px_#FFAEA3]",
    pressed: "shadow-[0px_5px_0px_#FFEDE7]",
  },
};

function Dialog({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel,
  confirmDisabled = false,
  placement = "center",
  showActions = true,
  closeLabel = "Close dialog",
  contentPadding = "default",
  headerContent,
  children,
  onConfirm,
  onDismiss,
}: DialogProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [focusedAction, setFocusedAction] = useState<DialogAction | null>(null);
  const [pressedAction, setPressedAction] = useState<DialogAction | null>(null);
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);
  const [typed, setTyped] = useState({
    visible,
    title,
    description,
    reduceMotion,
    placement,
    length: 0,
  });
  const titleRef = useRef<Text>(null);
  const isSheet = placement !== "center";
  const isTall = placement === "tall";
  const typeText = !isSheet && reduceMotion === false;
  const titleCharacters = Array.from(title);
  const descriptionCharacters = Array.from(description ?? "");
  const totalCharacters = titleCharacters.length + descriptionCharacters.length;
  const typedMatches =
    typed.visible === visible &&
    typed.title === title &&
    typed.description === description &&
    typed.reduceMotion === reduceMotion &&
    typed.placement === placement;
  if (!typedMatches) {
    setTyped({
      visible,
      title,
      description,
      reduceMotion,
      placement,
      length: 0,
    });
  }
  const typedLength = typedMatches ? typed.length : 0;
  const visibleTitleLength = typeText
    ? Math.min(typedLength, titleCharacters.length)
    : titleCharacters.length;
  const visibleDescriptionLength = typeText
    ? Math.max(0, typedLength - titleCharacters.length)
    : descriptionCharacters.length;
  const showConfirm = showActions && Boolean(confirmLabel);
  const showCancel = showActions && Boolean(cancelLabel);
  const heading = (
    <Text
      ref={titleRef}
      accessible
      accessibilityRole="header"
      accessibilityLabel={title}
      style={isSheet ? { includeFontPadding: false } : undefined}
      className={
        isSheet
          ? "text-semantic-fg-base font-typography-font-weight-bold text-typography-font-size-lg min-w-0 flex-1 text-center font-sans leading-[1.2]"
          : "text-semantic-fg-base font-typography-font-weight-bold text-typography-font-size-xl font-sans leading-[28.8px]"
      }
    >
      <Text accessible={false}>
        {titleCharacters.slice(0, visibleTitleLength).join("")}
      </Text>
      <Text accessible={false} className="text-transparent">
        {titleCharacters.slice(visibleTitleLength).join("")}
      </Text>
    </Text>
  );

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) setReduceMotion(value);
      })
      .catch(() => {
        if (mounted) setReduceMotion(true);
      });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!visible || !typeText || totalCharacters === 0) return;

    let length = 0;
    const charactersPerTick = Math.max(1, Math.ceil(totalCharacters / 90));
    const timer = setInterval(() => {
      length = Math.min(totalCharacters, length + charactersPerTick);
      setTyped({
        visible,
        title,
        description,
        reduceMotion,
        placement,
        length,
      });
      if (length === totalCharacters) clearInterval(timer);
    }, 35);
    return () => clearInterval(timer);
  }, [
    visible,
    title,
    description,
    reduceMotion,
    placement,
    typeText,
    totalCharacters,
  ]);

  return (
    <Modal
      // Resolve the motion preference before the first native presentation.
      visible={visible && reduceMotion !== null}
      transparent
      animationType={
        reduceMotion !== false ? "none" : isSheet ? "slide" : "fade"
      }
      statusBarTranslucent={isSheet}
      navigationBarTranslucent={isSheet}
      onRequestClose={() => onDismiss("back")}
      onShow={() => {
        setFocusedAction(null);
        setPressedAction(null);
        if (titleRef.current) {
          AccessibilityInfo.sendAccessibilityEvent(titleRef.current, "focus");
        }
      }}
    >
      {/* Modal insets must be measured against its own native window. */}
      <SafeAreaProvider>
        {isTall && visible ? (
          <StatusBar
            barStyle={mode === "dark" ? "light-content" : "dark-content"}
          />
        ) : null}
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={() => onDismiss("escape")}
          className={
            isTall
              ? "bg-semantic-bg-canvas flex-1 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
              : isSheet
                ? "flex-1 justify-end pt-[env(safe-area-inset-top)]"
                : "p-space-6 flex-1 items-center justify-center"
          }
        >
          {!isTall && (
            <Pressable
              accessible={isSheet}
              accessibilityRole={isSheet ? "button" : undefined}
              accessibilityLabel={isSheet ? "Dismiss dialog" : undefined}
              importantForAccessibility={isSheet ? "auto" : "no"}
              disabled={!isSheet}
              onPress={() => onDismiss("backdrop")}
              className="bg-semantic-bg-overlay absolute inset-0"
            />
          )}
          <View
            role="dialog"
            accessibilityLabel={title}
            className={
              isTall
                ? "bg-semantic-bg-surface rounded-t-corner-radius-xl w-full flex-1 overflow-hidden pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]"
                : isSheet
                  ? "bg-semantic-bg-surface rounded-t-corner-radius-xl max-h-full w-full shrink overflow-hidden pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]"
                  : "bg-semantic-bg-surface rounded-corner-radius-lg max-h-full w-full max-w-[327px] shrink overflow-hidden"
            }
          >
            {isSheet ? (
              <View className="min-h-size-xl px-space-4 py-space-2 shrink-0 flex-row items-center">
                <View className="size-size-lg" />
                {heading}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={closeLabel}
                  onPress={() => onDismiss("close")}
                  onFocus={() => setFocusedAction("close")}
                  onBlur={() => setFocusedAction(null)}
                  onPressIn={() => setPressedAction("close")}
                  onPressOut={() => setPressedAction(null)}
                  className={[
                    "size-size-lg rounded-corner-radius-full outline-semantic-border-contrast items-center justify-center",
                    pressedAction === "close"
                      ? "bg-semantic-bg-interactive-primary"
                      : "bg-transparent",
                    focusedAction === "close" ? focusRing : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <IconOutlineCancel
                    accessible={false}
                    size={getTokenValue("size/xs")}
                    color={getTokenValue("semantic/fg/base", mode)}
                  />
                </Pressable>
              </View>
            ) : null}
            {headerContent}
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              className={isTall ? "flex-1" : "shrink grow-0"}
              contentContainerClassName={isTall ? "grow" : undefined}
            >
              <View
                className={[
                  "gap-space-2",
                  isTall ? "grow" : "",
                  contentPadding === "none"
                    ? ""
                    : isSheet
                      ? "px-space-4 pt-space-2 pb-space-6"
                      : "p-space-6",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {isSheet ? null : heading}
                {description ? (
                  <Text
                    accessible
                    accessibilityLabel={description}
                    className={
                      isSheet
                        ? "text-typography-font-size-lg text-semantic-fg-muted text-center font-sans"
                        : "text-typography-font-size-md text-semantic-fg-muted font-sans leading-[24px]"
                    }
                  >
                    <Text accessible={false}>
                      {descriptionCharacters
                        .slice(0, visibleDescriptionLength)
                        .join("")}
                    </Text>
                    <Text accessible={false} className="text-transparent">
                      {descriptionCharacters
                        .slice(visibleDescriptionLength)
                        .join("")}
                    </Text>
                  </Text>
                ) : null}
                {children}
              </View>
            </ScrollView>
            {showConfirm || showCancel ? (
              <View
                className={`px-space-6 pb-space-6 shrink-0 ${isSheet ? "gap-space-2" : "gap-space-3"}`}
              >
                {showConfirm ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={confirmLabel}
                    accessibilityState={{ disabled: confirmDisabled }}
                    disabled={confirmDisabled}
                    onPress={confirmDisabled ? undefined : onConfirm}
                    onFocus={() => setFocusedAction("confirm")}
                    onBlur={() => setFocusedAction(null)}
                    onPressIn={() => setPressedAction("confirm")}
                    onPressOut={() => setPressedAction(null)}
                    className={[
                      "rounded-corner-radius-full outline-semantic-border-contrast h-[48px] items-center justify-center",
                      confirmDisabled
                        ? "bg-semantic-bg-disabled"
                        : pressedAction === "confirm"
                          ? `bg-semantic-accent-strong ${confirmDepth[mode].pressed}`
                          : `bg-semantic-accent-moderate ${confirmDepth[mode].rest}`,
                      focusedAction === "confirm" && !confirmDisabled
                        ? focusRing
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <Text
                      className={`text-typography-font-size-md font-typography-font-weight-bold text-center font-sans leading-[16px] ${confirmDisabled ? "text-semantic-fg-disabled" : "text-semantic-accent-on-accent"}`}
                    >
                      {confirmLabel}
                    </Text>
                  </Pressable>
                ) : null}
                {showCancel ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={cancelLabel}
                    onPress={() => onDismiss("cancel")}
                    onFocus={() => setFocusedAction("cancel")}
                    onBlur={() => setFocusedAction(null)}
                    onPressIn={() => setPressedAction("cancel")}
                    onPressOut={() => setPressedAction(null)}
                    className={[
                      "rounded-corner-radius-full outline-semantic-border-contrast h-[48px] items-center justify-center",
                      pressedAction === "cancel"
                        ? "bg-semantic-accent-muted"
                        : "bg-transparent",
                      focusedAction === "cancel" ? focusRing : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <Text className="text-typography-font-size-md text-semantic-accent-bold font-typography-font-weight-bold text-center font-sans leading-[16px]">
                      {cancelLabel}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </View>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

export { Dialog };
export type { DialogDismissReason, DialogProps };
