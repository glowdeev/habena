import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import type { SliderValue } from "./Slider";
import { Slider } from "./Slider";

it("adjusts a controlled value with the configured step", async () => {
  function Example() {
    const [value, setValue] = useState<SliderValue>(40);
    return (
      <Slider
        accessibilityLabel="Volume"
        value={value}
        step={5}
        onValueChange={setValue}
      />
    );
  }
  await render(<Example />);
  await fireEvent(
    screen.getByRole("adjustable", { name: "Volume" }),
    "accessibilityAction",
    { nativeEvent: { actionName: "increment" } },
  );
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({
    min: 0,
    max: 100,
    now: 45,
  });
  await fireEvent(screen.getByRole("adjustable"), "accessibilityAction", {
    nativeEvent: { actionName: "decrement" },
  });
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({ now: 40 });
});

it("emits a change without changing controlled input", async () => {
  const onValueChange = jest.fn();
  await render(
    <Slider
      accessibilityLabel="Volume"
      value={50}
      step={10}
      onValueChange={onValueChange}
    />,
  );
  await fireEvent(screen.getByRole("adjustable"), "accessibilityAction", {
    nativeEvent: { actionName: "increment" },
  });
  expect(onValueChange).toHaveBeenCalledWith(60);
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({ now: 50 });
});

it("constrains each range handle to the other handle", async () => {
  const onValueChange = jest.fn();
  await render(
    <Slider
      accessibilityLabel="Budget"
      value={[40, 50]}
      step={10}
      onValueChange={onValueChange}
    />,
  );
  await fireEvent(
    screen.getByRole("adjustable", { name: "Budget, minimum" }),
    "accessibilityAction",
    { nativeEvent: { actionName: "increment" } },
  );
  expect(onValueChange).toHaveBeenLastCalledWith([50, 50]);
  await fireEvent(
    screen.getByRole("adjustable", { name: "Budget, maximum" }),
    "accessibilityAction",
    { nativeEvent: { actionName: "decrement" } },
  );
  expect(onValueChange).toHaveBeenLastCalledWith([40, 40]);
});

it("does not emit changes beyond an endpoint", async () => {
  const onValueChange = jest.fn();
  await render(
    <Slider
      accessibilityLabel="Volume"
      value={100}
      onValueChange={onValueChange}
    />,
  );
  await fireEvent(screen.getByRole("adjustable"), "accessibilityAction", {
    nativeEvent: { actionName: "increment" },
  });
  expect(onValueChange).not.toHaveBeenCalled();
});

it("ignores input while isDisabled", async () => {
  const onValueChange = jest.fn();
  const onSlidingStart = jest.fn();
  await render(
    <Slider
      accessibilityLabel="Volume"
      value={50}
      isDisabled
      onValueChange={onValueChange}
      onSlidingStart={onSlidingStart}
    />,
  );
  const slider = screen.getByRole("adjustable");
  expect(slider).toBeDisabled();
  await fireEvent(slider, "accessibilityAction", {
    nativeEvent: { actionName: "increment" },
  });
  await fireEvent(slider, "responderGrant", {
    nativeEvent: { locationX: 100 },
  });
  expect(onValueChange).not.toHaveBeenCalled();
  expect(onSlidingStart).not.toHaveBeenCalled();
});

it("disables both range knobs while isDisabled", async () => {
  await render(
    <Slider accessibilityLabel="Budget" value={[20, 80]} isDisabled />,
  );
  expect(
    screen.getByRole("adjustable", { name: "Budget, minimum" }),
  ).toBeDisabled();
  expect(
    screen.getByRole("adjustable", { name: "Budget, maximum" }),
  ).toBeDisabled();
});

it("clamps invalid and reversed range values for accessibility", async () => {
  await render(
    <Slider
      accessibilityLabel="Budget"
      value={[200, -10]}
      minimumValue={10}
      maximumValue={90}
    />,
  );
  expect(
    screen.getByRole("adjustable", { name: "Budget, minimum" }),
  ).toHaveAccessibilityValue({ min: 10, max: 90, now: 10 });
  expect(
    screen.getByRole("adjustable", { name: "Budget, maximum" }),
  ).toHaveAccessibilityValue({ min: 10, max: 90, now: 90 });
});

it("disables a fixed interval and normalizes non-finite values", async () => {
  await render(
    <Slider
      accessibilityLabel="Volume"
      value={NaN}
      minimumValue={20}
      maximumValue={10}
    />,
  );
  expect(screen.getByRole("adjustable")).toBeDisabled();
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({
    min: 20,
    max: 20,
    now: 20,
  });
});

it("snaps touch movement and completes with the latest value", async () => {
  const onValueChange = jest.fn();
  const onSlidingStart = jest.fn();
  const onSlidingComplete = jest.fn();
  await render(
    <Slider
      accessibilityLabel="Volume"
      value={20}
      step={10}
      onValueChange={onValueChange}
      onSlidingStart={onSlidingStart}
      onSlidingComplete={onSlidingComplete}
    />,
  );
  const slider = screen.getByRole("adjustable");
  await fireEvent(slider, "layout", {
    nativeEvent: { layout: { width: 200 } },
  });
  await fireEvent(slider, "responderGrant", { nativeEvent: { locationX: 91 } });
  expect(onSlidingStart).toHaveBeenCalledWith(20);
  expect(onValueChange).toHaveBeenLastCalledWith(50);
  await fireEvent(slider, "responderMove", { nativeEvent: { locationX: 150 } });
  expect(onValueChange).toHaveBeenLastCalledWith(80);
  await fireEvent(slider, "responderRelease");
  expect(onSlidingComplete).toHaveBeenCalledWith(80);
});

it("drags the nearest range handle and prevents crossing", async () => {
  const onValueChange = jest.fn();
  const onSlidingComplete = jest.fn();
  await render(
    <Slider
      accessibilityLabel="Budget"
      value={[20, 80]}
      onValueChange={onValueChange}
      onSlidingComplete={onSlidingComplete}
    />,
  );
  const handle = screen.getByRole("adjustable", { name: "Budget, maximum" });
  await fireEvent(handle, "layout", {
    nativeEvent: { layout: { width: 200 } },
  });
  await fireEvent(handle, "responderGrant", {
    nativeEvent: { locationX: 170 },
  });
  expect(onValueChange).toHaveBeenLastCalledWith([20, 85]);
  await fireEvent(handle, "responderMove", { nativeEvent: { locationX: -20 } });
  expect(onValueChange).toHaveBeenLastCalledWith([20, 20]);
  await fireEvent(handle, "responderRelease");
  expect(onSlidingComplete).toHaveBeenCalledWith([20, 20]);
});

it("can expand a collapsed range toward either side", async () => {
  const onValueChange = jest.fn();
  await render(
    <Slider
      accessibilityLabel="Budget"
      value={[50, 50]}
      onValueChange={onValueChange}
    />,
  );
  const handle = screen.getByRole("adjustable", { name: "Budget, minimum" });
  await fireEvent(handle, "layout", {
    nativeEvent: { layout: { width: 200 } },
  });
  await fireEvent(handle, "responderGrant", {
    nativeEvent: { locationX: 160 },
  });
  expect(onValueChange).toHaveBeenLastCalledWith([50, 80]);
  await fireEvent(handle, "responderRelease");
  await fireEvent(handle, "responderGrant", { nativeEvent: { locationX: 40 } });
  expect(onValueChange).toHaveBeenLastCalledWith([20, 50]);
});
