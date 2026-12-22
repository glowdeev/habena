import { AccessibilityInfo, Platform } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { Snackbar } from "./Snackbar";

afterEach(() => {
  jest.restoreAllMocks();
});

it("runs the action and requests dismissal", async () => {
  const onAction = jest.fn();
  const onDismiss = jest.fn();
  await render(
    <Snackbar
      message="Item removed"
      action="text"
      actionLabel="Undo"
      onAction={onAction}
      onDismiss={onDismiss}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Undo" }));
  expect(onAction).toHaveBeenCalledTimes(1);
  expect(onDismiss).toHaveBeenCalledWith("action");
});

it("shows no action by default", async () => {
  await render(<Snackbar message="Project saved" />);
  expect(screen.queryByRole("button")).toBeNull();
});

it("ignores a disabled action", async () => {
  const onAction = jest.fn();
  await render(
    <Snackbar
      message="Item removed"
      action="text"
      actionLabel="Undo"
      onAction={onAction}
      actionDisabled
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Undo" }));
  expect(onAction).not.toHaveBeenCalled();
});

it("requests timed dismissal once and cleans up its timer", async () => {
  jest.useFakeTimers();
  try {
    const onDismiss = jest.fn();
    const view = await render(
      <Snackbar message="Saved" duration={3000} onDismiss={onDismiss} />,
    );
    await act(() => jest.advanceTimersByTime(3000));
    expect(onDismiss).toHaveBeenCalledWith("timeout");
    await view.rerender(
      <Snackbar message="Updated" duration={3000} onDismiss={onDismiss} />,
    );
    await view.unmount();
    await act(() => jest.advanceTimersByTime(5000));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});

it("names the icon action and merges the caption into the message", async () => {
  await render(
    <Snackbar
      message="New request"
      caption="A teammate asked for a review"
      action="icon"
      actionLabel="View request"
    />,
  );
  expect(
    screen.getByRole("button", { name: "View request" }),
  ).toBeOnTheScreen();
  expect(
    screen.getByLabelText("New request. A teammate asked for a review"),
  ).toHaveProp("accessibilityLiveRegion", "polite");
});

it("posts the message on iOS when it appears", async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions")
    .mockImplementation(() => undefined);
  const os = Platform.OS;
  Platform.OS = "ios";
  try {
    await render(<Snackbar message="Project saved" />);
  } finally {
    Platform.OS = os;
  }
  expect(announce).toHaveBeenCalledWith("Project saved", { queue: true });
});
