import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Toggle } from "./Toggle";

it("switches a controlled preference on and off", async () => {
  function Preference() {
    const [isChecked, setIsChecked] = useState(false);
    return (
      <Toggle
        accessibilityLabel="Notifications"
        isChecked={isChecked}
        onValueChange={setIsChecked}
      />
    );
  }
  await render(<Preference />);
  const toggle = () => screen.getByRole("switch", { name: "Notifications" });
  expect(toggle()).not.toBeChecked();
  await fireEvent.press(toggle());
  expect(toggle()).toBeChecked();
  await fireEvent.press(toggle());
  expect(toggle()).not.toBeChecked();
});

it("requests changes without mutating a controlled value", async () => {
  const onValueChange = jest.fn();
  await render(
    <Toggle accessibilityLabel="Notifications" onValueChange={onValueChange} />,
  );
  await fireEvent.press(screen.getByRole("switch"));
  expect(onValueChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("switch")).not.toBeChecked();
});

it.each([false, true])(
  "blocks disabled toggles with value %s",
  async (value) => {
    const onValueChange = jest.fn();
    await render(
      <Toggle
        accessibilityLabel="Notifications"
        isChecked={value}
        isDisabled
        onValueChange={onValueChange}
      />,
    );
    const toggle = screen.getByRole("switch");
    expect(toggle).toBeDisabled();
    await fireEvent.press(toggle);
    expect(onValueChange).not.toHaveBeenCalled();
  },
);

it("hides the skeleton and restores switch semantics when ready", async () => {
  const view = await render(
    <Toggle accessibilityLabel="Notifications" isSkeleton />,
  );
  expect(screen.queryByRole("switch")).toBeNull();
  await view.rerender(<Toggle accessibilityLabel="Notifications" isChecked />);
  expect(screen.getByRole("switch")).toBeChecked();
});

it("defaults to off and reports the change at once", async () => {
  const onValueChange = jest.fn();
  await render(
    <Toggle accessibilityLabel="Wi-Fi" onValueChange={onValueChange} />,
  );
  const toggle = screen.getByRole("switch", { name: "Wi-Fi" });
  expect(toggle).not.toBeChecked();
  await fireEvent.press(toggle);
  expect(onValueChange).toHaveBeenCalledWith(true);
});
