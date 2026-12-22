import { useState } from "react";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import type { TabBarItem } from "./TabBar";
import { TabBar } from "./TabBar";

const items: TabBarItem[] = [
  { key: "events", label: "Events", renderIcon: () => null },
  { key: "messages", label: "Messages", renderIcon: () => null },
  { key: "profile", label: "Profile", renderIcon: () => null },
];

it("changes the selected destination when its owner accepts the change", async () => {
  function Navigation() {
    const [value, setValue] = useState("events");
    return (
      <>
        <Text>{`Destination: ${value}`}</Text>
        <TabBar items={items} value={value} onValueChange={setValue} />
      </>
    );
  }
  await render(<Navigation />);
  expect(
    screen.getByRole("tab", { name: "Events", selected: true }),
  ).toBeTruthy();

  await fireEvent.press(screen.getByRole("tab", { name: "Messages" }));

  expect(screen.getByText("Destination: messages")).toBeTruthy();
  expect(
    screen.getByRole("tab", { name: "Messages", selected: true }),
  ).toBeTruthy();
  expect(
    screen.getByRole("tab", { name: "Events", selected: false }),
  ).toBeTruthy();
});

it("keeps selection controlled until the owner updates value", async () => {
  const onValueChange = jest.fn();
  const view = await render(
    <TabBar items={items} value="events" onValueChange={onValueChange} />,
  );
  await fireEvent.press(screen.getByRole("tab", { name: "Messages" }));
  expect(onValueChange).toHaveBeenCalledWith("messages");
  expect(
    screen.getByRole("tab", { name: "Events", selected: true }),
  ).toBeTruthy();

  await view.rerender(
    <TabBar items={items} value="messages" onValueChange={onValueChange} />,
  );
  expect(
    screen.getByRole("tab", { name: "Messages", selected: true }),
  ).toBeTruthy();
});

it("names the tab list for screen readers", async () => {
  await render(
    <TabBar
      accessibilityLabel="Main navigation"
      items={items}
      value="events"
      onValueChange={jest.fn()}
    />,
  );
  expect(screen.getByLabelText("Main navigation")).toBeTruthy();
});

it("keeps icon-only tabs accessible and announces notification badges", async () => {
  const onValueChange = jest.fn();
  await render(
    <TabBar
      items={items.map((item) => ({
        ...item,
        badge: item.key === "events" ? "dot" : item.key === "messages" ? 2 : 0,
      }))}
      value="events"
      showLabels={false}
      onValueChange={onValueChange}
    />,
  );
  expect(screen.queryByText("Messages")).toBeNull();
  expect(
    screen.getByRole("tab", { name: "Events, new activity" }),
  ).toBeTruthy();
  await fireEvent.press(
    screen.getByRole("tab", { name: "Messages, 2 notifications" }),
  );
  expect(onValueChange).toHaveBeenCalledWith("messages");
  expect(screen.getByRole("tab", { name: "Profile" })).toBeTruthy();
});

it("updates the supplied icon when controlled selection changes", async () => {
  const destinations: TabBarItem[] = items.map((item) => ({
    ...item,
    renderIcon: ({ selected }) => (
      <Text>{`${item.label} icon: ${selected ? "filled" : "outline"}`}</Text>
    ),
  }));
  const view = await render(
    <TabBar items={destinations} value="events" onValueChange={jest.fn()} />,
  );
  expect(
    screen.getByText("Events icon: filled", { includeHiddenElements: true }),
  ).toBeTruthy();
  expect(
    screen.getByText("Profile icon: outline", { includeHiddenElements: true }),
  ).toBeTruthy();
  await view.rerender(
    <TabBar items={destinations} value="profile" onValueChange={jest.fn()} />,
  );
  expect(
    screen.getByText("Events icon: outline", { includeHiddenElements: true }),
  ).toBeTruthy();
  expect(
    screen.getByText("Profile icon: filled", { includeHiddenElements: true }),
  ).toBeTruthy();
});

it("caps the visible badge while announcing the full count", async () => {
  await render(
    <TabBar
      items={[
        { key: "events", label: "Events", renderIcon: () => null, badge: 125 },
      ]}
      value="events"
      onValueChange={jest.fn()}
    />,
  );

  expect(screen.getByText("99+", { includeHiddenElements: true })).toBeTruthy();
  expect(
    screen.getByRole("tab", { name: "Events, 125 notifications" }),
  ).toBeTruthy();
});

it.each([0, -3, Number.NaN, Number.POSITIVE_INFINITY])(
  "hides invalid and nonpositive notification counts (%s)",
  async (badge) => {
    await render(
      <TabBar
        items={[
          { key: "events", label: "Events", renderIcon: () => null, badge },
        ]}
        value="events"
        onValueChange={jest.fn()}
      />,
    );

    expect(screen.getByRole("tab", { name: "Events" })).toBeTruthy();
    expect(
      screen.queryByText(String(badge), { includeHiddenElements: true }),
    ).toBeNull();
  },
);

it("uses a custom accessible label and whole notification counts", async () => {
  await render(
    <TabBar
      items={[
        {
          key: "events",
          label: "Events and recommendations",
          accessibilityLabel: "Discover events",
          accessibilityHint: "Find nearby rock concerts",
          badge: 1.9,
          renderIcon: () => null,
        },
      ]}
      value="events"
      onValueChange={jest.fn()}
    />,
  );

  expect(
    screen.getByRole("tab", { name: "Discover events, 1 notification" }),
  ).toBeTruthy();
  expect(screen.getByText("1", { includeHiddenElements: true })).toBeTruthy();
});

it("omits the navigation when there are no destinations", async () => {
  const view = await render(
    <TabBar items={[]} value="" onValueChange={jest.fn()} />,
  );
  expect(view.toJSON()).toBeNull();
});
