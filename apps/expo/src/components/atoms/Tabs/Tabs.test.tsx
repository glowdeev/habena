import { useState } from "react";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Tabs } from "./Tabs";

const items = [
  { value: "events", label: "Events" },
  { value: "tickets", label: "Tickets" },
  { value: "saved", label: "Saved" },
];

it("changes the selected tab through its controlled parent", async () => {
  function Screen() {
    const [value, setValue] = useState("events");
    return <Tabs items={items} value={value} onValueChange={setValue} />;
  }
  await render(<Screen />);
  await fireEvent.press(screen.getByRole("tab", { name: "Tickets" }));
  expect(screen.getByRole("tab", { name: "Tickets" })).toBeSelected();
  expect(screen.getByRole("tab", { name: "Events" })).not.toBeSelected();
});

it("ignores a press on the selected tab", async () => {
  const onValueChange = jest.fn();
  await render(
    <Tabs items={items} value="events" onValueChange={onValueChange} />,
  );
  await fireEvent.press(screen.getByRole("tab", { name: "Events" }));
  expect(onValueChange).not.toHaveBeenCalled();
});

it("hides tab icons from assistive technology", async () => {
  await render(
    <Tabs
      accessibilityLabel="Workspace sections"
      items={[
        { value: "projects", label: "Projects", icon: () => <Text>icon</Text> },
        { value: "tasks", label: "Tasks", icon: () => <Text>icon</Text> },
      ]}
      value="projects"
    />,
  );
  expect(screen.getByLabelText("Workspace sections")).toBeOnTheScreen();
  expect(screen.getByRole("tab", { name: "Projects" })).toBeSelected();
  expect(screen.queryByText("icon")).toBeNull();
});

it("keeps selection controlled and exposes untruncated accessible names", async () => {
  const onValueChange = jest.fn();
  await render(
    <Tabs
      items={[
        { value: "first", label: "A long label for nearby events" },
        { value: "second", label: "Second" },
      ]}
      value="first"
      onValueChange={onValueChange}
    />,
  );
  await fireEvent.press(screen.getByRole("tab", { name: "Second" }));
  expect(onValueChange).toHaveBeenCalledWith("second");
  expect(
    screen.getByRole("tab", { name: "A long label for nearby events" }),
  ).toBeSelected();
});

it("handles an empty tab list", async () => {
  await render(<Tabs items={[]} value="" />);
  expect(screen.queryByRole("tablist")).toBeNull();
});
