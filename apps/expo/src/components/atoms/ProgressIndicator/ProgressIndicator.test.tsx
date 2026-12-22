import { render, screen } from "@testing-library/react-native";

import { ProgressIndicator } from "./ProgressIndicator";

it.each([
  [25, 25],
  [-10, 0],
  [150, 100],
  [NaN, 0],
])("announces safe percentage for %s", async (value, expected) => {
  await render(
    <ProgressIndicator accessibilityLabel="Upload" value={value} showLabel />,
  );
  expect(
    screen.getByRole("progressbar", { name: "Upload" }),
  ).toHaveAccessibilityValue({ min: 0, max: 100, now: expected });
  expect(screen.getByText(`${expected}%`)).toBeOnTheScreen();
});

it("updates the accessible progress and displayed label", async () => {
  const view = await render(
    <ProgressIndicator
      accessibilityLabel="Upload"
      variant="circular"
      value={10}
      showLabel
    />,
  );
  await view.rerender(
    <ProgressIndicator
      accessibilityLabel="Upload"
      variant="circular"
      value={100}
      showLabel
      label="Done"
    />,
  );
  expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({
    now: 100,
  });
  expect(screen.getByText("Done")).toBeOnTheScreen();
  expect(screen.queryByText("10%")).toBeNull();
});

it("omits the visible label when not requested", async () => {
  await render(<ProgressIndicator value={10} />);
  expect(screen.queryByText("10%")).toBeNull();
  expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({ now: 10 });
});
