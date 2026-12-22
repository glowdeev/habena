import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { action } from "storybook/actions";

import { PinInput } from "./PinInput";

const meta = {
  title: "Atoms/PinInput",
  component: PinInput,
  args: {
    label: "PIN",
    length: 4,
    isDisabled: false,
    isInvalid: false,
    onChangeText: action("onChangeText"),
    onComplete: action("onComplete"),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.defaultValue ?? "");
    const [focus, setFocus] = useState<number | null>(null);
    const [completions, setCompletions] = useState(0);
    const [lastCode, setLastCode] = useState("");

    return (
      <View className="gap-space-4">
        <Text className="text-semantic-fg-base font-sans">
          Enter your {args.length}-digit code
        </Text>
        <PinInput
          {...args}
          value={value}
          onChangeText={(next) => {
            setValue(next);
            args.onChangeText?.(next);
          }}
          onFocus={(index) => setFocus(index + 1)}
          onComplete={(code) => {
            setCompletions((count) => count + 1);
            setLastCode(code);
            args.onComplete?.(code);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Entered digits: {value.length} of {args.length}
          {"\n"}Focus: {focus ?? "none"}
          {"\n"}Completion count: {completions}
          {"\n"}Last completed code: {lastCode || "none"}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear PIN"
          onPress={() => {
            setValue("");
            setCompletions(0);
            setLastCode("");
          }}
          className="p-space-3 bg-semantic-bg-muted self-start"
        >
          <Text className="text-semantic-fg-base font-sans">Clear PIN</Text>
        </Pressable>
      </View>
    );
  },
} satisfies Meta<typeof PinInput>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};
const Filled: Story = { args: { defaultValue: "1234" } };
const VerificationCode: Story = {
  args: { defaultValue: "3715", secureTextEntry: false },
};
// Hover is a runtime pointer state; hover a cell in a pointer-enabled preview.
const Focused: Story = { args: { defaultValue: "12", autoFocus: true } };
const Error: Story = {
  args: {
    defaultValue: "1234",
    isInvalid: true,
    errorMessage: "Incorrect code. Try again.",
  },
};
const Disabled: Story = { args: { isDisabled: true, defaultValue: "1234" } };
const SixDigits: Story = { args: { length: 6 } };
const PasteAndValidate: Story = {
  render: function Render(args) {
    const [value, setValue] = useState("");
    const [status, setStatus] = useState("Waiting for four digits");
    const [invalid, setInvalid] = useState(false);
    const [completions, setCompletions] = useState(0);
    const [focus, setFocus] = useState<number | null>(null);

    return (
      <View className="gap-space-4">
        <Text className="text-semantic-fg-base font-sans">
          Copy the sample code, then paste into a PIN cell.
        </Text>
        <TextInput
          accessibilityLabel="Sample code to copy"
          defaultValue="1234"
          selectTextOnFocus
          className="p-space-3 border-stroke border-semantic-border-muted text-semantic-fg-base font-sans"
        />
        <PinInput
          {...args}
          value={value}
          isInvalid={invalid}
          errorMessage={invalid ? "Incorrect code. Try 1234." : undefined}
          onChangeText={(next) => {
            setValue(next);
            setInvalid(false);
            setStatus(next.length < 4 ? "Waiting for four digits" : status);
            args.onChangeText?.(next);
          }}
          onFocus={(index) => setFocus(index + 1)}
          onComplete={(code) => {
            setCompletions((count) => count + 1);
            setInvalid(code !== "1234");
            setStatus(code === "1234" ? "Code accepted" : "Code rejected");
            args.onComplete?.(code);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          {status}
          {"\n"}Entered digits: {value.length} of 4{"\n"}Focus:{" "}
          {focus ?? "none"}
          {"\n"}Completion count: {completions}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear PIN"
          onPress={() => {
            setValue("");
            setInvalid(false);
            setStatus("Waiting for four digits");
            setCompletions(0);
          }}
          className="p-space-3 bg-semantic-bg-muted self-start"
        >
          <Text className="text-semantic-fg-base font-sans">Clear PIN</Text>
        </Pressable>
      </View>
    );
  },
};

export default meta;
export {
  Default,
  Filled,
  VerificationCode,
  Focused,
  Error,
  Disabled,
  SixDigits,
  PasteAndValidate,
};
