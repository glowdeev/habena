import type { StyleProp, ViewStyle } from "react-native";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineChevronDown } from "../../icons";

type DropdownVariant = "standard" | "floating-label";
type DropdownDismissReason = "back" | "backdrop" | "cancel" | "escape";

interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface DropdownProps {
  options: readonly DropdownOption[];
  value?: string | null;
  onValueChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  variant?: DropdownVariant;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isSkeleton?: boolean;
  /** No Figma design yet. Message shown below the field; it also sets the invalid look. */
  error?: string;
  accessibilityLabel?: string;
  /** No Figma design yet. The option list exists only in code. */
  emptyLabel?: string;
  /** No Figma design yet. */
  cancelLabel?: string;
  /** No Figma design yet. */
  dismissLabel?: string;
  onOpenChange?: (open: boolean) => void;
  onDismiss?: (reason: DropdownDismissReason) => void;
  style?: StyleProp<ViewStyle>;
}

// The border is inside the 48 box, so the 16 start and 12 end insets subtract it.
const insetClasses = {
  1: "pl-[15px] pr-[11px]",
  2: "pl-[14px] pr-[10px]",
} as const;

function Dropdown({
  options,
  value = null,
  onValueChange,
  label,
  placeholder = "Select an option",
  variant = "standard",
  isInvalid = false,
  isDisabled = false,
  isSkeleton = false,
  error,
  accessibilityLabel,
  emptyLabel = "No options available",
  cancelLabel = "Cancel",
  dismissLabel = "Dismiss options",
  onOpenChange,
  onDismiss,
  style,
}: DropdownProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const titleRef = useRef<Text>(null);
  const triggerRef = useRef<View>(null);
  const notifiedOpen = useRef(false);
  const previouslyVisible = useRef(false);
  const blocked = isDisabled || isSkeleton;
  const visible = open && !blocked;
  const selected = options.find((option) => option.value === value);
  const floating = variant === "floating-label" && !!selected;
  // Priority: isSkeleton, isDisabled, isInvalid, focused, hovered, has value, rest.
  const invalid = !blocked && (isInvalid || Boolean(error));
  const hasFocus = !blocked && !invalid && (focused || visible);
  const borderWidth = invalid || hasFocus ? 2 : 1;
  const accessibleName = accessibilityLabel ?? label ?? placeholder;
  const named = accessibilityLabel !== undefined || label !== undefined;
  // Without a label the placeholder is already the name, so it is not read twice.
  const valueText = selected?.label ?? (named ? placeholder : "");
  // React Native 0.86 has no invalid state: iOS reads a value prefix, Android an error cue.
  const accessibleValue =
    invalid && Platform.OS === "ios"
      ? ["Invalid data", valueText].filter(Boolean).join(", ")
      : valueText;
  const accessibleHint = blocked
    ? undefined
    : invalid && Platform.OS !== "ios"
      ? ["Error", error].filter(Boolean).join(", ")
      : error;
  const chevronToken = blocked
    ? "semantic/fg/disabled"
    : variant === "floating-label"
      ? "semantic/fg/muted"
      : "semantic/fg/subtle";
  const fontFamily = getTokenValue("typography/font-family/primary");

  useEffect(() => {
    if (notifiedOpen.current === visible) return;
    notifiedOpen.current = visible;
    onOpenChange?.(visible);
  }, [visible, onOpenChange]);

  useEffect(() => {
    const closed = previouslyVisible.current && !visible;
    previouslyVisible.current = visible;
    if (!closed || Platform.OS !== "android") return;
    const frame = requestAnimationFrame(() => {
      if (triggerRef.current)
        AccessibilityInfo.sendAccessibilityEvent(triggerRef.current, "focus");
    });
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  if (blocked && open) setOpen(false);

  function changeOpen(next: boolean) {
    setOpen(next);
  }

  function dismiss(reason: DropdownDismissReason) {
    changeOpen(false);
    onDismiss?.(reason);
  }

  return (
    <View style={style}>
      {isSkeleton ? (
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          className="h-size-lg rounded-corner-radius-md bg-semantic-bg-muted"
        />
      ) : (
        <Pressable
          ref={triggerRef}
          // VoiceOver reads no role for combobox, so iOS uses the button trait.
          accessibilityRole={Platform.OS === "ios" ? "button" : "combobox"}
          accessibilityLabel={accessibleName}
          accessibilityValue={
            accessibleValue ? { text: accessibleValue } : undefined
          }
          accessibilityHint={accessibleHint}
          accessibilityState={{ disabled: blocked, expanded: visible }}
          accessibilityElementsHidden={visible}
          importantForAccessibility={visible ? "no-hide-descendants" : "auto"}
          disabled={blocked}
          onPress={() => {
            if (!blocked) changeOpen(true);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          className={[
            "h-size-lg rounded-corner-radius-md flex-row items-center gap-[14px]",
            insetClasses[borderWidth],
            borderWidth === 2 ? "border-2" : "border",
            blocked
              ? "border-semantic-border-disabled bg-semantic-bg-disabled"
              : invalid
                ? "border-semantic-border-error bg-semantic-bg-error"
                : hasFocus
                  ? variant === "floating-label"
                    ? // primary/60 is a Figma paint style without a variable, so no token exists.
                      "bg-semantic-bg-canvas border-[#7257FF] shadow-[0px_0px_0px_4px_rgba(114,87,255,0.3)]"
                    : "bg-semantic-bg-canvas border-semantic-accent-moderate shadow-[0px_0px_0px_4px_rgba(114,87,255,0.3)]"
                  : hovered
                    ? "border-semantic-border-muted bg-transparent"
                    : "border-semantic-border-subtle bg-transparent",
          ].join(" ")}
        >
          <View className="gap-space-1 min-w-0 flex-1">
            {floating ? (
              <Text
                numberOfLines={1}
                className={
                  blocked
                    ? "text-typography-font-size-xs text-semantic-fg-disabled font-sans"
                    : "text-typography-font-size-xs text-semantic-fg-muted font-sans"
                }
                // Native 3.0.7 drops leading classes and does not parse includeFontPadding.
                style={{ lineHeight: 12, includeFontPadding: false }}
              >
                {label ?? "Your selection"}
              </Text>
            ) : null}
            <Text
              numberOfLines={1}
              className={
                blocked
                  ? "text-typography-font-size-md text-semantic-fg-disabled font-sans"
                  : "text-typography-font-size-md text-semantic-fg-base font-sans"
              }
              // Native 3.0.7 drops leading classes and does not parse includeFontPadding.
              style={{ lineHeight: 16, includeFontPadding: false }}
            >
              {selected?.label ?? placeholder}
            </Text>
          </View>
          <IconOutlineChevronDown
            accessible={false}
            size={24}
            color={getTokenValue(chevronToken, mode)}
          />
        </Pressable>
      )}
      {error && !isSkeleton ? (
        <Text
          accessibilityLiveRegion={blocked ? "none" : "polite"}
          className="text-semantic-fg-error text-typography-font-size-xs mt-space-1 font-sans"
        >
          {error}
        </Text>
      ) : null}
      <Modal
        visible={visible}
        transparent
        // Android has no onDismiss callback; close before restoring focus.
        animationType={Platform.OS === "android" ? "none" : "fade"}
        onRequestClose={() => dismiss("back")}
        onShow={() => {
          if (titleRef.current)
            AccessibilityInfo.sendAccessibilityEvent(titleRef.current, "focus");
        }}
        onDismiss={() => {
          if (triggerRef.current)
            AccessibilityInfo.sendAccessibilityEvent(
              triggerRef.current,
              "focus",
            );
        }}
      >
        <View
          accessibilityViewIsModal
          className="bg-semantic-bg-overlay"
          style={{
            flex: 1,
            padding: getTokenValue("spacing/space-6"),
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={dismissLabel}
            onPress={() => dismiss("backdrop")}
            style={{ position: "absolute", inset: 0 }}
          />
          <View
            role="dialog"
            accessibilityLabel={accessibleName}
            onAccessibilityEscape={() => dismiss("escape")}
            className="bg-semantic-bg-surface"
            style={{
              width: "100%",
              maxWidth: 440,
              maxHeight: "80%",
              borderRadius: 8,
              overflow: "hidden",
            }}
          >
            <Text
              ref={titleRef}
              accessible
              accessibilityRole="header"
              className="text-semantic-fg-base"
              style={{
                padding: 16,
                fontFamily,
                fontSize: getTokenValue("typography/font-size/md"),
                fontWeight: "700",
              }}
            >
              {label ?? accessibleName}
            </Text>
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {options.length === 0 ? (
                <Text
                  className="text-semantic-fg-muted"
                  style={{
                    padding: 16,
                    fontFamily,
                  }}
                >
                  {emptyLabel}
                </Text>
              ) : (
                options.map((option) => (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={{
                      checked: option.value === value,
                      disabled: option.disabled === true,
                    }}
                    disabled={option.disabled}
                    onPress={() => {
                      if (blocked || option.disabled) return;
                      if (option.value !== value) onValueChange(option.value);
                      changeOpen(false);
                    }}
                    className={[
                      "active:bg-semantic-bg-subtle",
                      option.value === value
                        ? "bg-semantic-bg-subtle"
                        : "bg-semantic-bg-surface",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={{
                      minHeight: 48,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      className={
                        option.disabled
                          ? "text-semantic-fg-disabled"
                          : "text-semantic-fg-base"
                      }
                      style={{
                        fontFamily,
                        fontSize: getTokenValue("typography/font-size/md"),
                        lineHeight: 24,
                        fontWeight: option.value === value ? "700" : "400",
                      }}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              onPress={() => dismiss("cancel")}
              className="border-t-semantic-border-subtle bg-semantic-bg-surface active:bg-semantic-bg-subtle"
              style={{
                minHeight: 48,
                justifyContent: "center",
                alignItems: "center",
                borderTopWidth: 1,
              }}
            >
              <Text
                className="text-semantic-fg-base"
                style={{
                  fontFamily,
                  fontSize: getTokenValue("typography/font-size/md"),
                  fontWeight: "700",
                }}
              >
                {cancelLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export { Dropdown };
export type {
  DropdownDismissReason,
  DropdownOption,
  DropdownProps,
  DropdownVariant,
};
