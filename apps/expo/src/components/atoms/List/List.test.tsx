import { Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { List } from "./List";

it("activates the named row and includes its caption", async () => {
  const onPress = jest.fn();
  await render(
    <List label="Tickets" caption="Your upcoming events" onPress={onPress} />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Tickets, Your upcoming events" }),
  );
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("merges a static row into one text stop with its caption", async () => {
  await render(<List label="Home address" caption="12 Rose Street" />);
  expect(
    screen.getByRole("text", { name: "Home address, 12 Rose Street" }),
  ).toBeOnTheScreen();
  expect(screen.queryByRole("button")).toBeNull();
});

it("does not render an empty caption", async () => {
  await render(<List label="Account" caption="" />);
  expect(
    screen.getAllByRole("text", { name: "Account" }).length,
  ).toBeGreaterThan(0);
  expect(screen.queryByRole("text", { name: /Account,/ })).toBeNull();
});

it("keeps a trailing button separate from the row action", async () => {
  const onPress = jest.fn();
  const onActionPress = jest.fn();
  await render(
    <List
      label="Payment method"
      action="button"
      actionLabel="Change"
      onPress={onPress}
      onActionPress={onActionPress}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Change" }));
  expect(onActionPress).toHaveBeenCalledTimes(1);
  expect(onPress).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Payment method" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("makes a trailing link its own stop with a contextual name", async () => {
  const onActionPress = jest.fn();
  await render(
    <List
      label="Home address"
      caption="12 Rose Street"
      action="link"
      actionLabel="Edit"
      actionAccessibilityLabel="Edit home address"
      onActionPress={onActionPress}
    />,
  );
  expect(
    screen.getByRole("text", { name: "Home address, 12 Rose Street" }),
  ).toBeOnTheScreen();
  await fireEvent.press(
    screen.getByRole("link", { name: "Edit home address" }),
  );
  expect(onActionPress).toHaveBeenCalledTimes(1);
});

it("names a trailing link by its action label by default", async () => {
  await render(
    <List
      label="Home address"
      action="link"
      actionLabel="Edit"
      onActionPress={jest.fn()}
    />,
  );
  expect(screen.getByRole("link", { name: "Edit" })).toBeOnTheScreen();
});

it.each(["switch", "checkbox"] as const)(
  "keeps a %s row controlled until its owner updates",
  async (action) => {
    const onCheckedChange = jest.fn();
    const view = await render(
      <List
        label="Updates"
        action={action}
        isChecked={false}
        onCheckedChange={onCheckedChange}
      />,
    );
    await fireEvent.press(
      screen.getByRole(action, { name: "Updates", checked: false }),
    );
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(
      screen.getByRole(action, { name: "Updates", checked: false }),
    ).toBeOnTheScreen();
    await view.rerender(
      <List
        label="Updates"
        action={action}
        isChecked
        onCheckedChange={onCheckedChange}
      />,
    );
    await fireEvent.press(
      screen.getByRole(action, { name: "Updates", checked: true }),
    );
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  },
);

it("selects a radio without toggling an already selected option off", async () => {
  const onCheckedChange = jest.fn();
  const view = await render(
    <List
      label="Standard delivery"
      caption="3 to 5 days"
      action="radio"
      isChecked={false}
      onCheckedChange={onCheckedChange}
    />,
  );
  const name = "Standard delivery, 3 to 5 days";
  await fireEvent.press(screen.getByRole("radio", { name }));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  await view.rerender(
    <List
      label="Standard delivery"
      caption="3 to 5 days"
      action="radio"
      isChecked
      onCheckedChange={onCheckedChange}
    />,
  );
  await fireEvent.press(screen.getByRole("radio", { name }));
  expect(onCheckedChange).toHaveBeenCalledTimes(1);
});

it("blocks both disabled row and button actions", async () => {
  const onPress = jest.fn();
  const onActionPress = jest.fn();
  await render(
    <List
      label="Ticket"
      action="button"
      actionLabel="Download"
      disabled
      onPress={onPress}
      onActionPress={onActionPress}
    />,
  );
  for (const button of screen.getAllByRole("button")) {
    expect(button).toBeDisabled();
    await fireEvent.press(button);
  }
  expect(onPress).not.toHaveBeenCalled();
  expect(onActionPress).not.toHaveBeenCalled();
});

it("blocks disabled selection", async () => {
  const onCheckedChange = jest.fn();
  await render(
    <List
      label="Updates"
      action="checkbox"
      isChecked
      disabled
      onCheckedChange={onCheckedChange}
    />,
  );
  const control = screen.getByRole("checkbox", {
    name: "Updates",
    checked: true,
  });
  expect(control).toBeDisabled();
  await fireEvent.press(control);
  expect(onCheckedChange).not.toHaveBeenCalled();
});

it("exposes a read-only selection as disabled", async () => {
  await render(<List label="Updates" action="switch" isChecked />);
  expect(
    screen.getByRole("switch", { name: "Updates", checked: true }),
  ).toBeDisabled();
});

it("hides decorative leading content and the trailing icon", async () => {
  await render(
    <List
      label="Tickets"
      accessibilityLabel="Open all tickets"
      leading={<Text>Decoration</Text>}
      action="icon"
      onPress={jest.fn()}
    />,
  );
  expect(
    screen.getByRole("button", { name: "Open all tickets" }),
  ).toBeOnTheScreen();
  expect(screen.queryByText("Decoration")).toBeNull();
});

it("renders a centered text row as one stop and hides its icon", async () => {
  const onPress = jest.fn();
  await render(
    <List
      variant="centeredText"
      label="Help center"
      caption="Answers to common questions"
      action="icon"
      onPress={onPress}
    />,
  );
  await fireEvent.press(
    screen.getByRole("button", {
      name: "Help center, Answers to common questions",
    }),
  );
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("does not announce static rows as disabled", async () => {
  await render(
    <>
      <List label="Home address" caption="12 Rose Street" />
      <List
        variant="centeredText"
        label="Free delivery"
        caption="For members"
      />
    </>,
  );
  expect(
    screen.getByRole("text", { name: "Home address, 12 Rose Street" }),
  ).not.toBeDisabled();
  expect(
    screen.getByRole("text", { name: "Free delivery, For members" }),
  ).not.toBeDisabled();
});
