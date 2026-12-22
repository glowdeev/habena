import { useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import type { PhoneCountry } from "./PhoneNumberInput";
import { PhoneNumberInput } from "./PhoneNumberInput";

const countries: PhoneCountry[] = [
  { code: "AU", name: "Australia", dialCode: "+61" },
  { code: "EC", name: "Ecuador", dialCode: "+593" },
];

afterEach(() => {
  jest.restoreAllMocks();
});

it("derives country flags in the trigger and picker without bundled images", async () => {
  await render(<PhoneNumberInput countries={countries} />);
  expect(screen.getByText("🇦🇺")).toBeOnTheScreen();
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  );
  expect(screen.getByText("🇪🇨")).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("radio", { name: "Ecuador +593" }));
  expect(screen.getByText("🇪🇨")).toBeOnTheScreen();
  expect(screen.queryByText("🇦🇺")).toBeNull();
});

it("accepts lowercase country codes and leaves custom flag assets intact", async () => {
  const country = { code: "gb", name: "United Kingdom", dialCode: "+44" };
  const view = await render(<PhoneNumberInput countries={[country]} />);
  expect(screen.getByText("🇬🇧")).toBeOnTheScreen();
  await view.rerender(
    <PhoneNumberInput
      countries={[
        { ...country, flag: { uri: "https://example.com/flag.png" } },
      ]}
    />,
  );
  expect(screen.queryByText("🇬🇧")).toBeNull();
  expect(
    screen.getByRole("button", {
      name: "Country calling code, United Kingdom +44",
    }),
  ).toBeOnTheScreen();
});

it("updates the local phone and calling code independently", async () => {
  function Controlled() {
    const [value, setValue] = useState("");
    const [countryCode, setCountryCode] = useState("AU");
    return (
      <PhoneNumberInput
        countries={countries}
        countryCode={countryCode}
        onCountryChange={(country) => setCountryCode(country.code)}
        value={value}
        onChangeText={setValue}
      />
    );
  }
  await render(<Controlled />);
  await fireEvent.changeText(
    screen.getByLabelText("Mobile number"),
    "212 – 6347905",
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  );
  await fireEvent.press(screen.getByRole("radio", { name: "Ecuador +593" }));
  expect(
    screen.getByRole("button", { name: "Country calling code, Ecuador +593" }),
  ).toBeOnTheScreen();
  expect(screen.getByLabelText("Mobile number")).toHaveDisplayValue(
    "212 – 6347905",
  );
  expect(screen.queryByRole("radio")).toBeNull();
});

it("leaves controlled values with the owner until accepted", async () => {
  const onChangeText = jest.fn();
  const onCountryChange = jest.fn();
  await render(
    <PhoneNumberInput
      countries={countries}
      countryCode="AU"
      value="123"
      onChangeText={onChangeText}
      onCountryChange={onCountryChange}
    />,
  );
  await fireEvent.changeText(
    screen.getByLabelText("Mobile number"),
    "+44 (20) 1234",
  );
  expect(onChangeText).toHaveBeenCalledWith("+44 (20) 1234");
  expect(screen.getByLabelText("Mobile number")).toHaveDisplayValue("123");
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  );
  await fireEvent.press(screen.getByRole("radio", { name: "Ecuador +593" }));
  expect(onCountryChange).toHaveBeenCalledWith(countries[1]);
  expect(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  ).toBeOnTheScreen();
});

it("updates uncontrolled values and preserves input on cancellation", async () => {
  await render(
    <PhoneNumberInput
      countries={countries}
      defaultCountryCode="EC"
      defaultValue="099"
    />,
  );
  await fireEvent.changeText(screen.getByLabelText("Mobile number"), "099 123");
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Ecuador +593" }),
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Cancel country selection" }),
  );
  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.getByLabelText("Mobile number")).toHaveDisplayValue("099 123");
  expect(
    screen.getByRole("button", { name: "Country calling code, Ecuador +593" }),
  ).toBeOnTheScreen();
});

it.each([
  { isDisabled: true },
  { editable: false },
  { readOnly: true },
  { isDisabled: true, isInvalid: true },
  { accessibilityState: { disabled: true } },
])("blocks input and country selection when unavailable: %j", async (props) => {
  const onChangeText = jest.fn();
  const onCountryChange = jest.fn();
  const onSubmitEditing = jest.fn();
  await render(
    <PhoneNumberInput
      {...props}
      countries={countries}
      value="123"
      onChangeText={onChangeText}
      onCountryChange={onCountryChange}
      onSubmitEditing={onSubmitEditing}
    />,
  );
  const input = screen.getByLabelText("Mobile number");
  expect(input).toBeDisabled();
  expect(input).not.toHaveProp("accessibilityHint", expect.anything());
  await fireEvent.changeText(input, "456");
  await fireEvent(input, "submitEditing", { nativeEvent: { text: "123" } });
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  );
  expect(screen.queryByRole("radio")).toBeNull();
  expect(onChangeText).not.toHaveBeenCalled();
  expect(onCountryChange).not.toHaveBeenCalled();
  expect(onSubmitEditing).not.toHaveBeenCalled();
});

