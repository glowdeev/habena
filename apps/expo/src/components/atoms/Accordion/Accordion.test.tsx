import { Pressable, Text, View } from "react-native";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";

import { Accordion } from "./Accordion";

it.each(["list", "card"] as const)(
  "expands and collapses the %s content with an accessible state",
  async (variant) => {
    const onExpandedChange = jest.fn();
    await render(
      <Accordion
        title="Ticket details"
        variant={variant}
        onExpandedChange={onExpandedChange}
        content="Your ticket includes entry to every stage."
      />,
    );

    expect(
      screen.queryByText("Your ticket includes entry to every stage."),
    ).toBeNull();
    await fireEvent.press(
      screen.getByRole("button", { name: "Ticket details", expanded: false }),
    );

    expect(
      screen.getByText("Your ticket includes entry to every stage."),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Ticket details", expanded: true }),
    ).toBeEnabled();
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);

    await fireEvent.press(
      screen.getByRole("button", { name: "Ticket details" }),
    );
    expect(
      screen.queryByText("Your ticket includes entry to every stage."),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Ticket details", expanded: false }),
    ).toBeEnabled();
    expect(onExpandedChange.mock.calls).toEqual([[true], [false]]);
  },
);

it("requests controlled changes and waits for the supplied expanded value", async () => {
  const onExpandedChange = jest.fn();
  const view = await render(
    <Accordion
      title="Venue access"
      isExpanded={false}
      onExpandedChange={onExpandedChange}
      content="Step-free access is available."
    />,
  );

  await fireEvent.press(screen.getByRole("button", { name: "Venue access" }));
  expect(onExpandedChange).toHaveBeenLastCalledWith(true);
  expect(screen.queryByText("Step-free access is available.")).toBeNull();

  await view.rerender(
    <Accordion
      title="Venue access"
      isExpanded
      onExpandedChange={onExpandedChange}
      content="Step-free access is available."
    />,
  );
  expect(screen.getByText("Step-free access is available.")).toBeVisible();
  await fireEvent.press(
    screen.getByRole("button", { name: "Venue access", expanded: true }),
  );
  expect(onExpandedChange).toHaveBeenLastCalledWith(false);
  expect(screen.getByText("Step-free access is available.")).toBeVisible();

  await view.rerender(
    <Accordion
      title="Venue access"
      isExpanded={false}
      onExpandedChange={onExpandedChange}
      content="Step-free access is available."
    />,
  );
  expect(screen.queryByText("Step-free access is available.")).toBeNull();
});

it("starts expanded from isExpanded and toggles through the controlled callback", async () => {
  const onExpandedChange = jest.fn();
  await render(
    <Accordion
      title="Lineup"
      variant="card"
      isExpanded
      onExpandedChange={onExpandedChange}
      content="The first band starts at 7 PM."
    />,
  );

  expect(screen.getByText("The first band starts at 7 PM.")).toBeVisible();
  await fireEvent.press(
    screen.getByRole("button", { name: "Lineup", expanded: true }),
  );
  expect(onExpandedChange).toHaveBeenLastCalledWith(false);
});

it("keeps nested content actions separate from the header and hides them on collapse", async () => {
  const onViewMap = jest.fn();
  await render(
    <Accordion
      title="Getting here"
      defaultExpanded
      content={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View venue map"
          onPress={onViewMap}
        >
          <Text>View venue map</Text>
        </Pressable>
      }
    />,
  );

  await fireEvent.press(screen.getByRole("button", { name: "View venue map" }));
  expect(onViewMap).toHaveBeenCalledTimes(1);
  expect(
    screen.getByRole("button", { name: "Getting here", expanded: true }),
  ).toBeEnabled();

  await fireEvent.press(screen.getByRole("button", { name: "Getting here" }));
  expect(screen.queryByRole("button", { name: "View venue map" })).toBeNull();
  await waitFor(() => {
    expect(
      screen.queryByRole("button", {
        name: "View venue map",
        includeHiddenElements: true,
      }),
    ).toBeNull();
  });
});

it("allows independent sections without changing their neighbors", async () => {
  await render(
    <View>
      <Accordion title="Doors" defaultExpanded content="Doors open at 6 PM." />
      <Accordion title="Lineup" content="The first band starts at 7 PM." />
    </View>,
  );

  await fireEvent.press(screen.getByRole("button", { name: "Lineup" }));
  expect(screen.getByText("Doors open at 6 PM.")).toBeVisible();
  expect(screen.getByText("The first band starts at 7 PM.")).toBeVisible();
  await fireEvent.press(screen.getByRole("button", { name: "Doors" }));
  expect(screen.queryByText("Doors open at 6 PM.")).toBeNull();
  expect(screen.getByText("The first band starts at 7 PM.")).toBeVisible();
});
