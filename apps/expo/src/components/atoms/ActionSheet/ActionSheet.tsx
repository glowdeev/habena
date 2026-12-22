import { useRef } from "react";
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";

type ActionSheetActionType = "default" | "destructive" | "disabled";
type ActionSheetVariant = "default" | "simple" | "rounded";
type ActionSheetDismissReason = "action" | "cancel" | "backdrop" | "back";

interface ActionSheetAction {
  id: string;
  label: string;
  type?: ActionSheetActionType;
  /** No Figma design yet. Shown only by the rounded variant. */
  icon?: IconComponent;
}

interface ActionSheetProps {
  visible: boolean;
  actions: readonly ActionSheetAction[];
  onSelect: (action: ActionSheetAction) => void;
  /** The caller closes the controlled sheet by setting visible to false. */
  onDismiss: (reason: ActionSheetDismissReason) => void;
  /** Renders the header when set. */
  title?: string;
  /** Shown under the title; needs a title. */
  description?: string;
  showCancel?: boolean;
  cancelLabel?: string;
  /** No Figma design yet for "simple" and "rounded"; "default" is the Figma sheet. */
  variant?: ActionSheetVariant;
}

const labelColor = {
  light: {
    default: "text-[#007AFF]",
    destructive: "text-[#FF3B30]",
    disabled: "text-[#AEAEB2]",
  },
  dark: {
    default: "text-[#0A84FF]",
    destructive: "text-[#FF453A]",
    disabled: "text-[#636366]",
  },
};
const legacyLabelColor = {
  default: "text-semantic-fg-base",
  destructive: "text-semantic-fg-danger",
  disabled: "text-semantic-fg-disabled",
};
const legacyIconToken = {
  default: "semantic/fg/base",
  destructive: "semantic/fg/danger",
  disabled: "semantic/fg/disabled",
} as const;

