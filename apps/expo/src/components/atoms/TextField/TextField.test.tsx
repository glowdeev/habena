import { useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { TextField } from "./TextField";

it("updates controlled text and retains the native input through floating-label changes", async () => {
  function ControlledField() {
    const [value, setValue] = useState("");
    return (
      <TextField
        label="Location"
        variant="floating"
        value={value}
        onChangeText={setValue}
      />
    );
  }
  await render(<ControlledField />);
  const input = screen.getByLabelText("Location");
  await fireEvent.changeText(input, "Quito");
  expect(screen.getByLabelText("Location")).toBe(input);
  expect(input).toHaveDisplayValue("Quito");
  expect(screen.getByText("Location")).toBeVisible();
  await fireEvent.changeText(input, "");
  expect(input).toHaveDisplayValue("");
  expect(screen.queryByText("Location")).toBeNull();
});

it("keeps uncontrolled edits and delivers keyboard submission", async () => {
  const onChangeText = jest.fn();
  const onSubmitEditing = jest.fn();
  await render(
    <TextField
      label="Venue"
      defaultValue="Rock"
      onChangeText={onChangeText}
      onSubmitEditing={onSubmitEditing}
    />,
  );
  const input = screen.getByLabelText("Venue");
  await fireEvent.changeText(input, "Rock Hall");
  expect(input).toHaveDisplayValue("Rock Hall");
  expect(onChangeText).toHaveBeenCalledWith("Rock Hall");
  const event = { nativeEvent: { text: "Rock Hall" } };
  await fireEvent(input, "submitEditing", event);
  expect(onSubmitEditing).toHaveBeenCalledWith(event);
});

it("keeps a controlled value until its parent updates it", async () => {
  const onChangeText = jest.fn();
  const view = await render(
    <TextField label="Venue" value="Rock" onChangeText={onChangeText} />,
  );
  await fireEvent.changeText(screen.getByLabelText("Venue"), "Jazz");
  expect(onChangeText).toHaveBeenCalledWith("Jazz");
  expect(screen.getByLabelText("Venue")).toHaveDisplayValue("Rock");
  await view.rerender(
    <TextField label="Venue" value="New venue" onChangeText={onChangeText} />,
  );
  expect(screen.getByLabelText("Venue")).toHaveDisplayValue("New venue");
});

it("floats an empty label during focus and forwards focus and blur", async () => {
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  await render(
    <TextField
      label="Location"
      variant="floating"
      onFocus={onFocus}
      onBlur={onBlur}
    />,
  );
  const input = screen.getByLabelText("Location");
  await fireEvent(input, "focus", {});
  expect(screen.getByText("Location")).toBeVisible();
  expect(onFocus).toHaveBeenCalledTimes(1);
  await fireEvent(input, "blur", {});
  expect(screen.queryByText("Location")).toBeNull();
  expect(onBlur).toHaveBeenCalledTimes(1);
});

it("shows an example before an empty form field is focused", async () => {
  await render(
    <TextField
      variant="floating"
      label="Code"
      placeholder="Code, for example AB-1234"
      showPlaceholderWhenEmpty
    />,
  );
  expect(
    screen.getByPlaceholderText("Code, for example AB-1234"),
  ).toBeVisible();
  await fireEvent(screen.getByLabelText("Code"), "focus", {});
  expect(screen.getByText("Code")).toBeVisible();
});

it("blocks text, submit and trailing actions when disabled", async () => {
  const onChangeText = jest.fn();
  const onSubmitEditing = jest.fn();
  const onTrailingPress = jest.fn();
  await render(
    <TextField
      isDisabled
      label="Venue"
      defaultValue="Rock"
      trailingIcon="icon"
      onChangeText={onChangeText}
      onSubmitEditing={onSubmitEditing}
      onTrailingPress={onTrailingPress}
      trailingLabel="Choose venue"
    />,
  );
  const input = screen.getByLabelText("Venue");
  expect(input).toBeDisabled();
  await fireEvent.changeText(input, "Changed");
  await fireEvent(input, "submitEditing", {
    nativeEvent: { text: "Changed" },
  });
  await fireEvent.press(screen.getByRole("button", { name: "Choose venue" }));
  expect(input).toHaveDisplayValue("Rock");
  expect(onChangeText).not.toHaveBeenCalled();
  expect(onSubmitEditing).not.toHaveBeenCalled();
  expect(onTrailingPress).not.toHaveBeenCalled();
});

it("provides an independently labeled trailing action", async () => {
  const onTrailingPress = jest.fn();
  await render(
    <TextField
      label="Location"
      leadingIcon="icon"
      trailingIcon="icon"
      onTrailingPress={onTrailingPress}
      trailingLabel="Choose location"
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Choose location" }),
  );
  expect(onTrailingPress).toHaveBeenCalledTimes(1);
});

it("toggles each password independently without editing or submitting its value", async () => {
  const onChangeText = jest.fn();
  const onSubmitEditing = jest.fn();
  await render(
    <>
      <TextField
        label="Password"
        password
        defaultValue="Secret123"
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
      />
      <TextField label="Confirm password" password value="Secret123" />
    </>,
  );
  const password = screen.getByLabelText("Password");
  const confirmation = screen.getByLabelText("Confirm password");
  expect(password).toHaveProp("secureTextEntry", true);
  expect(confirmation).toHaveProp("secureTextEntry", true);
  await fireEvent.press(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveProp("secureTextEntry", false);
  expect(confirmation).toHaveProp("secureTextEntry", true);
  expect(password).toHaveDisplayValue("Secret123");
  await fireEvent.press(screen.getByRole("button", { name: "Hide password" }));
  expect(password).toHaveProp("secureTextEntry", true);
  expect(password).toHaveDisplayValue("Secret123");
  expect(onChangeText).not.toHaveBeenCalled();
  expect(onSubmitEditing).not.toHaveBeenCalled();
});

it("blocks password visibility when disabled", async () => {
  await render(<TextField isDisabled label="Password" password />);
  const toggle = screen.getByRole("button", { name: "Show password" });
  expect(toggle).toBeDisabled();
  await fireEvent.press(toggle);
  expect(screen.getByLabelText("Password")).toHaveProp("secureTextEntry", true);
});

it("preserves native secureTextEntry without adding a password action", async () => {
  await render(<TextField label="Secret" secureTextEntry />);
  expect(screen.getByLabelText("Secret")).toHaveProp("secureTextEntry", true);
  expect(screen.queryByRole("button")).toBeNull();
});

it("shows error text in preference to helper text while invalid", async () => {
  await render(
    <TextField
      label="Email"
      helperText="Your contact address"
      isInvalid
      error="Enter a valid email"
    />,
  );
  expect(screen.getByText("Enter a valid email")).toBeOnTheScreen();
  expect(screen.queryByText("Your contact address")).toBeNull();
  expect(screen.getByLabelText("Email")).toHaveProp(
    "accessibilityHint",
    `${Platform.OS === "ios" ? "Invalid data" : "Error"}, Enter a valid email`,
  );
});

it("hides a decorative skeleton from input and accessibility queries", async () => {
  await render(
    <TextField
      label="Email"
      isSkeleton
      trailingIcon="icon"
      onTrailingPress={jest.fn()}
      helperText="Contact address"
    />,
  );
  expect(screen.queryByLabelText("Email")).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByText("Contact address")).toBeNull();
});

it("keeps helper text and hides the error message while not invalid", async () => {
  await render(
    <TextField
      label="Email"
      helperText="Your contact address"
      error="Enter a valid email"
    />,
  );
  expect(screen.getByText("Your contact address")).toBeOnTheScreen();
  expect(screen.queryByText("Enter a valid email")).toBeNull();
  expect(screen.getByLabelText("Email")).toHaveProp(
    "accessibilityHint",
    "Your contact address",
  );
});

it("announces the invalid state once when it starts and when the error changes", async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, "announceForAccessibility")
    .mockImplementation(() => undefined);
  const view = await render(<TextField label="Email" />);
  expect(announce).not.toHaveBeenCalled();
  await view.rerender(
    <TextField label="Email" isInvalid error="Enter a valid email" />,
  );
  expect(announce).toHaveBeenCalledTimes(1);
  expect(announce).toHaveBeenLastCalledWith(
    expect.stringContaining("Enter a valid email"),
  );
  await view.rerender(
    <TextField label="Email" isInvalid error="Enter a valid email" />,
  );
  expect(announce).toHaveBeenCalledTimes(1);
  await view.rerender(
    <TextField label="Email" isInvalid error="Email is required" />,
  );
  expect(announce).toHaveBeenCalledTimes(2);
  announce.mockRestore();
});

