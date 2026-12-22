import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Stepper } from "./Stepper";

it("increments and decrements within bounds", async () => {
  function Quantity() {
    const [value, setValue] = useState(0);
    return (
      <Stepper
        accessibilityLabel="Tickets"
        value={value}
        min={0}
        max={1}
        onValueChange={setValue}
      />
    );
  }
  await render(<Quantity />);
  expect(
    screen.getByRole("button", { name: "Decrease Tickets" }),
  ).toBeDisabled();
  await fireEvent.press(
    screen.getByRole("button", { name: "Increase Tickets" }),
  );
  expect(screen.getByText("1")).toBeOnTheScreen();
  expect(
    screen.getByRole("button", { name: "Increase Tickets" }),
  ).toBeDisabled();
  await fireEvent.press(
    screen.getByRole("button", { name: "Decrease Tickets" }),
  );
  expect(screen.getByText("0")).toBeOnTheScreen();
});

it("supports fractional steps and clamps at the maximum", async () => {
  const onValueChange = jest.fn();
  const view = await render(
    <Stepper
      accessibilityLabel="Weight"
      value={0.2}
      step={0.1}
      max={0.35}
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Increase Weight" }),
  );
  expect(onValueChange).toHaveBeenLastCalledWith(0.3);
  await view.rerender(
    <Stepper
      accessibilityLabel="Weight"
      value={0.3}
      step={0.1}
      max={0.35}
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Increase Weight" }),
  );
  expect(onValueChange).toHaveBeenLastCalledWith(0.35);
});

it("blocks disabled and invalid input", async () => {
  const onValueChange = jest.fn();
  const view = await render(
    <Stepper
      accessibilityLabel="Tickets"
      value={1}
      isDisabled
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Increase Tickets" }),
  );
  expect(onValueChange).not.toHaveBeenCalled();
  await view.rerender(
    <Stepper
      accessibilityLabel="Tickets"
      value={1}
      step={0}
      onValueChange={onValueChange}
    />,
  );
  expect(
    screen.getByRole("button", { name: "Increase Tickets" }),
  ).toBeDisabled();
});

it("keeps a controlled value unchanged until its parent updates", async () => {
  const onValueChange = jest.fn();
  await render(
    <Stepper
      accessibilityLabel="Tickets"
      value={2}
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Increase Tickets" }),
  );
  expect(screen.getByText("2")).toBeOnTheScreen();
  expect(onValueChange).toHaveBeenCalledWith(3);
});

it("exposes the current value in the minimal variant", async () => {
  await render(
    <Stepper accessibilityLabel="Tickets" value={2} variant="minimal" />,
  );
  expect(
    screen.getByRole("button", { name: "Increase Tickets" }),
  ).toHaveAccessibilityValue({ now: 2, min: 0 });
  expect(screen.queryByText("2")).toBeNull();
});

it("disables both buttons while isDisabled in every variant", async () => {
  for (const variant of [
    "minimal",
    "outlined",
    "outlinedRoundButton",
    "roundButton",
  ] as const) {
    const view = await render(
      <Stepper
        accessibilityLabel="Tickets"
        value={1}
        variant={variant}
        isDisabled
      />,
    );
    expect(
      screen.getByRole("button", { name: "Decrease Tickets" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Increase Tickets" }),
    ).toBeDisabled();
    await view.unmount();
  }
});

it("reads the value as its own stop except in the round-button form", async () => {
  const view = await render(
    <Stepper accessibilityLabel="Tickets" value={2} variant="outlined" />,
  );
  expect(screen.getByLabelText("Tickets: 2")).toBeOnTheScreen();
  await view.rerender(
    <Stepper accessibilityLabel="Tickets" value={2} variant="roundButton" />,
  );
  expect(screen.getByText("2")).toBeOnTheScreen();
  expect(
    screen.getByRole("button", { name: "Increase Tickets" }),
  ).toHaveAccessibilityValue({ now: 2, min: 0 });
});
