import type { Ref } from "react";
import type {
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from "react-native";
import { useState } from "react";
import { Text, TextInput, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface TextAreaProps extends Omit<TextInputProps, "style" | "multiline"> {
  isInvalid?: boolean;
  isDisabled?: boolean;
  /** No Figma design yet. */
  label?: string;
  /** No Figma design yet. */
  helperText?: string;
  /** No Figma design yet. Shown below the field; also sets the invalid look. */
  error?: string;
  /** No Figma design yet. Grow to fit the content, up to maxHeight, then scroll. */
  autoGrow?: boolean;
  /** No Figma design yet. */
  minHeight?: number;
  /** No Figma design yet. */
  maxHeight?: number;
  ref?: Ref<TextInput>;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

function TextArea({
  isInvalid = false,
  isDisabled = false,
  label,
  helperText,
  error,
  autoGrow = false,
  minHeight = 104,
  maxHeight,
  value,
  defaultValue = "",
  placeholder,
  accessibilityLabel = label,
  accessibilityHint,
  accessibilityState,
  editable = true,
  readOnly = false,
  autoFocus = false,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  onContentSizeChange,
  className,
  style,
  inputStyle,
  ref,
  ...props
}: TextAreaProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [text, setText] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const blocked =
    isDisabled ||
    !editable ||
    readOnly ||
    accessibilityState?.disabled === true;
  const invalid = !blocked && (isInvalid || Boolean(error));
  const active = !blocked && !invalid && focused;
  const borderWidth = active ? 2 : 1;
  const minimum = Number.isFinite(minHeight) ? Math.max(48, minHeight) : 104;
  const maximum =
    maxHeight !== undefined && Number.isFinite(maxHeight)
      ? Math.max(minimum, maxHeight)
      : Infinity;
  const height = autoGrow
    ? Math.min(maximum, Math.max(minimum, contentHeight + borderWidth * 2))
    : minimum;
  const message = error ?? helperText;
  // React Native 0.86 has no invalid accessibility state, so the hint carries it.
  const hint =
    [invalid ? "Invalid" : undefined, accessibilityHint ?? message]
      .filter(Boolean)
      .join(". ") || undefined;

  return (
    <View
      className={className}
      style={[{ width: "100%", gap: getTokenValue("spacing/space-2") }, style]}
    >
      {label ? (
        <Text
          accessible={false}
          className={[
            "font-sans",
            blocked ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
          ].join(" ")}
          style={{
            fontSize: getTokenValue("typography/font-size/sm"),
            lineHeight: 21,
          }}
        >
          {label}
        </Text>
      ) : null}
      <TextInput
        {...props}
        ref={ref}
        value={value ?? text}
        placeholder={placeholder}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={hint}
        accessibilityState={{ ...accessibilityState, disabled: blocked }}
        editable={!blocked}
        autoFocus={autoFocus && !blocked}
        multiline
        textAlignVertical="top"
        underlineColorAndroid="transparent"
        placeholderTextColor={getTokenValue("semantic/fg/subtle", mode)}
        selectionColor={getTokenValue("semantic/accent/moderate", mode)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onChangeText={(next) => {
          if (blocked) return;
          if (value === undefined) setText(next);
          onChangeText?.(next);
        }}
        onFocus={(event) => {
          if (blocked) return;
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        onSubmitEditing={(event) => {
          if (!blocked) onSubmitEditing?.(event);
        }}
        onContentSizeChange={(event) => {
          if (autoGrow) setContentHeight(event.nativeEvent.contentSize.height);
          onContentSizeChange?.(event);
        }}
        className={[
          "rounded-corner-radius-md w-full",
          // The 16 inset is measured from the outer edge, so padding absorbs the border.
          // Literal widths: the stroke tokens resolve to 0 in dark mode.
          active ? "border-2 p-[14px]" : "border p-[15px]",
          blocked
            ? "border-semantic-border-disabled"
            : invalid
              ? "border-semantic-border-error"
              : active
                ? "border-semantic-accent-moderate"
                : hovered
                  ? "border-semantic-border-muted"
                  : "border-semantic-border-subtle",
          blocked
            ? "bg-semantic-bg-disabled"
            : invalid
              ? "bg-semantic-bg-error"
              : "bg-semantic-bg-canvas",
          blocked ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
        ].join(" ")}
        style={[
          {
            // Height follows the minHeight/maxHeight props and measured content at runtime.
            height,
            fontFamily: getTokenValue("typography/font-family/primary"),
            fontSize: getTokenValue("typography/font-size/md"),
            fontWeight: getTokenValue("typography/font-weight/regular"),
            // react-native-css 3.0.7 drops leading classes; native reproduction verified.
            lineHeight: 24,
            includeFontPadding: false,
            boxShadow: active
              ? "0px 0px 0px 4px rgba(114, 87, 255, 0.3)"
              : undefined,
          },
          inputStyle,
        ]}
      />
      {message ? (
        <Text
          accessibilityLiveRegion={invalid ? "polite" : "none"}
          className={[
            "font-sans",
            blocked
              ? "text-semantic-fg-disabled"
              : invalid
                ? "text-semantic-fg-error"
                : "text-semantic-fg-muted",
          ].join(" ")}
          style={{
            fontSize: getTokenValue("typography/font-size/xs"),
            lineHeight: 18,
          }}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

export { TextArea };
export type { TextAreaProps };