it("does not announce a disabled field as invalid", async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, "announceForAccessibility")
    .mockImplementation(() => undefined);
  const view = await render(<TextField label="Email" isDisabled />);
  await view.rerender(
    <TextField
      label="Email"
      isDisabled
      isInvalid
      error="Enter a valid email"
    />,
  );
  expect(announce).not.toHaveBeenCalled();
  announce.mockRestore();
});

it("draws a decorative trailing icon without a handler as no button", async () => {
  await render(<TextField label="Location" trailingIcon="icon" />);
  expect(screen.queryByRole("button")).toBeNull();
});

it("tints supplied glyphs with the error color while invalid", async () => {
  const renderLeadingIcon = jest.fn(() => null);
  const renderTrailingIcon = jest.fn(() => null);
  await render(
    <TextField
      label="Location"
      variant="floating"
      leadingIcon="icon"
      trailingIcon="icon"
      renderLeadingIcon={renderLeadingIcon}
      renderTrailingIcon={renderTrailingIcon}
      isInvalid
    />,
  );
  const error = getTokenValue("semantic/fg/error", "light");
  expect(renderLeadingIcon).toHaveBeenLastCalledWith({
    size: 24,
    color: error,
  });
  expect(renderTrailingIcon).toHaveBeenLastCalledWith({
    size: 24,
    color: error,
  });
});

it("does not render the icon slots while they are none", async () => {
  const renderLeadingIcon = jest.fn(() => null);
  await render(
    <TextField label="Location" renderLeadingIcon={renderLeadingIcon} />,
  );
  expect(renderLeadingIcon).not.toHaveBeenCalled();
});

it("does not mark a disabled field's hint as invalid", async () => {
  await render(
    <TextField
      label="Email"
      isDisabled
      isInvalid
      error="Enter a valid email"
    />,
  );
  expect(screen.getByLabelText("Email")).toHaveProp(
    "accessibilityHint",
    "Enter a valid email",
  );
});
