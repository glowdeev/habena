import type {
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from "react-native";
import { useRef, useState } from "react";
import { Pressable, TextInput, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import {
  IconOutlineCancel,
  IconOutlineChevronLeft,
  IconOutlineMediaDeviceMicrophone,
  IconOutlineSearch,
} from "../../icons";

// "contained" is SearchBarHasContainer and "plain" is SearchBarNoContainer.
// "compact": No Figma design yet.
type SearchBarVariant = "contained" | "plain" | "compact";

interface SearchBarProps extends Omit<TextInputProps, "style" | "multiline"> {
  variant?: SearchBarVariant;
  /** Shows the voice search button at rest. */
  hasVoiceSearch?: boolean;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  onSearch?: (query: string) => void;
  onClear?: () => void;
  onBack?: () => void;
  onVoiceSearch?: () => void;
  clearLabel?: string;
  backLabel?: string;
  voiceLabel?: string;
  submitLabel?: string;
}

function SearchBar({
  variant = "contained",
  hasVoiceSearch = true,
  value,
  defaultValue = "",
  placeholder = "Search",
  accessibilityLabel = placeholder,
  accessibilityState,
  editable = true,
  readOnly = false,
  autoFocus = false,
  autoCorrect = false,
  autoCapitalize = "none",
  className,
  style,
  inputStyle,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  onSearch,
  onClear,
  onBack,
  onVoiceSearch,
  clearLabel = "Clear search",
  backLabel = "Back from search",
  voiceLabel = "Voice search",
  submitLabel = "Submit search",
  ...props
}: SearchBarProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [query, setQuery] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const text = value ?? query;
  const filled = text.length > 0;
  const active = focused || filled;
  const compact = variant === "compact";
  const contained = variant === "contained";
  const plain = variant === "plain";
  const blocked =
    !editable || readOnly || accessibilityState?.disabled === true;
  const base = getTokenValue(
    blocked ? "semantic/fg/disabled" : "semantic/fg/base",
    mode,
  );
  const subtle = getTokenValue(
    blocked ? "semantic/fg/disabled" : "semantic/fg/subtle",
    mode,
  );
  const muted = getTokenValue(
    blocked ? "semantic/fg/disabled" : "semantic/fg/muted",
    mode,
  );
  const showBack = !compact && active;
  const showVoice = hasVoiceSearch && !active;

  function changeText(next: string) {
    if (blocked) return;
    if (value === undefined) setQuery(next);
    onChangeText?.(next);
  }

  function goBack() {
    if (blocked) return;
    inputRef.current?.blur();
    setFocused(false);
    onBack?.();
  }

  const backButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={backLabel}
      accessibilityState={{ disabled: blocked }}
      disabled={blocked}
      hitSlop={plain ? 12 : 8}
      onPress={goBack}
    >
      <IconOutlineChevronLeft
        accessible={false}
        size={getTokenValue(plain ? "size/xs" : "size/sm")}
        color={plain ? base : subtle}
      />
    </Pressable>
  );

  return (
    <View
      className={[
        "w-full flex-row items-center",
        contained && active ? "gap-space-4" : "",
        plain ? "h-size-lg px-space-4 rounded-corner-radius-md" : "",
        compact ? "gap-space-4" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {contained && showBack && backButton}
      <View
        className={[
          "min-w-0 flex-1 flex-row items-center",
          contained
            ? [
                "h-size-lg px-space-4 rounded-corner-radius-full overflow-hidden",
                active ? "gap-space-4" : "gap-[14px]",
                blocked ? "bg-semantic-bg-disabled" : "bg-semantic-bg-subtle",
              ].join(" ")
            : "",
          plain ? "gap-space-4" : "",
          compact
            ? [
                "px-space-3 gap-space-2 rounded-corner-radius-full border-stroke border-semantic-border-subtle min-h-space-10",
                blocked ? "bg-semantic-bg-disabled" : "bg-semantic-bg-surface",
              ].join(" ")
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {plain && showBack ? (
          backButton
        ) : compact ? null : (
          <IconOutlineSearch
            accessible={false}
            size={contained ? 20 : getTokenValue("size/xs")}
            color={base}
          />
        )}
        <TextInput
          {...props}
          ref={inputRef}
          accessibilityRole="search"
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ ...accessibilityState, disabled: blocked }}
          value={text}
          placeholder={placeholder}
          placeholderTextColor={subtle}
          selectionColor={base}
          autoFocus={autoFocus && !blocked}
          autoCorrect={autoCorrect}
          autoCapitalize={autoCapitalize}
          editable={!blocked}
          multiline={false}
          returnKeyType="search"
          underlineColorAndroid="transparent"
          onChangeText={changeText}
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
            if (blocked) return;
            onSearch?.(event.nativeEvent.text);
            onSubmitEditing?.(event);
          }}
          className={[
            "font-typography-font-weight-regular min-w-0 flex-1 self-stretch p-0 font-sans",
            compact
              ? "text-typography-font-size-sm min-h-[38px]"
              : "text-typography-font-size-md",
            blocked ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
          ].join(" ")}
          // includeFontPadding is Android-only and has no NativeWind utility.
          style={[{ includeFontPadding: false }, inputStyle]}
        />
        {filled ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={clearLabel}
            accessibilityState={{ disabled: blocked }}
            disabled={blocked}
            hitSlop={16}
            onPress={() => {
              if (blocked) return;
              changeText("");
              onClear?.();
              inputRef.current?.focus();
            }}
          >
            <IconOutlineCancel
              accessible={false}
              size={getTokenValue("size/2xs")}
              color={muted}
            />
          </Pressable>
        ) : showVoice ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={voiceLabel}
            accessibilityState={{ disabled: blocked }}
            disabled={blocked}
            hitSlop={12}
            onPress={blocked ? undefined : onVoiceSearch}
          >
            <IconOutlineMediaDeviceMicrophone
              accessible={false}
              size={getTokenValue("size/xs")}
              color={muted}
            />
          </Pressable>
        ) : null}
        {compact && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={onSearch ? submitLabel : "Focus search"}
            accessibilityState={{ disabled: blocked }}
            disabled={blocked}
            hitSlop={12}
            onPress={() => {
              if (blocked) return;
              if (onSearch) onSearch(text);
              else inputRef.current?.focus();
            }}
          >
            <IconOutlineSearch
              accessible={false}
              size={getTokenValue("size/xs")}
              color={base}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export { SearchBar };
export type { SearchBarProps, SearchBarVariant };
