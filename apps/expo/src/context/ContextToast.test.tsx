import { useEffect } from "react";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react-native";

import { ProviderToast, useContextToast } from "./ContextToast";

interface ToastTriggerProps {
  title?: string;
  message: string;
  duration?: number;
}

function ToastTrigger({ title, message, duration }: ToastTriggerProps) {
  const { showToast } = useContextToast();
  useEffect(() => {
    showToast({ title, message, duration });
  }, [title, message, duration, showToast]);
  return null;
}

afterEach(() => {
  jest.useRealTimers();
});

it("throws outside ProviderToast", async () => {
  const consoleError = jest
    .spyOn(console, "error")
    .mockImplementation(() => undefined);
  try {
    await expect(renderHook(() => useContextToast())).rejects.toThrow(
      "useContextToast requires ProviderToast.",
    );
  } finally {
    consoleError.mockRestore();
  }
});

it("renders the toast message", async () => {
  await render(
    <ProviderToast>
      <ToastTrigger title="Saved" message="Your name was saved." />
    </ProviderToast>,
  );
  expect(screen.getByText("Your name was saved.")).toBeOnTheScreen();
  expect(screen.getByText("Saved")).toBeOnTheScreen();
});

it("auto-dismisses after its duration without showing again", async () => {
  jest.useFakeTimers();
  await render(
    <ProviderToast>
      <ToastTrigger message="Gone soon" duration={3000} />
    </ProviderToast>,
  );
  await act(() => jest.advanceTimersByTime(2999));
  expect(screen.getByText("Gone soon")).toBeOnTheScreen();
  await act(() => jest.advanceTimersByTime(1));
  expect(screen.queryByText("Gone soon")).toBeNull();
  // A changing showToast identity would re-run the consumer effect here.
  await act(() => jest.advanceTimersByTime(5000));
  expect(screen.queryByText("Gone soon")).toBeNull();
});

it("closes when the dismiss button is pressed", async () => {
  await render(
    <ProviderToast>
      <ToastTrigger message="Close me" />
    </ProviderToast>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.queryByText("Close me")).toBeNull();
});
