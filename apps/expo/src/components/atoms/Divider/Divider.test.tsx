import { render, screen } from "@testing-library/react-native";

import { Divider } from "./Divider";

it("exposes the label only when the labeled variant is selected", async () => {
  const view = await render(<Divider label="Choose another sign-in method" />);

  expect(screen.queryByRole("text")).toBeNull();
  expect(screen.queryByText("Choose another sign-in method")).toBeNull();

  await view.rerender(
    <Divider variant="label" label="Choose another sign-in method" />,
  );

  expect(
    screen.getByRole("text", { name: "Choose another sign-in method" }),
  ).toBeOnTheScreen();

  await view.rerender(
    <Divider variant="inset" label="Choose another sign-in method" />,
  );

  expect(screen.queryByRole("text")).toBeNull();
  expect(screen.queryByText("Choose another sign-in method")).toBeNull();
});

it("supplies OR by default and supports a descriptive accessible label", async () => {
  const view = await render(<Divider variant="label" />);

  expect(screen.getByRole("text", { name: "OR" })).toBeOnTheScreen();

  await view.rerender(
    <Divider
      variant="label"
      accessibilityLabel="Or use another sign-in method"
    />,
  );

  expect(screen.getByText("OR")).toBeOnTheScreen();
  expect(
    screen.getByRole("text", { name: "Or use another sign-in method" }),
  ).toBeOnTheScreen();
});

it("keeps an empty label decorative instead of announcing an empty element", async () => {
  await render(<Divider variant="label" label="  " />);

  expect(screen.queryByRole("text")).toBeNull();
  expect(screen.queryByText("  ")).toBeNull();
});
