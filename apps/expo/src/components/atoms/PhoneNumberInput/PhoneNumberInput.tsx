import type { Ref } from "react";
import type {
  ImageSourcePropType,
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Image,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineChevronDown } from "../../icons";

type PhoneNumberInputVariant = "standard" | "floating";

interface PhoneCountry {
  code: string;
  name: string;
  dialCode: string;
  flag?: ImageSourcePropType;
}

interface PhoneNumberInputProps extends Omit<
  TextInputProps,
  "style" | "multiline"
> {
  variant?: PhoneNumberInputVariant;
  /** Floating label; in the standard form it is only the accessible name. */
  label?: string;
  /** Selected ISO country code. Leave undefined to let the picker own it. */
  countryCode?: string;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isSkeleton?: boolean;
  /** Message shown below the field; it also sets the invalid look. */
  error?: string;
  /** No Figma design yet. */
  helperText?: string;
  /** No Figma design yet. Countries offered by the picker. */
  countries?: readonly PhoneCountry[];
  defaultCountryCode?: string;
  onCountryChange?: (country: PhoneCountry) => void;
  /** No Figma design yet. */
  countryPickerTitle?: string;
  ref?: Ref<TextInput>;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

const defaultCountries: readonly PhoneCountry[] = [
  { code: "AU", name: "Australia", dialCode: "+61" },
];

// The border is inside the 48 box, so the 16 inset subtracts it.
const insetClasses = { 1: "px-[15px]", 2: "px-[14px]" } as const;

function countryFlag(code?: string) {
  if (!code || !/^[a-z]{2}$/i.test(code)) return undefined;
  return String.fromCodePoint(
    ...Array.from(
      code.toUpperCase(),
      (letter) => letter.charCodeAt(0) + 127397,
    ),
  );
}

function PhoneNumberInput({
  variant = "standard",
  label = "Mobile number",
  countryCode,
  isInvalid = false,
  isDisabled = false,
  isSkeleton = false,
  error,
  helperText,
  countries = defaultCountries,
  defaultCountryCode,
  onCountryChange,
  countryPickerTitle = "Choose country calling code",
  value,
  defaultValue = "",
  placeholder = "Placeholder text",
  accessibilityLabel = label,
  accessibilityHint,
  accessibilityState,
  editable = true,
  readOnly = false,
  autoFocus = false,
  keyboardType = "phone-pad",
  autoComplete = "tel-national",
  textContentType = "telephoneNumber",
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  className,
  style,
  inputStyle,
  ref,
  ...props
}: PhoneNumberInputProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [text, setText] = useState(defaultValue);
  const [selectedCode, setSelectedCode] = useState(
    defaultCountryCode ??
      (countries.some((option) => option.code === "AU")
        ? "AU"
        : countries[0]?.code),
  );
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const selectorRef = useRef<View>(null);
  const wasInvalid = useRef(false);
  const wasOpen = useRef(false);
  const currentValue = value ?? text;
  const country = countries.find(
    (option) => option.code === (countryCode ?? selectedCode),
  );
  const flag = countryFlag(country?.code);
  const blocked =
    isDisabled ||
    isSkeleton ||
    !editable ||
    readOnly ||
    accessibilityState?.disabled === true;
  // Priority: isSkeleton, isDisabled, isInvalid, focused, hovered, has value, rest.
  const invalid = !blocked && (isInvalid || Boolean(error));
  const active = !blocked && focused;
  const floating = variant === "floating";
  const raised = floating && (active || currentValue.length > 0);
  const borderWidth = invalid || active ? 2 : 1;
  const pickerVisible = pickerOpen && !blocked && countries.length > 0;
  const message = error ?? helperText;
  // React Native 0.86 has no invalid state, so the hint carries the platform cue.
  const hint = invalid
    ? [
        Platform.OS === "ios" ? "Invalid data" : "Error",
        accessibilityHint ?? error,
      ]
        .filter(Boolean)
        .join(", ")
    : (accessibilityHint ?? (blocked ? helperText : message));
  const fontFamily = getTokenValue("typography/font-family/primary");
  const foreground = getTokenValue(
    blocked ? "semantic/fg/disabled" : "semantic/fg/base",
    mode,
  );

  if (pickerOpen && (blocked || countries.length === 0)) setPickerOpen(false);

  function focusSelector() {
    if (selectorRef.current)
      AccessibilityInfo.sendAccessibilityEvent(selectorRef.current, "focus");
  }

  useEffect(() => {
    const announce = invalid && !wasInvalid.current;
    wasInvalid.current = invalid;
    // iOS has no live regions, so it announces a new error once.
    if (announce && Platform.OS === "ios")
      AccessibilityInfo.announceForAccessibility(error ?? "Invalid data");
  }, [invalid, error]);

  useEffect(() => {
    const closed = wasOpen.current && !pickerVisible;
    wasOpen.current = pickerVisible;
    // Android Modal has no onDismiss, so focus returns after the next frame.
    if (!closed || Platform.OS !== "android") return;
    const frame = requestAnimationFrame(focusSelector);
    return () => cancelAnimationFrame(frame);
  }, [pickerVisible]);

  if (isSkeleton) {
    return (
      <View
        className={[
          "h-size-lg rounded-corner-radius-md bg-semantic-bg-muted w-full",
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
      <View
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className={[
          "h-size-lg rounded-corner-radius-md gap-space-4 flex-row items-center",
          insetClasses[borderWidth],
          borderWidth === 2 ? "border-2" : "border",
          blocked
            ? "border-semantic-border-disabled bg-semantic-bg-disabled"
            : invalid
              ? "border-semantic-border-error bg-semantic-bg-error"
              : active
                ? floating
                  ? "border-semantic-accent-moderate bg-transparent"
                  : "border-semantic-accent-moderate bg-semantic-bg-canvas shadow-[0px_0px_0px_4px_rgba(114,87,255,0.3)]"
                : hovered
                  ? "border-semantic-border-muted bg-transparent"
                  : "border-semantic-border-subtle bg-transparent",
        ].join(" ")}
      >
        <Pressable
          ref={selectorRef}
          accessibilityRole="button"
          accessibilityLabel={
            country
              ? `Country calling code, ${country.name} ${country.dialCode}`
              : "Choose country calling code"
          }
          accessibilityState={{
            disabled: blocked || countries.length === 0,
            expanded: pickerVisible,
          }}
          disabled={blocked || countries.length === 0}
          onPress={() => {
            if (blocked || countries.length === 0) return;
            Keyboard.dismiss();
            setPickerOpen(true);
          }}
          className="gap-space-1 h-full flex-row items-center"
        >
          {country?.flag || flag ? (
            <View className="rounded-corner-radius-sm h-[16px] w-[20px] items-center justify-center overflow-hidden">
              {country?.flag ? (
                <Image
                  accessible={false}
                  source={country.flag}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <Text
                  accessible={false}
                  className="text-typography-font-size-md"
                  // Native 3.0.7 drops leading classes and does not parse includeFontPadding.
                  style={{ lineHeight: 16, includeFontPadding: false }}
                >
                  {flag}
                </Text>
              )}
            </View>
          ) : null}
          <Text
            accessible={false}
            className={
              blocked
                ? "text-typography-font-size-md text-semantic-fg-disabled font-sans"
                : "text-typography-font-size-md text-semantic-fg-base font-sans"
            }
            // Native 3.0.7 drops leading classes and does not parse includeFontPadding.
            style={{ lineHeight: 16, includeFontPadding: false }}
          >
            {country?.dialCode ?? "Code"}
          </Text>
          <IconOutlineChevronDown
            accessible={false}
            size={16}
            color={foreground}
          />
        </Pressable>
        <View
          className={
            raised
              ? "gap-space-1 min-w-0 flex-1 justify-center self-stretch"
              : "min-w-0 flex-1 justify-center self-stretch"
          }
        >
          {raised ? (
            <Text
              accessible={false}
              numberOfLines={1}
              className={
                blocked
                  ? "text-typography-font-size-xs text-semantic-fg-disabled font-sans"
                  : "text-typography-font-size-xs text-semantic-fg-muted font-sans"
              }
              // Native 3.0.7 drops leading classes and does not parse includeFontPadding.
              style={{ lineHeight: 12, includeFontPadding: false }}
            >
              {label}
            </Text>
          ) : null}
          {floating && !raised ? (
            <View
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
              className="absolute inset-0 justify-center"
            >
              <Text
                numberOfLines={1}
                className={
                  blocked
                    ? "text-typography-font-size-md text-semantic-fg-disabled font-sans"
                    : "text-typography-font-size-md text-semantic-fg-subtle font-sans"
                }
                // Native 3.0.7 drops leading classes and does not parse includeFontPadding.
                style={{ lineHeight: 16, includeFontPadding: false }}
              >
                {label}
              </Text>
            </View>
          ) : null}
          <TextInput
            {...props}
            ref={ref}
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={hint}
            accessibilityState={{ ...accessibilityState, disabled: blocked }}
            value={currentValue}
            // The resting floating label already sits in this line and names the input.
            placeholder={floating && !raised ? undefined : placeholder}
            placeholderTextColor={getTokenValue(
              blocked ? "semantic/fg/disabled" : "semantic/fg/subtle",
              mode,
            )}
            selectionColor={getTokenValue("semantic/accent/moderate", mode)}
            editable={!blocked}
            autoFocus={autoFocus && !blocked}
            autoComplete={autoComplete}
            textContentType={textContentType}
            keyboardType={keyboardType}
            multiline={false}
            underlineColorAndroid="transparent"
            className={[
              "text-typography-font-size-md font-sans",
              raised ? "h-[16px]" : "h-full",
              blocked ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
            ].join(" ")}
            // Native 3.0.7 does not parse includeFontPadding.
            style={[{ padding: 0, includeFontPadding: false }, inputStyle]}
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
          />
        </View>
      </View>
      {message ? (
        <Text
          accessibilityLiveRegion={invalid ? "polite" : "none"}
          className={
            blocked
              ? "text-typography-font-size-xs text-semantic-fg-disabled font-sans"
              : invalid
                ? "text-typography-font-size-xs text-semantic-fg-error font-sans"
                : "text-typography-font-size-xs text-semantic-fg-muted font-sans"
          }
          // Native 3.0.7 drops leading classes.
          style={{ lineHeight: 18 }}
        >
          {message}
        </Text>
      ) : null}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerOpen(false)}
        onDismiss={focusSelector}
      >
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={() => setPickerOpen(false)}
          style={{ flex: 1, justifyContent: "center", padding: 24 }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss country selection"
            onPress={() => setPickerOpen(false)}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: "rgba(0, 0, 0, 0.4)",
            }}
          />
          <View
            className="bg-semantic-bg-canvas"
            style={{
              maxHeight: "80%",
              borderRadius: 16,
              padding: 16,
              gap: 12,
            }}
          >
            <Text
              accessibilityRole="header"
              className={
                blocked ? "text-semantic-fg-disabled" : "text-semantic-fg-base"
              }
              style={{
                fontFamily,
                fontSize: 18,
                lineHeight: 26,
                fontWeight: "600",
              }}
            >
              {countryPickerTitle}
            </Text>
            <ScrollView
              style={{ flexShrink: 1 }}
              keyboardShouldPersistTaps="handled"
            >
              <View accessibilityRole="radiogroup">
                {countries.map((option) => {
                  const selected = option.code === country?.code;
                  const optionFlag = countryFlag(option.code);
                  return (
                    <Pressable
                      key={option.code}
                      accessibilityRole="radio"
                      accessibilityLabel={`${option.name} ${option.dialCode}`}
                      accessibilityState={{ checked: selected }}
                      onPress={() => {
                        if (blocked) return;
                        if (countryCode === undefined)
                          setSelectedCode(option.code);
                        setPickerOpen(false);
                        if (!selected) onCountryChange?.(option);
                      }}
                      className={[
                        "active:bg-semantic-bg-muted",
                        selected
                          ? "bg-semantic-bg-muted"
                          : "bg-semantic-bg-canvas",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      style={{
                        minHeight: 48,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                        padding: 12,
                        borderRadius: 8,
                      }}
                    >
                      {option.flag ? (
                        <Image
                          accessible={false}
                          source={option.flag}
                          style={{ width: 20, height: 16 }}
                          resizeMode="contain"
                        />
                      ) : optionFlag ? (
                        <Text
                          accessible={false}
                          style={{
                            fontSize: 20,
                            lineHeight: 24,
                            includeFontPadding: false,
                          }}
                        >
                          {optionFlag}
                        </Text>
                      ) : null}
                      <Text
                        accessible={false}
                        className={
                          blocked
                            ? "text-semantic-fg-disabled"
                            : "text-semantic-fg-base"
                        }
                        style={{
                          flex: 1,
                          fontFamily,
                          fontSize: 16,
                        }}
                      >
                        {option.name}
                      </Text>
                      <Text
                        accessible={false}
                        className={
                          blocked
                            ? "text-semantic-fg-disabled"
                            : "text-semantic-fg-base"
                        }
                        style={{ fontFamily, fontSize: 16 }}
                      >
                        {option.dialCode}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel country selection"
              onPress={() => setPickerOpen(false)}
              className="bg-semantic-bg-canvas active:bg-semantic-bg-muted"
              style={{
                minHeight: 48,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 8,
              }}
            >
              <Text
                className={
                  blocked
                    ? "text-semantic-fg-disabled"
                    : "text-semantic-fg-base"
                }
                style={{ fontFamily, fontSize: 16 }}
              >
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export { PhoneNumberInput };
export type { PhoneCountry, PhoneNumberInputProps, PhoneNumberInputVariant };
