import { AccessibilityInfo, Platform, Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Tooltip } from "./Tooltip";

afterEach(() => {
  jest.restoreAllMocks();
});

it("opens help on tap and dismisses through the backdrop", async () => {
  await render(
    <Tooltip content="Manage your event" accessibilityLabel="Event help">
      <Text>Help</Text>
    </Tooltip>,
  );
  expect(screen.queryByText("Manage your event")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Event help" }));
  expect(screen.getByText("Manage your event")).toBeOnTheScreen();
  await fireEvent.press(
    screen.getByRole("button", { name: "Dismiss tooltip" }),
  );
  expect(screen.queryByText("Manage your event")).toBeNull();
});

it("reports controlled open changes without overriding the parent", async () => {
  const onOpenChange = jest.fn();
  await render(
    <Tooltip content="Details" open={false} onOpenChange={onOpenChange}>
      <Text>Help</Text>
    </Tooltip>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Details" }));
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(screen.queryByText("Details")).toBeNull();
});

it("keeps empty tooltips closed", async () => {
  await render(
    <Tooltip content="" defaultOpen>
      <Text>Help</Text>
    </Tooltip>,
  );
  expect(screen.queryByRole("button", { name: "Dismiss tooltip" })).toBeNull();
});

it("reads content as the hint of a named trigger", async () => {
  const view = await render(
    <Tooltip content="Tap to manage" accessibilityLabel="Manage event help">
      <Text>Help</Text>
    </Tooltip>,
  );
  expect(screen.getByRole("button", { name: "Manage event help" })).toHaveProp(
    "accessibilityHint",
    "Tap to manage",
  );
  await view.rerender(
    <Tooltip content="Tap to manage">
      <Text>Help</Text>
    </Tooltip>,
  );
  expect(
    screen.getByRole("button", { name: "Tap to manage" }).props
      .accessibilityHint,
  ).toBeUndefined();
});

it("posts the content on iOS when it opens", async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions")
    .mockImplementation(() => undefined);
  const os = Platform.OS;
  Platform.OS = "ios";
  try {
    await render(
      <Tooltip content="Tap to manage" accessibilityLabel="Help" defaultOpen>
        <Text>Help</Text>
      </Tooltip>,
    );
  } finally {
    Platform.OS = os;
  }
  expect(announce).toHaveBeenCalledWith("Tap to manage", { queue: true });
});
