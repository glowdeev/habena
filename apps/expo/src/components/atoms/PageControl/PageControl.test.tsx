import { fireEvent, render, screen } from "@testing-library/react-native";

import { PageControl } from "./PageControl";

it("keeps a static carousel's accessible name", async () => {
  await render(
    <PageControl accessibilityLabel="Event photos" count={5} page={2} />,
  );
  expect(screen.getByLabelText("Event photos, Page 3 of 5")).toBeOnTheScreen();
});

it("requests a page and waits for controlled selection", async () => {
  const onPageChange = jest.fn();
  const view = await render(
    <PageControl count={3} page={0} onPageChange={onPageChange} />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Page 3 of 3" }));
  expect(onPageChange).toHaveBeenCalledWith(2);
  expect(screen.getByRole("button", { name: "Page 1 of 3" })).toBeSelected();
  await view.rerender(
    <PageControl count={3} page={2} onPageChange={onPageChange} />,
  );
  expect(screen.getByRole("button", { name: "Page 3 of 3" })).toBeSelected();
});

it("ignores presses on the current page", async () => {
  const onPageChange = jest.fn();
  await render(<PageControl count={3} page={0} onPageChange={onPageChange} />);
  await fireEvent.press(screen.getByRole("button", { name: "Page 1 of 3" }));
  expect(onPageChange).not.toHaveBeenCalled();
});

it.each(["dot", "bar", "dotForBackground", "barForBackground"] as const)(
  "keeps the page buttons in the %s variant",
  async (variant) => {
    const onPageChange = jest.fn();
    await render(
      <PageControl
        count={2}
        page={0}
        variant={variant}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByRole("button", { name: "Page 1 of 2" })).toBeSelected();
    await fireEvent.press(screen.getByRole("button", { name: "Page 2 of 2" }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  },
);

it("exposes non-interactive pagination as one readable indicator", async () => {
  await render(<PageControl count={5} page={2} />);
  expect(screen.getByLabelText("Page 3 of 5")).toBeOnTheScreen();
  expect(screen.queryAllByRole("button")).toHaveLength(0);
});

it.each([0, -1, NaN, Infinity])(
  "renders no pages for count %s",
  async (count) => {
    const view = await render(<PageControl count={count} page={0} />);
    expect(view.toJSON()).toBeNull();
  },
);

it("keeps selection within the page count when items shrink", async () => {
  await render(<PageControl count={2} page={8} onPageChange={jest.fn()} />);
  expect(screen.getByRole("button", { name: "Page 2 of 2" })).toBeSelected();
});
