import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { RadioButton } from "./RadioButton";

it("selects one option without deselecting the current choice", async () => {
  const onSelect = jest.fn();
  function Choices() {
    const [selected, setSelected] = useState("general");
    return (
      <>
        {["general", "vip"].map((option) => (
          <RadioButton
            key={option}
            accessibilityLabel={option}
            isChecked={selected === option}
            onSelect={() => {
              onSelect(option);
              setSelected(option);
            }}
          />
        ))}
      </>
    );
  }
  await render(<Choices />);
  await fireEvent.press(screen.getByRole("radio", { name: "vip" }));
  expect(screen.getByRole("radio", { name: "vip" })).toBeChecked();
  expect(screen.getByRole("radio", { name: "general" })).not.toBeChecked();
  await fireEvent.press(screen.getByRole("radio", { name: "vip" }));
  expect(onSelect.mock.calls).toEqual([["vip"]]);
});

it("waits for the caller to update controlled selection", async () => {
  const onSelect = jest.fn();
  const view = await render(
    <RadioButton accessibilityLabel="VIP" onSelect={onSelect} />,
  );
  await fireEvent.press(screen.getByRole("radio", { name: "VIP" }));
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("radio", { name: "VIP" })).not.toBeChecked();
  await view.rerender(<RadioButton accessibilityLabel="VIP" isChecked />);
  expect(screen.getByRole("radio", { name: "VIP" })).toBeChecked();
});

it.each([false, true])(
  "keeps a disabled option reachable but blocks selection (checked %s)",
  async (isChecked) => {
    const onSelect = jest.fn();
    await render(
      <RadioButton
        accessibilityLabel="Sold out"
        isChecked={isChecked}
        isDisabled
        onSelect={onSelect}
      />,
    );
    const radio = screen.getByRole("radio", { name: "Sold out" });
    expect(radio).toBeDisabled();
    await fireEvent.press(radio);
    expect(onSelect).not.toHaveBeenCalled();
  },
);

it("announces invalid while the option stays selectable", async () => {
  const onSelect = jest.fn();
  await render(
    <RadioButton
      accessibilityLabel="Standard delivery"
      accessibilityHint="Choose a delivery option"
      isInvalid
      onSelect={onSelect}
    />,
  );
  const radio = screen.getByRole("radio", { name: "Standard delivery" });
  expect(radio.props.accessibilityHint).toBe(
    "Invalid, Choose a delivery option",
  );
  await fireEvent.press(radio);
  expect(onSelect).toHaveBeenCalledTimes(1);
});

it("hides the decorative skeleton until the control is ready", async () => {
  const view = await render(
    <RadioButton accessibilityLabel="VIP" isSkeleton />,
  );
  expect(screen.queryByRole("radio")).toBeNull();
  await view.rerender(<RadioButton accessibilityLabel="VIP" />);
  expect(screen.getByRole("radio", { name: "VIP" })).toBeEnabled();
});