it("exposes selected country and dismisses the picker through its backdrop", async () => {
  const onCountryChange = jest.fn();
  await render(
    <PhoneNumberInput
      countries={countries}
      countryCode="AU"
      onCountryChange={onCountryChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  );
  expect(
    screen.getByRole("radio", { name: "Australia +61", checked: true }),
  ).toBeOnTheScreen();
  await fireEvent.press(
    screen.getByRole("button", { name: "Dismiss country selection" }),
  );
  expect(screen.queryByRole("radio")).toBeNull();
  expect(onCountryChange).not.toHaveBeenCalled();
});

it("forwards focus, blur, submit, constraints and error context to the native input", async () => {
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  const onSubmitEditing = jest.fn();
  await render(
    <PhoneNumberInput
      variant="floating"
      error="Check your mobile number"
      maxLength={12}
      onFocus={onFocus}
      onBlur={onBlur}
      onSubmitEditing={onSubmitEditing}
    />,
  );
  const input = screen.getByLabelText("Mobile number");
  expect(input).toHaveProp("keyboardType", "phone-pad");
  expect(input).toHaveProp("maxLength", 12);
  expect(input).toHaveProp(
    "accessibilityHint",
    "Invalid data, Check your mobile number",
  );
  await fireEvent(input, "focus", {});
  await fireEvent(input, "blur", {});
  await fireEvent(input, "submitEditing", { nativeEvent: { text: "" } });
  expect(onFocus).toHaveBeenCalledTimes(1);
  expect(onBlur).toHaveBeenCalledTimes(1);
  expect(onSubmitEditing).toHaveBeenCalledTimes(1);
});

it("keeps an empty country list safe and does not invent a calling code", async () => {
  await render(<PhoneNumberInput countries={[]} />);
  const button = screen.getByRole("button", {
    name: "Choose country calling code",
  });
  expect(button).toBeDisabled();
  await fireEvent.press(button);
  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.getByLabelText("Mobile number")).toBeEnabled();
});

it("makes the skeleton decorative without inputs or country actions", async () => {
  await render(
    <PhoneNumberInput isSkeleton error="Check your mobile number" />,
  );
  expect(screen.queryByLabelText("Mobile number")).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByText("Check your mobile number")).toBeNull();
});

it("closes a picker disabled while open and does not reopen it on re-enable", async () => {
  const view = await render(<PhoneNumberInput countries={countries} />);
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  );
  expect(screen.getAllByRole("radio")).toHaveLength(2);
  await view.rerender(<PhoneNumberInput countries={countries} isDisabled />);
  expect(screen.queryByRole("radio")).toBeNull();
  await view.rerender(<PhoneNumberInput countries={countries} />);
  expect(screen.queryByRole("radio")).toBeNull();
});

it("announces isInvalid once on iOS and keeps the country selector unchanged", async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, "announceForAccessibility")
    .mockImplementation(() => undefined);
  announce.mockClear();
  const view = await render(
    <PhoneNumberInput countries={countries} value="412 34" />,
  );
  expect(screen.getByLabelText("Mobile number")).not.toHaveProp(
    "accessibilityHint",
    expect.anything(),
  );
  await view.rerender(
    <PhoneNumberInput countries={countries} value="412 34" isInvalid />,
  );
  expect(screen.getByLabelText("Mobile number")).toHaveProp(
    "accessibilityHint",
    "Invalid data",
  );
  await view.rerender(
    <PhoneNumberInput
      countries={countries}
      value="412 345"
      isInvalid
      error="Check your mobile number"
    />,
  );
  expect(announce.mock.calls).toEqual([["Invalid data"]]);
  expect(screen.getByText("Check your mobile number")).toHaveProp(
    "accessibilityLiveRegion",
    "polite",
  );
  expect(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  ).not.toHaveProp("accessibilityHint", expect.anything());
});

it("uses an error cue on Android", async () => {
  jest.replaceProperty(Platform, "OS", "android");
  await render(<PhoneNumberInput error="Check your mobile number" />);
  expect(screen.getByLabelText("Mobile number")).toHaveProp(
    "accessibilityHint",
    "Error, Check your mobile number",
  );
});

it("defaults to Australia when the countries include it", async () => {
  await render(
    <PhoneNumberInput
      countries={[countries[1], countries[0]].flatMap((c) => (c ? [c] : []))}
    />,
  );
  expect(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  ).toBeOnTheScreen();
});

it("shows the floating label on the input line without using it as a placeholder", async () => {
  const view = await render(<PhoneNumberInput variant="floating" />);
  const input = screen.getByLabelText("Mobile number");
  expect(input.props.placeholder).toBeUndefined();
  await fireEvent(input, "focus", {});
  expect(screen.getByLabelText("Mobile number")).toHaveProp(
    "placeholder",
    "Placeholder text",
  );
  expect(screen.getByText("Mobile number")).toBeOnTheScreen();
  await view.rerender(<PhoneNumberInput />);
  expect(screen.queryByText("Mobile number")).toBeNull();
  expect(screen.getByLabelText("Mobile number")).toHaveProp(
    "placeholder",
    "Placeholder text",
  );
});

it("groups the country options in a radio group", async () => {
  await render(<PhoneNumberInput countries={countries} />);
  await fireEvent.press(
    screen.getByRole("button", { name: "Country calling code, Australia +61" }),
  );
  expect(screen.getAllByRole("radio")[0]?.parent).toHaveProp(
    "accessibilityRole",
    "radiogroup",
  );
});
