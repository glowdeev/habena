import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { SegmentedControl } from "./SegmentedControl";

const options = [
  { value: "all", label: "All" },
  { value: "nearby", label: "Nearby" },
  { value: "saved", label: "Saved" },
];

it("selects a segment in a controlled view", async () => {
  function Filter() {
    const [value, setValue] = useState("all");
    return (
      <SegmentedControl
        options={options}
        value={value}
        onValueChange={setValue}
      />
    );
  }
  await render(<Filter />);
  await fireEvent.press(screen.getByRole("tab", { name: "Nearby" }));
  expect(screen.getByRole("tab", { name: "Nearby" })).toBeSelected();
  expect(screen.getByRole("tab", { name: "All" })).not.toBeSelected();
});

it("ignores the selected segment", async () => {
  const onValueChange = jest.fn();
  await render(
    <SegmentedControl
      options={options}
      value="all"
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(screen.getByRole("tab", { name: "All" }));
  expect(onValueChange).not.toHaveBeenCalled();
});

it("names the tab list", async () => {
  await render(
    <SegmentedControl
      accessibilityLabel="Filter events"
      options={options}
      value="all"
    />,
  );
  expect(screen.getByLabelText("Filter events")).toBeOnTheScreen();
});

it("preserves controlled selection until the parent accepts a change", async () => {
  const onValueChange = jest.fn();
  await render(
    <SegmentedControl
      options={options}
      value="all"
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(screen.getByRole("tab", { name: "Nearby" }));
  expect(onValueChange).toHaveBeenCalledWith("nearby");
  expect(screen.getByRole("tab", { name: "All" })).toBeSelected();
});

it("handles empty options", async () => {
  await render(<SegmentedControl options={[]} value="" />);
  expect(screen.queryByRole("tab")).toBeNull();
  expect(screen.queryByRole("tablist")).toBeNull();
});
