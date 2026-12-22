import type * as SafeAreaContext from "react-native-safe-area-context";
import { useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { Dialog } from "./Dialog";

jest.mock(
  "react-native-safe-area-context",
  () =>
    jest.requireActual<{
      default: typeof SafeAreaContext;
    }>("react-native-safe-area-context/jest/mock").default,
);

function DialogExample({
  confirmDisabled = false,
}: {
  confirmDisabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [result, setResult] = useState("No decision");
  return (
    <View>
      <Pressable accessibilityRole="button" onPress={() => setVisible(true)}>
        <Text>Open dialog</Text>
      </Pressable>
      <Text>{result}</Text>
      <Dialog
        visible={visible}
        title="Save your changes?"
        description="Your changes will be published."
        confirmLabel="Save changes"
        cancelLabel="Keep editing"
        confirmDisabled={confirmDisabled}
        onConfirm={() => {
          setResult("Changes saved");
          setVisible(false);
        }}
        onDismiss={(reason) => {
          setResult(`Dismissed: ${reason}`);
          setVisible(false);
        }}
      />
    </View>
  );
}

function BottomSheetExample() {
  const [visible, setVisible] = useState(true);
  const [result, setResult] = useState("No decision");
  return (
    <View>
      <Text>{result}</Text>
      <Dialog
        visible={visible}
        title="Your lists"
        placement="bottom"
        showActions={false}
        closeLabel="Close lists"
        onDismiss={(reason) => {
          setResult(`Dismissed: ${reason}`);
          setVisible(false);
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => setResult("List opened")}
        >
          <Text>Open Design team list</Text>
        </Pressable>
      </Dialog>
    </View>
  );
}

// Satisfies: open, confirm, cancel, native dismissal and controlled state.
it("opens from its trigger, confirms and can be opened again", async () => {
  await render(<DialogExample />);
  expect(screen.queryByText("Save your changes?")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Open dialog" }));
  expect(
    screen.getByRole("header", { name: "Save your changes?" }),
  ).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Close dialog" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Dismiss dialog" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Save changes" }));
  expect(screen.getByText("Changes saved")).toBeTruthy();
  expect(screen.queryByText("Save your changes?")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Open dialog" }));
  expect(screen.getByRole("button", { name: "Keep editing" })).toBeEnabled();
});

it("cancels without confirming", async () => {
  await render(<DialogExample />);
  await fireEvent.press(screen.getByRole("button", { name: "Open dialog" }));
  await fireEvent.press(screen.getByRole("button", { name: "Keep editing" }));
  expect(screen.getByText("Dismissed: cancel")).toBeTruthy();
  expect(screen.queryByText("Changes saved")).toBeNull();
  expect(screen.queryByText("Save your changes?")).toBeNull();
});

it.each([
  ["requestClose", "back"],
  ["accessibilityEscape", "escape"],
])("handles %s without confirming", async (event, reason) => {
  await render(<DialogExample />);
  await fireEvent.press(screen.getByRole("button", { name: "Open dialog" }));
  await fireEvent(
    screen.getByRole("header", { name: "Save your changes?" }),
    event,
  );
  expect(screen.getByText(`Dismissed: ${reason}`)).toBeTruthy();
  expect(screen.queryByText("Changes saved")).toBeNull();
  expect(screen.queryByText("Save your changes?")).toBeNull();
});

it("keeps a disabled confirmation inert while cancellation stays available", async () => {
  await render(<DialogExample confirmDisabled />);
  await fireEvent.press(screen.getByRole("button", { name: "Open dialog" }));
  const confirm = screen.getByRole("button", { name: "Save changes" });
  expect(confirm).toBeDisabled();
  await fireEvent.press(confirm);
  expect(screen.getByText("No decision")).toBeTruthy();
  expect(
    screen.getByRole("header", { name: "Save your changes?" }),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Keep editing" }));
  expect(screen.getByText("Dismissed: cancel")).toBeTruthy();
});

it("leaves visibility controlled by the caller after an action", async () => {
  const onConfirm = jest.fn();
  const onDismiss = jest.fn();
  const view = await render(
    <Dialog
      visible
      title="Review details"
      confirmLabel="Confirm"
      cancelLabel="Cancel"
      onConfirm={onConfirm}
      onDismiss={onDismiss}
    >
      <Text>Additional terms</Text>
    </Dialog>,
  );
  expect(screen.getByText("Additional terms")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Confirm" }));
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(onDismiss).not.toHaveBeenCalled();
  expect(screen.getByText("Review details")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
  expect(onDismiss).toHaveBeenCalledWith("cancel");
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Review details")).toBeOnTheScreen();
  await view.rerender(
    <Dialog
      visible={false}
      title="Review details"
      onConfirm={onConfirm}
      onDismiss={onDismiss}
    />,
  );
  expect(screen.queryByText("Review details")).toBeNull();
});

it("shows only the buttons whose labels are set", async () => {
  const view = await render(
    <Dialog visible title="Sign out?" onDismiss={jest.fn()} />,
  );
  expect(screen.queryByRole("button")).toBeNull();
  await view.rerender(
    <Dialog
      visible
      title="Sign out?"
      description="You will need your email and password to sign in again."
      confirmLabel="Sign out"
      onDismiss={jest.fn()}
    />,
  );
  expect(screen.getByRole("button", { name: "Sign out" })).toBeOnTheScreen();
  expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
});

describe("bottom presentation", () => {
  it("renders content without confirmation actions and keeps content taps inside the sheet", async () => {
    await render(<BottomSheetExample />);
    expect(
      screen.getByRole("header", { name: "Your lists" }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();

    await fireEvent.press(
      screen.getByRole("button", { name: "Open Design team list" }),
    );

    expect(screen.getByText("List opened")).toBeOnTheScreen();
    expect(
      screen.getByRole("header", { name: "Your lists" }),
    ).toBeOnTheScreen();
  });

  it.each([
    ["Close lists", "close"],
    ["Dismiss dialog", "backdrop"],
  ])("dismisses through %s", async (label, reason) => {
    await render(<BottomSheetExample />);
    await fireEvent.press(screen.getByRole("button", { name: label }));

    expect(screen.getByText(`Dismissed: ${reason}`)).toBeOnTheScreen();
    expect(screen.queryByRole("header", { name: "Your lists" })).toBeNull();
  });

  it.each([
    ["requestClose", "back"],
    ["accessibilityEscape", "escape"],
  ])("dismisses on %s", async (event, reason) => {
    await render(<BottomSheetExample />);
    await fireEvent(screen.getByRole("header", { name: "Your lists" }), event);

    expect(screen.getByText(`Dismissed: ${reason}`)).toBeOnTheScreen();
    expect(screen.queryByRole("header", { name: "Your lists" })).toBeNull();
  });

  it("defaults to a header close action without hiding itself before the caller updates visibility", async () => {
    const onDismiss = jest.fn();
    await render(
      <Dialog
        visible
        title="Notifications"
        placement="bottom"
        showActions={false}
        onDismiss={onDismiss}
      />,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Close dialog" }));

    expect(onDismiss).toHaveBeenCalledWith("close");
    expect(
      screen.getByRole("header", { name: "Notifications" }),
    ).toBeOnTheScreen();
  });
});

it("uses the header close action for tall sheets", async () => {
  const onDismiss = jest.fn();
  await render(
    <Dialog
      visible
      title="Notifications"
      placement="tall"
      showActions={false}
      onDismiss={onDismiss}
    />,
  );

  await fireEvent.press(screen.getByRole("button", { name: "Close dialog" }));
  expect(onDismiss).toHaveBeenCalledWith("close");
});

describe("typewriter animation", () => {
  beforeEach(() => {
    jest.useFakeTimers({
      doNotFake: ["nextTick", "queueMicrotask", "setImmediate"],
    });
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(false);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it("types the title before the description and restarts when reopened", async () => {
    const onConfirm = jest.fn();
    const onDismiss = jest.fn();
    const view = await render(
      <Dialog
        visible
        title="Hey"
        description="You"
        onConfirm={onConfirm}
        onDismiss={onDismiss}
      />,
    );

    expect(screen.root?.props.animationType).toBe("fade");
    await act(() => jest.advanceTimersByTime(35));
    expect(screen.getByText("H")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Hey" })).toBeOnTheScreen();
    expect(screen.getByLabelText("You")).toBeOnTheScreen();

    await act(() => jest.advanceTimersByTime(70));
    expect(screen.getByText("Hey")).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(35));
    expect(screen.getByText("Y")).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(70));
    expect(screen.getByText("You")).toBeOnTheScreen();
    expect(jest.getTimerCount()).toBe(0);
    await act(() => jest.advanceTimersByTime(2000));
    expect(screen.getByText("You")).toBeOnTheScreen();

    await view.rerender(
      <Dialog
        visible={false}
        title="Hey"
        description="You"
        onConfirm={onConfirm}
        onDismiss={onDismiss}
      />,
    );
    expect(jest.getTimerCount()).toBe(0);
    await view.rerender(
      <Dialog
        visible
        title="Hey"
        description="You"
        onConfirm={onConfirm}
        onDismiss={onDismiss}
      />,
    );
    await act(() => jest.advanceTimersByTime(35));
    expect(screen.getByText("H")).toBeOnTheScreen();
  });

  it("shows complete text when reduced motion is enabled", async () => {
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(true);
    await render(
      <Dialog
        visible
        title="Hey"
        description="You"
        onConfirm={jest.fn()}
        onDismiss={jest.fn()}
      />,
    );
    expect(screen.getByText("Hey")).toBeOnTheScreen();
    expect(screen.getByText("You")).toBeOnTheScreen();
    expect(jest.getTimerCount()).toBe(0);
    // The native Modal owns the transition; RNTL does not run native animations.
    expect(screen.root?.props.animationType).toBe("none");
  });

  it.each([false, true])(
    "shows sheet text immediately and respects reduced motion (%s) for the native transition",
    async (reduceMotion) => {
      jest
        .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
        .mockResolvedValue(reduceMotion);
      await render(
        <Dialog
          visible
          title="Your lists"
          description="Saved by team"
          placement="bottom"
          showActions={false}
          onDismiss={jest.fn()}
        />,
      );

      expect(screen.getByText("Your lists")).toBeOnTheScreen();
      expect(screen.getByText("Saved by team")).toBeOnTheScreen();
      expect(jest.getTimerCount()).toBe(0);
      expect(screen.root?.props.animationType).toBe(
        reduceMotion ? "none" : "slide",
      );
    },
  );

  it("waits for the system motion preference before presenting a bottom sheet", async () => {
    let resolveMotion: (value: boolean) => void = () => {
      throw new Error("Motion preference was not requested");
    };
    jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockImplementation(
      () =>
        new Promise<boolean>((resolve) => {
          resolveMotion = resolve;
        }),
    );
    await render(
      <Dialog
        visible
        title="Your lists"
        placement="bottom"
        showActions={false}
        onDismiss={jest.fn()}
      />,
    );
    expect(screen.queryByRole("header", { name: "Your lists" })).toBeNull();

    await act(() => resolveMotion(true));

    expect(
      screen.getByRole("header", { name: "Your lists" }),
    ).toBeOnTheScreen();
    expect(screen.root?.props.animationType).toBe("none");
    expect(jest.getTimerCount()).toBe(0);
  });
});