function ActionSheet({
  visible,
  actions,
  onSelect,
  onDismiss,
  title,
  description,
  showCancel = true,
  cancelLabel = "Cancel",
  variant = "default",
}: ActionSheetProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const firstStop = useRef<View>(null);
  const hasHeader = Boolean(title);
  const headerLabel = description ? `${title}, ${description}` : title;

  function select(action: ActionSheetAction) {
    onSelect(action);
    onDismiss("action");
  }

  function renderSheet() {
    if (variant === "simple")
      return (
        <View className="bg-semantic-bg-surface pt-space-6 gap-space-2 shrink overflow-hidden rounded-t-[16px] pr-[env(safe-area-inset-right)] pb-[calc(env(safe-area-inset-bottom)+16px)] pl-[env(safe-area-inset-left)]">
          <View className="bg-semantic-bg-surface mx-space-4 shrink">
            {hasHeader ? (
              <View
                ref={firstStop}
                accessible
                accessibilityRole="header"
                className="pb-space-2"
              >
                <Text className="text-typography-font-size-xl text-semantic-fg-base font-typography-font-weight-bold font-sans leading-[28.8px]">
                  {title}
                </Text>
              </View>
            ) : null}
            <ScrollView
              className="shrink grow-0"
              bounces={false}
              keyboardShouldPersistTaps="handled"
            >
              {actions.map((action, index) => {
                const type = action.type ?? "default";
                return (
                  <Pressable
                    key={action.id}
                    ref={!hasHeader && index === 0 ? firstStop : undefined}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    accessibilityState={{ disabled: type === "disabled" }}
                    disabled={type === "disabled"}
                    onPress={() => select(action)}
                    className="min-h-size-xl py-space-3 gap-space-4 bg-semantic-bg-surface active:bg-semantic-bg-interactive-primary flex-row items-center"
                  >
                    <Text
                      className={`text-typography-font-size-md py-space-3 flex-1 font-sans leading-[16px] ${legacyLabelColor[type]}`}
                    >
                      {action.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
          {showCancel ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              onPress={() => onDismiss("cancel")}
              className="bg-semantic-bg-surface active:bg-semantic-bg-interactive-primary min-h-size-xl mx-space-4 p-space-4 rounded-corner-radius-full shrink-0 items-center justify-center"
            >
              <Text className="text-typography-font-size-md text-semantic-fg-base font-sans leading-[16px]">
                {cancelLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>
      );

    if (variant === "rounded")
      return (
        <View className="gap-space-2 mr-[calc(env(safe-area-inset-right)+16px)] mb-[calc(env(safe-area-inset-bottom)+12px)] ml-[calc(env(safe-area-inset-left)+16px)] shrink overflow-hidden">
          <View className="bg-semantic-bg-surface shrink">
            {hasHeader ? (
              <View
                ref={firstStop}
                accessible
                accessibilityRole="header"
                className="p-space-4 border-b-semantic-bg-muted border-b-[1px]"
              >
                <Text className="text-typography-font-size-md text-semantic-fg-base font-typography-font-weight-bold text-center font-sans leading-[19.2px]">
                  {title}
                </Text>
              </View>
            ) : null}
            <ScrollView
              className="shrink grow-0"
              bounces={false}
              keyboardShouldPersistTaps="handled"
            >
              {actions.map((action, index) => {
                const type = action.type ?? "default";
                const Icon = action.icon;
                return (
                  <Pressable
                    key={action.id}
                    ref={!hasHeader && index === 0 ? firstStop : undefined}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    accessibilityState={{ disabled: type === "disabled" }}
                    disabled={type === "disabled"}
                    onPress={() => select(action)}
                    className={`min-h-size-xl px-space-4 py-space-3 gap-space-4 bg-semantic-bg-surface active:bg-semantic-bg-interactive-primary border-t-semantic-bg-muted flex-row items-center ${index > 0 ? "border-t-[1px]" : ""}`}
                  >
                    {Icon ? (
                      <View
                        accessible={false}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      >
                        <Icon
                          size={getTokenValue("size/xs")}
                          strokeWidth={1.5}
                          color={getTokenValue(legacyIconToken[type], mode)}
                        />
                      </View>
                    ) : null}
                    <Text
                      className={`text-typography-font-size-md py-space-3 flex-1 text-center font-sans leading-[16px] ${legacyLabelColor[type]}`}
                    >
                      {action.label}
                    </Text>
                    {Icon ? <View className="w-size-xs" /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
          {showCancel ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              onPress={() => onDismiss("cancel")}
              className="bg-semantic-bg-surface active:bg-semantic-bg-interactive-primary min-h-size-xl p-space-4 rounded-corner-radius-full shrink-0 items-center justify-center"
            >
              <Text className="text-typography-font-size-md text-semantic-fg-base font-sans leading-[16px]">
                {cancelLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>
      );

    return (
      <View className="shrink gap-[8px] px-[8px] pb-[max(env(safe-area-inset-bottom),8px)]">
        <View className="shrink overflow-hidden rounded-[14px]">
          <BlurView
            tint={
              mode === "dark" ? "systemMaterialDark" : "systemMaterialLight"
            }
            intensity={100}
            // BlurView is not a React Native core component, so react-native-css gives it no className.
            style={StyleSheet.absoluteFill}
          />
          {hasHeader ? (
            <View
              ref={firstStop}
              accessible
              accessibilityRole="header"
              accessibilityLabel={headerLabel}
              className="gap-[4px] px-[16px] pt-[12px] pb-[12.5px]"
            >
              <Text className="text-center text-[13px] leading-[18px] font-semibold tracking-[-0.4px] text-[#7F7F7F]">
                {title}
              </Text>
              {description ? (
                <Text className="text-center text-[13px] leading-[18px] tracking-[-0.4px] text-[#7F7F7F]">
                  {description}
                </Text>
              ) : null}
            </View>
          ) : null}
          <ScrollView
            className="shrink grow-0"
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            {actions.map((action, index) => {
              const type = action.type ?? "default";
              return (
                <Pressable
                  key={action.id}
                  ref={!hasHeader && index === 0 ? firstStop : undefined}
                  accessibilityRole="button"
                  accessibilityLabel={action.label}
                  accessibilityState={{ disabled: type === "disabled" }}
                  disabled={type === "disabled"}
                  onPress={() => select(action)}
                  className={[
                    "h-[56px] items-center justify-center px-[16px]",
                    hasHeader || index > 0 ? "border-t-[0.3px]" : "",
                    mode === "dark"
                      ? "border-t-[#545458A6]"
                      : "border-t-[#3C3C435C]",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <Text
                    numberOfLines={1}
                    className={`text-center text-[17px] leading-[22px] tracking-[-0.4px] ${labelColor[mode][type]}`}
                  >
                    {action.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        {showCancel ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={cancelLabel}
            onPress={() => onDismiss("cancel")}
            className="h-[56px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] px-[16px]"
          >
            <BlurView
              tint={
                mode === "dark" ? "systemMaterialDark" : "systemMaterialLight"
              }
              intensity={100}
              // BlurView is not a React Native core component, so react-native-css gives it no className.
              style={StyleSheet.absoluteFill}
            />
            <Text
              numberOfLines={1}
              className={`text-center text-[17px] leading-[22px] font-semibold tracking-[-0.4px] ${labelColor[mode].default}`}
            >
              {cancelLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => onDismiss("back")}
      onShow={() => {
        if (firstStop.current)
          AccessibilityInfo.sendAccessibilityEvent(firstStop.current, "focus");
      }}
    >
      {/* Native modals need insets measured against their own full-screen root. */}
      <SafeAreaProvider>
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={() => onDismiss("back")}
          className={`flex-1 justify-end ${variant === "default" ? "pt-[calc(env(safe-area-inset-top)+34px)]" : "pt-[calc(env(safe-area-inset-top)+16px)]"}`}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss actions"
            onPress={() => onDismiss("backdrop")}
            className={`absolute inset-0 ${variant === "default" ? (mode === "dark" ? "bg-[#00000099]" : "bg-[#00000066]") : "bg-semantic-fg-static-dark opacity-50"}`}
          />
          {renderSheet()}
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

export { ActionSheet };
export type {
  ActionSheetAction,
  ActionSheetActionType,
  ActionSheetDismissReason,
  ActionSheetProps,
  ActionSheetVariant,
};
