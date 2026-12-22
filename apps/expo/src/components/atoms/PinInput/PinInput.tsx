import type { StyleProp, ViewStyle } from "react-native";
import { useEffect, useRef, useState } from "react";
import { Text, TextInput, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface PinInputProps {
  /** The whole code, with one digit in each cell. */
  value?: string;
  secureTextEntry?: boolean;
  defaultValue?: string;
  isInvalid?: boolean;
  isDisabled?: boolean;
  onChangeText?: (value: string) => void;
  onComplete?: (value: string) => void;
  /** No Figma design yet. A fixed cell count from 1 to 8; defaults to four cells. */
  length?: number;
  /** No Figma design yet. Names each cell as "label, digit n of N". */
  label?: string;
  /** No Figma design yet. Announced once below the cells; also sets the invalid look. */
  errorMessage?: string;
  autoFocus?: boolean;
  onFocus?: (index: number) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function digitsOnly(value: string, length: number) {
  return value.replace(/\D/g, "").slice(0, length);
}

function PinInput({
  value,
  secureTextEntry = true,
  defaultValue = "",
  isInvalid = false,
  isDisabled = false,
  onChangeText,
  onComplete,
  length = 4,
  label = "PIN",
  errorMessage,
  autoFocus = false,
  onFocus,
  style,
  testID,
}: PinInputProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const inputs = useRef<(TextInput | null)[]>([]);
  const count = Math.max(1, Math.min(8, Math.trunc(length) || 4));
  const code = digitsOnly(value ?? internalValue, count);
  // Each cell reserves the 50 root of the design; the 48 circle sits centered in it.
  const cellSize = getTokenValue("size/lg") + getTokenValue("stroke/stroke-2");
  const gap =
    availableWidth && count > 1
      ? Math.min(
          getTokenValue("spacing/space-4"),
          Math.max(
            getTokenValue("spacing/space-1"),
            (availableWidth - count * cellSize) / (count - 1),
          ),
        )
      : getTokenValue("spacing/space-4");
  const disabled = isDisabled;
  const invalid = isInvalid || Boolean(errorMessage);

  useEffect(() => {
    if (focusedIndex === null) return;
    if (disabled) {
      inputs.current[focusedIndex]?.blur();
    } else if (focusedIndex > Math.min(code.length, count - 1)) {
      inputs.current[Math.min(code.length, count - 1)]?.focus();
    } else if (code[focusedIndex]) {
      // Select after the native value commits so typing replaces a filled cell.
      inputs.current[focusedIndex]?.setNativeProps({
        selection: { start: 0, end: 1 },
      });
    }
  }, [code, count, disabled, focusedIndex]);

  const publish = (nextValue: string) => {
    if (disabled || nextValue === code) return;
    if (value === undefined) setInternalValue(nextValue);
    onChangeText?.(nextValue);
    if (nextValue.length === count) onComplete?.(nextValue);
  };

  const focusCell = (index: number) => {
    inputs.current[index]?.focus();
  };

  const changeCell = (index: number, text: string) => {
    if (disabled) return;
    const digits = digitsOnly(text, count);
    if (text && !digits) return;
    if (!digits) {
      publish(code.slice(0, index) + code.slice(index + 1));
      return;
    }
    const start = digits.length === count ? 0 : Math.min(index, code.length);
    const nextValue = (
      code.slice(0, start) +
      digits +
      code.slice(start + digits.length)
    ).slice(0, count);
    publish(nextValue);
    focusCell(Math.min(start + digits.length, count - 1));
  };

  return (
    <View
      style={style}
      testID={testID}
      onLayout={({ nativeEvent }) =>
        setAvailableWidth(nativeEvent.layout.width)
      }
    >
      <View
        className="flex-row flex-wrap justify-center"
        // The gap shrinks with the measured row width so all cells fit.
        style={{ gap }}
      >
        {Array.from({ length: count }, (_, index) => {
          const focused = !disabled && focusedIndex === index;
          const hovered = !disabled && hoveredIndex === index;

          return (
            <View
              key={index}
              className="size-[50px] items-center justify-center"
            >
              <TextInput
                ref={(input) => {
                  inputs.current[index] = input;
                }}
                accessibilityLabel={`${label}, digit ${index + 1} of ${count}`}
                // React Native 0.86 has no invalid state; the message is announced once below.
                accessibilityHint={invalid && !disabled ? "Invalid" : undefined}
                accessibilityState={{ disabled }}
                value={code[index] ?? ""}
                editable={!disabled}
                autoFocus={
                  autoFocus && index === Math.min(code.length, count - 1)
                }
                autoComplete={index === 0 ? "one-time-code" : "off"}
                keyboardType="number-pad"
                inputMode="numeric"
                // react-native-css 3.0.7 crashes when mapping a text-align utility to this native prop.
                textAlign="center"
                secureTextEntry={secureTextEntry}
                selectTextOnFocus
                caretHidden
                autoCorrect={false}
                textContentType={index === 0 ? "oneTimeCode" : "none"}
                underlineColorAndroid="transparent"
                selectionColor={getTokenValue(
                  "semantic/bg/interactive-primary",
                  mode,
                )}
                selectionHandleColor={getTokenValue(
                  "semantic/accent/moderate",
                  mode,
                )}
                onChangeText={(text) => changeCell(index, text)}
                onKeyPress={({ nativeEvent }) => {
                  if (
                    !disabled &&
                    nativeEvent.key === "Backspace" &&
                    !code[index] &&
                    index > 0
                  ) {
                    publish(code.slice(0, index - 1) + code.slice(index));
                    focusCell(index - 1);
                  }
                }}
                onFocus={() => {
                  if (disabled) return;
                  if (index > code.length) {
                    focusCell(code.length);
                    return;
                  }
                  setFocusedIndex(index);
                  onFocus?.(index);
                }}
                onBlur={() => setFocusedIndex(null)}
                onPointerEnter={() => setHoveredIndex(index)}
                onPointerLeave={() => setHoveredIndex(null)}
                className={[
                  "size-size-lg rounded-corner-radius-full p-0",
                  // Literal widths: the stroke tokens resolve to 0 in dark mode.
                  focused ? "border-2" : "border",
                  disabled
                    ? "border-semantic-border-disabled"
                    : invalid
                      ? "border-semantic-border-error"
                      : focused
                        ? "border-semantic-accent-moderate"
                        : hovered || code[index]
                          ? "border-semantic-border-muted"
                          : "border-semantic-border-subtle",
                  disabled
                    ? "bg-semantic-bg-disabled"
                    : invalid
                      ? "bg-semantic-bg-error"
                      : "bg-semantic-bg-canvas",
                  disabled
                    ? "text-semantic-fg-disabled"
                    : invalid
                      ? "text-semantic-fg-error"
                      : "text-semantic-fg-base",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  fontFamily: getTokenValue("typography/font-family/primary"),
                  fontSize: getTokenValue("typography/font-size/lg"),
                  fontWeight: "400",
                  // react-native-css 3.0.7 drops leading classes; label/lg-regular is 100%.
                  lineHeight: getTokenValue("typography/font-size/lg"),
                  includeFontPadding: false,
                  textAlignVertical: "center",
                  boxShadow: focused
                    ? `0px 0px 0px ${getTokenValue("stroke/stroke-4")}px rgba(114, 87, 255, 0.3)`
                    : undefined,
                }}
              />
            </View>
          );
        })}
      </View>
      {errorMessage ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-error"
          style={{
            marginTop: getTokenValue("spacing/space-2"),
            fontFamily: getTokenValue("typography/font-family/primary"),
            fontSize: getTokenValue("typography/font-size/sm"),
          }}
        >
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}

export { PinInput };
export type { PinInputProps };
