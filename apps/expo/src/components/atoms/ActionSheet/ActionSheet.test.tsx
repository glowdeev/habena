import type * as SafeAreaContext from "react-native-safe-area-context";
import { useState } from "react";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import type { ActionSheetAction, ActionSheetProps } from "./ActionSheet";
import { ActionSheet } from "./ActionSheet";

jest.mock(
  "react-native-safe-area-context",
  () =>
    jest.requireActual<{
      default: typeof SafeAreaContext;
    }>("react-native-safe-area-context/jest/mock").default,
);

const actions: ActionSheetAction[] = [
  { id: "save", label: "Save event" },
  { id: "delete", label: "Delete event", type: "destructive" },
  { id: "unavailable", label: "Transfer ticket", type: "disabled" },
];

function Example(props: Partial<ActionSheetProps>) {
  const [visible, setVisible] = useState(true);
  const [result, setResult] = useState("No action selected");
  return (
    <>
      <Text>{result}</Text>
      <ActionSheet
        visible={visible}
        title="Event actions"
        actions={actions}
        onSelect={(action) => setResult(action.label)}
        onDismiss={(reason) => {
          setVisible(false);
          if (reason !== "action") setResult("Dismissed: " + reason);
        }}
        {...props}
      />
    </>
  );
}

it("selects the requested action and closes the controlled sheet", async () => {
  await render(<Example />);
  await fireEvent.press(screen.getByRole("button", { name: "Save event" }));

  expect(screen.getByText("Save event")).toBeOnTheScreen();
  expect(screen.queryByRole("header", { name: "Event actions" })).toBeNull();
});

it("keeps disabled actions visible without selecting or dismissing", async () => {
  await render(<Example />);
  const disabled = screen.getByRole("button", { name: "Transfer ticket" });
  await fireEvent.press(disabled);

  expect(disabled).toBeDisabled();
  expect(screen.getByText("No action selected")).toBeOnTheScreen();
  expect(
    screen.getByRole("header", { name: "Event actions" }),
  ).toBeOnTheScreen();
});

it.each([
  ["Cancel", "cancel"],
  ["Dismiss actions", "backdrop"],
] as const)(
  "dismisses through %s without choosing an action",
  async (label, reason) => {
    await render(<Example />);
    await fireEvent.press(screen.getByRole("button", { name: label }));

    expect(screen.getByText("Dismissed: " + reason)).toBeOnTheScreen();
    expect(screen.queryByRole("header", { name: "Event actions" })).toBeNull();
  },
);

it("dismisses on the native Android back request", async () => {
  await render(<Example />);
  await fireEvent(
    screen.getByRole("header", { name: "Event actions" }),
    "requestClose",
  );

  expect(screen.getByText("Dismissed: back")).toBeOnTheScreen();
  expect(screen.queryByRole("header", { name: "Event actions" })).toBeNull();
});

it("keeps a sheet closed until its controlled visible prop changes", async () => {
  const onSelect = jest.fn();
  const onDismiss = jest.fn();
  const view = await render(
    <ActionSheet
      visible={false}
      actions={actions}
      onSelect={onSelect}
      onDismiss={onDismiss}
    />,
  );
  expect(screen.queryByRole("button", { name: "Save event" })).toBeNull();

  await view.rerender(
    <ActionSheet
      visible
      actions={actions}
      onSelect={onSelect}
      onDismiss={onDismiss}
    />,
  );
  expect(screen.getByRole("button", { name: "Save event" })).toBeOnTheScreen();
  expect(onDismiss).not.toHaveBeenCalled();
});

it("shows the header only with a title and reads the description with it", async () => {
  const view = await render(<Example title={undefined} />);
  expect(screen.queryByRole("header")).toBeNull();
  await view.rerender(
    <Example title="Change photo" description="Choose a new picture." />,
  );
  expect(
    screen.getByRole("header", { name: "Change photo, Choose a new picture." }),
  ).toBeOnTheScreen();
});

it("hides the Cancel row when showCancel is false", async () => {
  await render(<Example showCancel={false} />);
  expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
});

it.each(["simple", "rounded"] as const)(
  "selects actions in the %s variant",
  async (variant) => {
    await render(<Example variant={variant} />);
    await fireEvent.press(screen.getByRole("button", { name: "Save event" }));
    expect(screen.getByText("Save event")).toBeOnTheScreen();
    expect(screen.queryByRole("header", { name: "Event actions" })).toBeNull();
  },
);

it("allows an empty sheet to be cancelled", async () => {
  await render(<Example actions={[]} />);
  expect(screen.queryByRole("button", { name: "Save event" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.getByText("Dismissed: cancel")).toBeOnTheScreen();
});

it("passes the selected action object before requesting dismissal", async () => {
  const events: string[] = [];
  await render(
    <ActionSheet
      visible
      actions={actions}
      onSelect={(action) => events.push(action.id)}
      onDismiss={(reason) => events.push(reason)}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Delete event" }));
  expect(events).toEqual(["delete", "action"]);
});
