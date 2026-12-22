import { fireEvent, render, screen } from "@testing-library/react-native";

import { IconOutlineBookmark, IconOutlineSearch } from "../../icons";
import { TopBar } from "./TopBar";

it.each(["centerAligned", "leftAligned", "large"] as const)(
  "keeps the leading action and both trailing icons independent in the %s variant",
  async (variant) => {
    const onBack = jest.fn();
    const onSave = jest.fn();
    const onSearch = jest.fn();
    await render(
      <TopBar
        title="Browse"
        variant={variant}
        leadingAction="icon"
        leadingLabel="Back"
        onLeadingPress={onBack}
        trailingAction="icon"
        trailingIcons={[
          { label: "Save", icon: IconOutlineBookmark, onPress: onSave },
          { label: "Search", icon: IconOutlineSearch, onPress: onSearch },
        ]}
      />,
    );

    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole("button", { name: "Save" }));
    await fireEvent.press(screen.getByRole("button", { name: "Search" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("header", { name: "Browse" })).toBeOnTheScreen();
  },
);

it("shows the leading label for label and iconAndLabel, and only names the icon action", async () => {
  const view = await render(
    <TopBar title="Edit profile" leadingAction="label" leadingLabel="Cancel" />,
  );
  expect(screen.getByRole("button", { name: "Cancel" })).toBeOnTheScreen();
  expect(screen.getByText("Cancel")).toBeOnTheScreen();

  await view.rerender(
    <TopBar title="Project" leadingAction="iconAndLabel" leadingLabel="Back" />,
  );
  expect(screen.getByText("Back")).toBeOnTheScreen();

  await view.rerender(<TopBar title="Settings" leadingLabel="Back" />);
  expect(screen.getByRole("button", { name: "Back" })).toBeOnTheScreen();
  expect(screen.queryByText("Back")).toBeNull();
});

it.each(["label", "button"] as const)(
  "runs the trailing %s action",
  async (trailingAction) => {
    const onSave = jest.fn();
    await render(
      <TopBar
        title="New project"
        leadingLabel="Back"
        trailingAction={trailingAction}
        trailingLabel="Save"
        onTrailingPress={onSave}
      />,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Save")).toBeOnTheScreen();
  },
);

it("blocks a disabled leading action and restores it when enabled", async () => {
  const onBack = jest.fn();
  const view = await render(
    <TopBar
      title="Edit event"
      leadingLabel="Back"
      onLeadingPress={onBack}
      isLeadingDisabled
    />,
  );
  const back = screen.getByRole("button", { name: "Back" });
  expect(back).toBeDisabled();
  await fireEvent.press(back);
  expect(onBack).not.toHaveBeenCalled();

  await view.rerender(
    <TopBar title="Edit event" leadingLabel="Back" onLeadingPress={onBack} />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Back" }));
  expect(onBack).toHaveBeenCalledTimes(1);
});

it("renders only the title and caption for a large bar without actions", async () => {
  await render(
    <TopBar variant="large" title="My reports" caption="3 in progress" />,
  );
  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(screen.getByRole("header", { name: "My reports" })).toBeOnTheScreen();
  expect(screen.getByText("3 in progress")).toBeOnTheScreen();
});

it("omits the caption outside the large variant and keeps the full title name", async () => {
  const title =
    "A very long event title that must remain available to screen readers";
  await render(
    <TopBar
      variant="leftAligned"
      leadingAction="none"
      title={title}
      caption="Not drawn"
    />,
  );
  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(screen.getByRole("header", { name: title })).toBeOnTheScreen();
  expect(screen.queryByText("Not drawn")).toBeNull();
});
