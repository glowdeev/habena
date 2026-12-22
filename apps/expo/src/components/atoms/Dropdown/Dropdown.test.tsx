import { useState } from "react";
import { Platform } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Dropdown } from "./Dropdown";

const options = [
  { value: "general", label: "General admission" },
  { value: "vip", label: "VIP" },
  { value: "backstage", label: "Backstage", disabled: true },
];

afterEach(() => {
  jest.restoreAllMocks();
});

it("opens the choices and updates a controlled selection", async () => {
  function Example() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <Dropdown
        label="Ticket type"
        options={options}
        value={value}
        onValueChange={setValue}
      />
    );
  }
  await render(<Example />);
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  await fireEvent.press(screen.getByRole("radio", { name: "VIP" }));
  expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
  expect(
    screen.getByRole("button", { name: "Ticket type" }),
  ).toHaveAccessibilityValue({ text: "VIP" });
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  expect(screen.getByRole("radio", { name: "VIP" })).toBeChecked();
});

it("waits for its caller to update the controlled value", async () => {
  const onValueChange = jest.fn();
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      value="general"
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  await fireEvent.press(screen.getByRole("radio", { name: "VIP" }));
  expect(onValueChange.mock.calls).toEqual([["vip"]]);
  expect(
    screen.getByRole("button", { name: "Ticket type" }),
  ).toHaveAccessibilityValue({ text: "General admission" });
});

it("closes the current choice without emitting a duplicate change", async () => {
  const onValueChange = jest.fn();
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      value="vip"
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  await fireEvent.press(screen.getByRole("radio", { name: "VIP" }));
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
});

it("keeps disabled options inert", async () => {
  const onValueChange = jest.fn();
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      value={null}
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  const option = screen.getByRole("radio", { name: "Backstage" });
  expect(option).toBeDisabled();
  await fireEvent.press(option);
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.getByRole("header", { name: "Ticket type" })).toBeOnTheScreen();
});

it.each([false, true])(
  "prevents opening a disabled control (invalid: %s)",
  async (isInvalid) => {
    await render(
      <Dropdown
        label="Ticket type"
        options={options}
        value={null}
        onValueChange={jest.fn()}
        isDisabled
        isInvalid={isInvalid}
        error={isInvalid ? "Select a ticket type" : undefined}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Ticket type" });
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAccessibilityValue({ text: "Select an option" });
    expect(trigger).not.toHaveProp("accessibilityHint", expect.anything());
    await fireEvent.press(trigger);
    expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
  },
);

it.each(["backdrop", "cancel"] as const)(
  "dismisses with %s without changing the value",
  async (reason) => {
    const onDismiss = jest.fn();
    const onValueChange = jest.fn();
    await render(
      <Dropdown
        label="Ticket type"
        options={options}
        value="vip"
        onValueChange={onValueChange}
        onDismiss={onDismiss}
      />,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
    await fireEvent.press(
      screen.getByRole("button", {
        name: reason === "backdrop" ? "Dismiss options" : "Cancel",
      }),
    );
    expect(onDismiss.mock.calls).toEqual([[reason]]);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
  },
);

it("handles Android back without selecting an option", async () => {
  const onDismiss = jest.fn();
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      value={null}
      onValueChange={jest.fn()}
      onDismiss={onDismiss}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  await fireEvent(
    screen.getByRole("header", { name: "Ticket type" }),
    "requestClose",
  );
  expect(onDismiss.mock.calls).toEqual([["back"]]);
  expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
});

it("shows an empty message when no options are available", async () => {
  await render(
    <Dropdown
      label="Ticket type"
      options={[]}
      value={null}
      onValueChange={jest.fn()}
      emptyLabel="No tickets available"
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  expect(screen.getByText("No tickets available")).toBeOnTheScreen();
  expect(screen.queryAllByRole("radio")).toHaveLength(0);
  await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
});

it.each(["isDisabled", "isSkeleton"] as const)(
  "reports closing when %s and stays closed after being enabled again",
  async (prop) => {
    const onOpenChange = jest.fn();
    const props = {
      label: "Ticket type",
      options,
      value: null,
      onValueChange: jest.fn(),
      onOpenChange,
    };
    const view = await render(<Dropdown {...props} />);
    await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
    expect(
      screen.getByRole("header", { name: "Ticket type" }),
    ).toBeOnTheScreen();
    await view.rerender(<Dropdown {...props} {...{ [prop]: true }} />);
    expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
    await view.rerender(<Dropdown {...props} />);
    expect(screen.queryByRole("header", { name: "Ticket type" })).toBeNull();
    expect(screen.getByRole("button", { name: "Ticket type" })).toBeEnabled();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  },
);

it("treats a removed choice as unselected instead of displaying a stale value", async () => {
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      value="removed"
      onValueChange={jest.fn()}
    />,
  );
  expect(
    screen.getByRole("button", { name: "Ticket type" }),
  ).toHaveAccessibilityValue({ text: "Select an option" });
});

it("hides a decorative skeleton from accessibility", async () => {
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      value={null}
      onValueChange={jest.fn()}
      isSkeleton
      error="Select a ticket type"
    />,
  );
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByText("Select an option")).toBeNull();
  expect(screen.queryByText("Select a ticket type")).toBeNull();
});

