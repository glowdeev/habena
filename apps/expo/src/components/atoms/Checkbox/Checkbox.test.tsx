import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Checkbox } from "./Checkbox";

it("toggles a controlled selection and reports each change", async () => {
  const onCheckedChange = jest.fn();
  function Example() {
    const [isChecked, setIsChecked] = useState(false);
    return (
      <Checkbox
        accessibilityLabel="Send concert updates"
        isChecked={isChecked}
        onCheckedChange={(next) => {
          setIsChecked(next);
          onCheckedChange(next);
        }}
      />
    );
  }
  await render(<Example />);
  const checkbox = () =>
    screen.getByRole("checkbox", { name: "Send concert updates" });

  expect(checkbox()).not.toBeChecked();
  await fireEvent.press(checkbox());
  expect(checkbox()).toBeChecked();
  await fireEvent.press(checkbox());
  expect(checkbox()).not.toBeChecked();
  expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
});

it("announces mixed over checked and requests checked when activated", async () => {
  const onCheckedChange = jest.fn();
  await render(
    <Checkbox
      accessibilityLabel="All genres"
      isChecked={false}
      isIndeterminate
      onCheckedChange={onCheckedChange}
    />,
  );
  const checkbox = screen.getByRole("checkbox", { name: "All genres" });

  expect(checkbox).toBePartiallyChecked();
  await fireEvent.press(checkbox);
  expect(onCheckedChange).toHaveBeenCalledWith(true);
});

it.each([
  { isChecked: false, isIndeterminate: false },
  { isChecked: true, isIndeterminate: false },
  { isChecked: false, isIndeterminate: true },
])("keeps a disabled box reachable but blocks toggling (%o)", async (props) => {
  const onCheckedChange = jest.fn();
  await render(
    <Checkbox
      accessibilityLabel="Sold out"
      isDisabled
      onCheckedChange={onCheckedChange}
      {...props}
    />,
  );
  const checkbox = screen.getByRole("checkbox", { name: "Sold out" });

  expect(checkbox).toBeDisabled();
  await fireEvent.press(checkbox);
  expect(onCheckedChange).not.toHaveBeenCalled();
});

it("announces invalid while staying actionable", async () => {
  const onCheckedChange = jest.fn();
  await render(
    <Checkbox
      accessibilityLabel="Accept terms"
      accessibilityHint="You must accept the terms"
      isInvalid
      onCheckedChange={onCheckedChange}
    />,
  );
  const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });

  expect(checkbox.props.accessibilityHint).toBe(
    "Invalid, You must accept the terms",
  );
  await fireEvent.press(checkbox);
  expect(onCheckedChange).toHaveBeenCalledWith(true);
});

it("hides the skeleton from interaction and accessibility until ready", async () => {
  const onCheckedChange = jest.fn();
  const view = await render(
    <Checkbox
      accessibilityLabel="Select ticket"
      isSkeleton
      onCheckedChange={onCheckedChange}
    />,
  );
  expect(
    screen.queryByRole("checkbox", { includeHiddenElements: true }),
  ).toBeNull();

  await view.rerender(
    <Checkbox
      accessibilityLabel="Select ticket"
      onCheckedChange={onCheckedChange}
    />,
  );
  await fireEvent.press(
    screen.getByRole("checkbox", { name: "Select ticket" }),
  );
  expect(onCheckedChange).toHaveBeenCalledWith(true);
});
