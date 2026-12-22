import { AccessibilityInfo, AppState } from "react-native";
import { act, render, screen } from "@testing-library/react-native";

import { SpeechBubble } from "./SpeechBubble";

jest.mock("expo-font", () => ({ useFonts: () => [true] }));
jest.mock("react-native-svg/css", () => ({ LocalSvg: () => null }));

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

it("reveals text progressively, then keeps the complete message visible", async () => {
  const appListener = jest.spyOn(AppState, "addEventListener");
  await render(<SpeechBubble message="Hola" />);
  expect(screen.getByLabelText("Hola")).toBeOnTheScreen();
  expect(screen.queryByText("Hola")).toBeNull();
  await act(() => {
    jest.advanceTimersByTime(100);
  });
  expect(screen.getByText("Ho")).toBeOnTheScreen();
  await act(() => {
    jest.advanceTimersByTime(100);
  });
  expect(screen.getByText("Hola")).toBeOnTheScreen();
  await act(() => {
    jest.advanceTimersByTime(2000);
  });
  expect(screen.getByText("Hola")).toBeOnTheScreen();
  expect(jest.getTimerCount()).toBe(0);

  const changeState = appListener.mock.lastCall?.[1];
  await act(() => changeState?.("background"));
  await act(() => changeState?.("active"));
  await act(() => jest.advanceTimersByTime(50));
  expect(screen.getByText("Hola")).toBeOnTheScreen();
  expect(jest.getTimerCount()).toBe(0);
});

it("continues typing while a system dialog makes the app inactive", async () => {
  const appListener = jest.spyOn(AppState, "addEventListener");
  await render(<SpeechBubble message="Hola" />);
  const changeState = appListener.mock.lastCall?.[1];

  await act(() => jest.advanceTimersByTime(50));
  expect(screen.getByText("H")).toBeOnTheScreen();
  await act(() => changeState?.("inactive"));
  await act(() => jest.advanceTimersByTime(100));
  expect(screen.getByText("Hol")).toBeOnTheScreen();

  await act(() => changeState?.("background"));
  jest.setSystemTime(Date.now() + 500);
  await act(() => changeState?.("active"));
  expect(screen.getByText("Hola")).toBeOnTheScreen();
  expect(jest.getTimerCount()).toBe(0);
});

it("restarts with a changed message and cancels its timer on unmount", async () => {
  const view = await render(<SpeechBubble message="Hola" />);
  await act(() => {
    jest.advanceTimersByTime(100);
  });
  await view.rerender(<SpeechBubble message="Goodbye" />);
  expect(screen.queryByText("Ho")).toBeNull();
  await act(() => {
    jest.advanceTimersByTime(50);
  });
  expect(screen.getByText("G")).toBeOnTheScreen();
  await view.unmount();
  expect(jest.getTimerCount()).toBe(0);
});

it("shows the whole message without animation when reduced motion is enabled", async () => {
  jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(true);
  await render(<SpeechBubble message="With you" />);
  expect(screen.getByText("With you")).toBeOnTheScreen();
  expect(jest.getTimerCount()).toBe(0);
});

it("supports a static message and empty content without starting a timer", async () => {
  const view = await render(
    <SpeechBubble message="Always here" animated={false} />,
  );
  expect(screen.getByText("Always here")).toBeOnTheScreen();
  expect(jest.getTimerCount()).toBe(0);
  await view.rerender(<SpeechBubble message="" />);
  expect(jest.getTimerCount()).toBe(0);
});

it("centers a bottom-tail message in a text-sized body and keeps the left default", async () => {
  const view = await render(
    <SpeechBubble message="Hold on!" tail="bottom" animated={false} />,
  );
  expect(screen.getByLabelText("Hold on!")).toBeOnTheScreen();
  expect(screen.getByText("Hold on!")).toBeOnTheScreen();
  await view.rerender(<SpeechBubble message="Hold on!" animated={false} />);
  expect(screen.getByLabelText("Hold on!")).toHaveProp(
    "accessibilityRole",
    "text",
  );
});

it("types a bottom-tail message progressively", async () => {
  await render(<SpeechBubble message="Hola" tail="bottom" />);
  expect(screen.queryByText("Hola")).toBeNull();
  await act(() => {
    jest.advanceTimersByTime(100);
  });
  expect(screen.getByText("Ho")).toBeOnTheScreen();
  await act(() => {
    jest.advanceTimersByTime(100);
  });
  expect(screen.getByText("Hola")).toBeOnTheScreen();
  expect(jest.getTimerCount()).toBe(0);
});