it("announces an invalid selection on iOS with a value prefix and the error hint", async () => {
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      onValueChange={jest.fn()}
      isInvalid
      error="Select a ticket type"
    />,
  );
  const trigger = screen.getByRole("button", { name: "Ticket type" });
  expect(trigger).toHaveAccessibilityValue({
    text: "Invalid data, Select an option",
  });
  expect(trigger).toHaveProp("accessibilityHint", "Select a ticket type");
  expect(screen.getByText("Select a ticket type")).toHaveProp(
    "accessibilityLiveRegion",
    "polite",
  );
});

it("announces isInvalid without an error message", async () => {
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      value="vip"
      onValueChange={jest.fn()}
      isInvalid
    />,
  );
  expect(
    screen.getByRole("button", { name: "Ticket type" }),
  ).toHaveAccessibilityValue({ text: "Invalid data, VIP" });
});

it("uses the combobox role and an error cue on Android", async () => {
  jest.replaceProperty(Platform, "OS", "android");
  await render(
    <Dropdown
      label="Ticket type"
      options={options}
      onValueChange={jest.fn()}
      error="Select a ticket type"
    />,
  );
  const trigger = screen.getByRole("combobox", { name: "Ticket type" });
  expect(trigger).toHaveAccessibilityValue({ text: "Select an option" });
  expect(trigger).toHaveProp(
    "accessibilityHint",
    "Error, Select a ticket type",
  );
});

it("does not read the placeholder twice when no label is given", async () => {
  await render(<Dropdown options={options} onValueChange={jest.fn()} />);
  expect(screen.getByRole("button", { name: "Select an option" })).toHaveProp(
    "accessibilityValue",
    undefined,
  );
});

it("floats the label above a selected option in the floating-label variant", async () => {
  const view = await render(
    <Dropdown
      variant="floating-label"
      label="Ticket type"
      options={options}
      onValueChange={jest.fn()}
    />,
  );
  expect(screen.queryByText("Ticket type")).toBeNull();
  await view.rerender(
    <Dropdown
      variant="floating-label"
      label="Ticket type"
      options={options}
      value="vip"
      onValueChange={jest.fn()}
    />,
  );
  expect(screen.getByText("Ticket type")).toBeOnTheScreen();
  expect(screen.getByText("VIP")).toBeOnTheScreen();
});

it("reports open state changes and keeps long option labels intact", async () => {
  const onOpenChange = jest.fn();
  const longLabel =
    "Front row access to the main stage throughout the entire weekend";
  await render(
    <Dropdown
      label="Ticket type"
      options={[{ value: "long", label: longLabel }]}
      value={null}
      onValueChange={jest.fn()}
      onOpenChange={onOpenChange}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Ticket type" }));
  expect(screen.getByRole("radio", { name: longLabel })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});
