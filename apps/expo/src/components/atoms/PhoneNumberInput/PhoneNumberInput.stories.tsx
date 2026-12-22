import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import type { PhoneCountry } from "./PhoneNumberInput";
import { PhoneNumberInput } from "./PhoneNumberInput";

const countries: readonly PhoneCountry[] = [
  { code: "AU", name: "Australia", dialCode: "+61" },
  { code: "EC", name: "Ecuador", dialCode: "+593" },
  { code: "GB", name: "United Kingdom", dialCode: "+44" },
  { code: "US", name: "United States", dialCode: "+1" },
];

const meta = {
  title: "Atoms/PhoneNumberInput",
  component: PhoneNumberInput,
  args: {
    countries,
    defaultCountryCode: "AU",
    onChangeText: action("onChangeText"),
    onCountryChange: action("onCountryChange"),
    onFocus: action("onFocus"),
    onBlur: action("onBlur"),
    onSubmitEditing: action("onSubmitEditing"),
  },
  argTypes: {
    variant: { control: "select", options: ["standard", "floating"] },
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value ?? args.defaultValue ?? "");
    const [countryCode, setCountryCode] = useState(
      args.countryCode ?? args.defaultCountryCode ?? "AU",
    );
    const [edits, setEdits] = useState(0);
    const [countryChanges, setCountryChanges] = useState(0);
    const [lastEvent, setLastEvent] = useState("Ready");
    return (
      <View className="gap-space-4 w-full">
        <PhoneNumberInput
          {...args}
          value={value}
          countryCode={countryCode}
          onChangeText={(next) => {
            setValue(next);
            setEdits((count) => count + 1);
            args.onChangeText?.(next);
          }}
          onCountryChange={(country) => {
            setCountryCode(country.code);
            setCountryChanges((count) => count + 1);
            args.onCountryChange?.(country);
          }}
          onFocus={(event) => {
            setLastEvent("Focused");
            args.onFocus?.(event);
          }}
          onBlur={(event) => {
            setLastEvent("Blurred");
            args.onBlur?.(event);
          }}
          onSubmitEditing={(event) => {
            setLastEvent(`Submitted: ${event.nativeEvent.text}`);
            args.onSubmitEditing?.(event);
          }}
        />
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          Country: {countryCode}; Value: {value || "(empty)"}
        </Text>
        <Text className="text-semantic-fg-base font-sans">
          Edits: {edits}; Country changes: {countryChanges}
        </Text>
        <Text className="text-semantic-fg-base font-sans">{lastEvent}</Text>
      </View>
    );
  },
} satisfies Meta<typeof PhoneNumberInput>;

type Story = StoryObj<typeof meta>;

// Hover and Focus are runtime states: hover with a pointer or focus the input to see them.
const Standard: Story = {};
const StandardFilled: Story = { args: { defaultValue: "412 345 678" } };
const StandardInvalid: Story = {
  args: {
    defaultValue: "412 34",
    isInvalid: true,
    error: "Check your mobile number",
  },
};
const StandardDisabled: Story = {
  args: { isDisabled: true, placeholder: "Mobile number" },
};
const StandardSkeleton: Story = { args: { isSkeleton: true } };
const Floating: Story = {
  args: { variant: "floating" },
};
const FloatingFilled: Story = {
  args: { variant: "floating", defaultValue: "412 345 678" },
};
const FloatingInvalid: Story = {
  args: {
    variant: "floating",
    defaultValue: "412 34",
    isInvalid: true,
    error: "Check your mobile number",
  },
};
const FloatingDisabled: Story = {
  args: { variant: "floating", isDisabled: true },
};
const FloatingSkeleton: Story = {
  args: { variant: "floating", isSkeleton: true },
};
const HelperText: Story = {
  args: { helperText: "We text a code to this number" },
};
const CountrySelection: Story = {
  args: { variant: "floating", defaultValue: "099 123 4567" },
};
const LongCountryList: Story = {
  args: {
    countries: [
      ...countries,
      { code: "AR", name: "Argentina", dialCode: "+54" },
      { code: "BR", name: "Brazil", dialCode: "+55" },
      { code: "CA", name: "Canada", dialCode: "+1" },
      { code: "CL", name: "Chile", dialCode: "+56" },
      { code: "CO", name: "Colombia", dialCode: "+57" },
      { code: "DE", name: "Germany", dialCode: "+49" },
      { code: "ES", name: "Spain", dialCode: "+34" },
      { code: "FR", name: "France", dialCode: "+33" },
      { code: "IN", name: "India", dialCode: "+91" },
      { code: "JP", name: "Japan", dialCode: "+81" },
      { code: "MX", name: "Mexico", dialCode: "+52" },
      { code: "NZ", name: "New Zealand", dialCode: "+64" },
      { code: "PE", name: "Peru", dialCode: "+51" },
    ],
  },
};
const EmptyCountries: Story = { args: { countries: [] } };
const LongValue: Story = {
  args: {
    variant: "floating",
    label: "Contact mobile number for ticket delivery",
    defaultValue: "123456789012345678901234567890",
  },
};

export default meta;
export {
  Standard,
  StandardFilled,
  StandardInvalid,
  StandardDisabled,
  StandardSkeleton,
  Floating,
  FloatingFilled,
  FloatingInvalid,
  FloatingDisabled,
  FloatingSkeleton,
  HelperText,
  CountrySelection,
  LongCountryList,
  EmptyCountries,
  LongValue,
};
