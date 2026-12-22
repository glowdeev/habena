import type { ReactNode, Ref } from "react";
import type { StyleProp, TextInputProps, ViewStyle } from "react-native";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import {
  IconOutlineCircle,
  IconOutlineMarkerPin,
  IconSolidEyeHide,
  IconSolidEyeShow,
} from "../../icons";

type TextFieldVariant = "standard" | "floating";
type TextFieldIcon = "none" | "icon";

interface TextFieldIconRenderProps {
  size: number;
  color: string;
}

interface TextFieldProps extends Omit<
  TextInputProps,
  "style" | "multiline" | "placeholder"
> {
  /** Standard (TextFieldStandard spec) or floating label (TextFieldFloatingLabel spec). */
  variant?: TextFieldVariant;
  value?: string;
  placeholder?: string;
  /** Show the example in an empty floating field before the label rises. */
  showPlaceholderWhenEmpty?: boolean;
  // Floating: the spec's floating label. Standard: label above the box.
  // No Figma design yet.
  label?: string;
  leadingIcon?: TextFieldIcon;
  trailingIcon?: TextFieldIcon;
  /** Supplies the leading glyph; defaults to the design's marker-pin. */
  renderLeadingIcon?: (props: TextFieldIconRenderProps) => ReactNode;
  /** Supplies the trailing glyph; defaults to the design's circle. */
  renderTrailingIcon?: (props: TextFieldIconRenderProps) => ReactNode;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isSkeleton?: boolean;
  // No Figma design yet.
  /** Shown below the field while isInvalid is true. */
  error?: string;
  // No Figma design yet.
  helperText?: string;
  // No Figma design yet.
  /** Masks the value and owns the trailing show/hide action. */
  password?: boolean;
  onTrailingPress?: () => void;
  trailingLabel?: string;
  ref?: Ref<TextInput>;
  style?: StyleProp<ViewStyle>;
}

const ICON_SIZE = 24;
const FOCUS_RING = "shadow-[0px_0px_0px_4px_rgba(114,87,255,0.3)]";

