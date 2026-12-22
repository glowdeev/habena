import { render, screen } from "@testing-library/react-native";

import type { BadgeStatus } from "./Badge";
import { Badge } from "./Badge";

it("exposes one status label and no interactive role", async () => {
  await render(<Badge label="Payment received" />);

  expect(
    screen.getByRole("text", { name: "Payment received" }),
  ).toBeOnTheScreen();
  expect(screen.queryByRole("button")).toBeNull();
});

it.each<BadgeStatus>(["success", "error", "warning", "info"])(
  "keeps the %s icon decorative so only the label is announced",
  async (status) => {
    await render(
      <Badge
        status={status}
        contrast="high"
        leadingIcon="icon"
        label="Report ready"
      />,
    );

    expect(
      screen.getByRole("text", { name: "Report ready" }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole("image")).toBeNull();
  },
);

it("shows the notification count and lets the host describe it", async () => {
  await render(
    <Badge
      type="notifications"
      size="medium"
      label="2"
      accessibilityLabel="2 notifications"
    />,
  );

  expect(screen.getByText("2")).toBeOnTheScreen();
  expect(
    screen.getByRole("text", { name: "2 notifications" }),
  ).toBeOnTheScreen();
});

it("uses the small dot label only as the accessible name", async () => {
  await render(
    <Badge type="notifications" size="small" label="New notifications" />,
  );

  expect(
    screen.getByRole("text", { name: "New notifications" }),
  ).toBeOnTheScreen();
  expect(screen.queryByText("New notifications")).toBeNull();
});
