import { AccessibilityInfo, Platform } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { Toast } from "./Toast";

afterEach(() => {
  jest.restoreAllMocks();
});

it("merges the title and message into one text element", async () => {
  await render(
    <Toast
      title="Payment failed"
      message="Check your card details."
      onDismiss={jest.fn()}
    />,
  );
  expect(
    screen.getByLabelText("Payment failed. Check your card details."),
  ).toBeOnTheScreen();
});

it("omits the title row without a title", async () => {
  await render(<Toast message="Project saved." onDismiss={jest.fn()} />);
  expect(screen.getByLabelText("Project saved.")).toBeOnTheScreen();
});

it("announces errors assertively and success politely", async () => {
  const { rerender } = await render(
    <Toast variant="error" message="Payment failed." onDismiss={jest.fn()} />,
  );
  expect(screen.getByLabelText("Payment failed.")).toHaveProp(
    "accessibilityLiveRegion",
    "assertive",
  );
  await rerender(
    <Toast variant="success" message="Project saved." onDismiss={jest.fn()} />,
  );
  expect(screen.getByLabelText("Project saved.")).toHaveProp(
    "accessibilityLiveRegion",
    "polite",
  );
});

it("posts the announcement on iOS", async () => {
  const announce = jest
    .spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions")
    .mockImplementation(() => undefined);
  const os = Platform.OS;
  Platform.OS = "ios";
  try {
    await render(
      <Toast variant="info" message="New version." onDismiss={jest.fn()} />,
    );
  } finally {
    Platform.OS = os;
  }
  expect(announce).toHaveBeenCalledWith("New version.", { queue: true });
});

it("always shows the dismiss button and calls onDismiss", async () => {
  const onDismiss = jest.fn();
  await render(<Toast message="Something went wrong." onDismiss={onDismiss} />);
  await fireEvent.press(screen.getByRole("button", { name: "Dismiss" }));
  expect(onDismiss).toHaveBeenCalledTimes(1);
});