function TextField({
  variant = "standard",
  value,
  defaultValue = "",
  placeholder = "Placeholder text",
  showPlaceholderWhenEmpty = false,
  label,
  leadingIcon = "none",
  trailingIcon = "none",
  renderLeadingIcon,
  renderTrailingIcon,
  isInvalid = false,
  isDisabled = false,
  isSkeleton = false,
  error,
  helperText,
  password = false,
  onTrailingPress,
  trailingLabel,
  secureTextEntry,
  autoCapitalize = password ? "none" : undefined,
  autoCorrect = password ? false : undefined,
  accessibilityLabel = label ?? placeholder,
  accessibilityHint,
  accessibilityState,
  editable = true,
  autoFocus = false,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  className,
  style,
  ref,
  ...props
}: TextFieldProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [text, setText] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  // Disabled wins over invalid, so a disabled field is never announced as invalid.
  const spokenInvalid = isInvalid && !isDisabled && !isSkeleton;
  const announcedError = useRef(spokenInvalid ? (error ?? "") : null);

  const currentValue = value ?? text;
  const floating = variant === "floating";
  const active = !isDisabled && focused;
  const raised =
    floating && Boolean(label) && (active || currentValue.length > 0);
  const message = isInvalid ? (error ?? helperText) : helperText;
  // RN has no invalid state, so the spec's "invalid data" (iOS) / "error" (Android) leads the hint.
  const invalidPrefix = Platform.OS === "ios" ? "Invalid data" : "Error";
  const hint = spokenInvalid
    ? [invalidPrefix, message].filter(Boolean).join(", ")
    : message;
  const strong = !isDisabled && (isInvalid || active);
  const hasLeading = leadingIcon === "icon";
  const hasTrailing = password || trailingIcon === "icon";
  const onActionPress = password
    ? () => setPasswordVisible((visible) => !visible)
    : onTrailingPress;
  const actionLabel =
    trailingLabel ??
    (password
      ? `${passwordVisible ? "Hide" : "Show"} ${accessibilityLabel.toLowerCase()}`
      : "Text field action");
  const leadingColor = getTokenValue(
    isDisabled
      ? "semantic/fg/disabled"
      : isInvalid
        ? "semantic/fg/error"
        : floating
          ? "semantic/fg/muted"
          : "semantic/fg/subtle",
    mode,
  );
  // The design keeps the trailing icon subtle while disabled.
  const trailingColor = getTokenValue(
    !isDisabled && isInvalid ? "semantic/fg/error" : "semantic/fg/subtle",
    mode,
  );
  const passwordColor = getTokenValue(
    isDisabled
      ? "semantic/fg/disabled"
      : isInvalid
        ? "semantic/fg/error"
        : "semantic/fg/base",
    mode,
  );
  const PasswordIcon = passwordVisible ? IconSolidEyeShow : IconSolidEyeHide;

  useEffect(() => {
    const next = spokenInvalid ? (error ?? "") : null;
    if (next !== null && next !== announcedError.current) {
      AccessibilityInfo.announceForAccessibility(
        [invalidPrefix, next].filter(Boolean).join(", "),
      );
    }
    announcedError.current = next;
  }, [spokenInvalid, error, invalidPrefix]);

  if (isSkeleton) {
    return (
      <View
        className={[
          "bg-semantic-bg-muted h-size-lg rounded-corner-radius-md w-full",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={style}
      />
    );
  }

  return (
    <View
      className={["gap-space-2 w-full", className].filter(Boolean).join(" ")}
      style={style}
    >
      {!floating && label ? (
        <Text
          accessible={false}
          importantForAccessibility="no"
          className={[
            "text-typography-font-size-sm font-sans leading-[20px]",
            isDisabled ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
          ].join(" ")}
        >
          {label}
        </Text>
      ) : null}
      <View
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className={[
          // The focus shadow introduces CSS variables. Keep the native input mounted.
          "h-size-lg rounded-corner-radius-md will-change-variable flex-row items-center",
          isDisabled
            ? "border-stroke border-semantic-border-disabled bg-semantic-bg-disabled"
            : isInvalid
              ? "border-stroke-2 border-semantic-border-error bg-semantic-bg-error"
              : active
                ? `border-stroke-2 border-semantic-accent-moderate bg-semantic-bg-canvas ${FOCUS_RING}`
                : hovered
                  ? "border-stroke border-semantic-border-muted bg-transparent"
                  : "border-stroke border-semantic-border-subtle bg-transparent",
          // Insets are measured from the outer edge; the inside border eats into them.
          hasLeading
            ? strong
              ? "pl-[10px]"
              : "pl-[11px]"
            : strong
              ? "pl-[14px]"
              : "pl-[15px]",
          hasTrailing && !floating
            ? strong
              ? "pr-[10px]"
              : "pr-[11px]"
            : strong
              ? "pr-[14px]"
              : "pr-[15px]",
        ].join(" ")}
      >
        {hasLeading ? (
          <View
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            className="h-size-xs w-size-xs mr-space-3 items-center justify-center"
          >
            {renderLeadingIcon ? (
              renderLeadingIcon({ size: ICON_SIZE, color: leadingColor })
            ) : (
              <IconOutlineMarkerPin
                accessible={false}
                size={ICON_SIZE}
                color={leadingColor}
              />
            )}
          </View>
        ) : null}
        <View
          className={[
            "min-w-0 flex-1 justify-center self-stretch",
            raised ? "gap-[2px]" : "",
          ].join(" ")}
        >
          {raised ? (
            <Text
              accessible={false}
              importantForAccessibility="no"
              numberOfLines={1}
              className={[
                "text-typography-font-size-xs font-sans leading-[12px]",
                isDisabled
                  ? "text-semantic-fg-disabled"
                  : isInvalid
                    ? "text-semantic-fg-error"
                    : "text-semantic-fg-muted",
              ].join(" ")}
              // Android-only font metric; NativeWind has no utility for it.
              style={{ includeFontPadding: false }}
            >
              {label}
            </Text>
          ) : null}
          <TextInput
            {...props}
            secureTextEntry={password ? !passwordVisible : secureTextEntry}
            autoCapitalize={autoCapitalize}
            autoCorrect={autoCorrect}
            ref={ref}
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={accessibilityHint ?? hint}
            accessibilityState={{ ...accessibilityState, disabled: isDisabled }}
            value={currentValue}
            placeholder={
              floating && !raised && !showPlaceholderWhenEmpty
                ? (label ?? placeholder)
                : placeholder
            }
            placeholderTextColor={getTokenValue(
              isDisabled ? "semantic/fg/disabled" : "semantic/fg/subtle",
              mode,
            )}
            selectionColor={getTokenValue("semantic/accent/moderate", mode)}
            autoFocus={autoFocus && !isDisabled}
            editable={!isDisabled && editable}
            multiline={false}
            underlineColorAndroid="transparent"
            className={[
              // The floated value box is 20 tall so 16px glyphs are not clipped; the 2px stack gap keeps the visual 4px gap.
              "text-typography-font-size-md p-0 font-sans",
              raised ? "h-[20px]" : "h-full",
              isDisabled
                ? "text-semantic-fg-disabled"
                : "text-semantic-fg-base",
            ].join(" ")}
            // Android-only font metric; NativeWind has no utility for it.
            style={{ includeFontPadding: false }}
            onChangeText={(next) => {
              if (isDisabled) return;
              if (value === undefined) setText(next);
              onChangeText?.(next);
            }}
            onFocus={(event) => {
              if (isDisabled) return;
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            onSubmitEditing={(event) => {
              if (!isDisabled) onSubmitEditing?.(event);
            }}
          />
        </View>
        {hasTrailing ? (
          <Pressable
            accessible={Boolean(onActionPress)}
            accessibilityRole={onActionPress ? "button" : undefined}
            accessibilityLabel={onActionPress ? actionLabel : undefined}
            accessibilityState={
              onActionPress ? { disabled: isDisabled } : undefined
            }
            disabled={isDisabled || !onActionPress}
            hitSlop={10}
            onPress={isDisabled ? undefined : onActionPress}
            className={[
              "h-size-xs w-size-xs items-center justify-center",
              floating ? "ml-space-4" : "ml-[20px]",
            ].join(" ")}
          >
            <View
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
            >
              {password ? (
                <PasswordIcon size={ICON_SIZE} color={passwordColor} />
              ) : renderTrailingIcon ? (
                renderTrailingIcon({ size: ICON_SIZE, color: trailingColor })
              ) : (
                <IconOutlineCircle
                  accessible={false}
                  size={ICON_SIZE}
                  color={trailingColor}
                />
              )}
            </View>
          </Pressable>
        ) : null}
      </View>
      {message ? (
        <Text
          // The message is already the input's hint; invalid changes are announced by the effect above.
          accessible={false}
          importantForAccessibility="no"
          className={[
            "text-typography-font-size-xs font-sans leading-[18px]",
            isDisabled
              ? "text-semantic-fg-disabled"
              : isInvalid
                ? "text-semantic-fg-error"
                : "text-semantic-fg-muted",
          ].join(" ")}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

export { TextField };
export type {
  TextFieldIcon,
  TextFieldIconRenderProps,
  TextFieldProps,
  TextFieldVariant,
};
