import { fireEvent, render, screen } from "@testing-library/react-native";

import { IconOutlineHome, IconOutlineShoppingBag } from "../../icons";
import { Breadcrumb } from "./Breadcrumb";

const items = [
  { label: "Home" },
  { label: "Projects" },
  { label: "Website redesign" },
];

it("activates an ancestor link with its original item and index", async () => {
  const onItemPress = jest.fn();
  await render(<Breadcrumb items={items} onItemPress={onItemPress} />);

  await fireEvent.press(screen.getByRole("link", { name: "Projects" }));

  expect(onItemPress).toHaveBeenCalledTimes(1);
  expect(onItemPress).toHaveBeenCalledWith(items[1], 1);
});

it("names the current crumb by its label and puts the current page on its value", async () => {
  const onItemPress = jest.fn();
  await render(<Breadcrumb items={items} onItemPress={onItemPress} />);

  const current = screen.getByRole("text", { name: "Website redesign" });
  expect(current).toHaveAccessibilityValue({ text: "current page" });
  await fireEvent.press(current);

  expect(screen.queryByRole("link", { name: "Website redesign" })).toBeNull();
  expect(onItemPress).not.toHaveBeenCalled();
});

it("uses a localized current-page label", async () => {
  await render(<Breadcrumb items={items} currentPageLabel="página actual" />);

  expect(
    screen.getByRole("text", { name: "Website redesign" }),
  ).toHaveAccessibilityValue({ text: "página actual" });
});

it("keeps ancestor links enabled without a press handler", async () => {
  await render(<Breadcrumb items={items} />);

  expect(screen.getByRole("link", { name: "Home" })).toBeEnabled();
  await fireEvent.press(screen.getByRole("link", { name: "Home" }));
});

it("moves the current page when the trail shortens", async () => {
  const view = await render(<Breadcrumb items={items} />);

  await view.rerender(<Breadcrumb items={items.slice(0, 2)} />);

  expect(screen.getByRole("text", { name: "Projects" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Projects" })).toBeNull();
  expect(screen.queryByText("Website redesign")).toBeNull();
});

it("renders the icon form with decorative icons and separators", async () => {
  const onItemPress = jest.fn();
  const iconItems = [
    { label: "Home", icon: IconOutlineHome },
    { label: "Reports", icon: IconOutlineShoppingBag },
  ];
  await render(
    <Breadcrumb hasIcon items={iconItems} onItemPress={onItemPress} />,
  );

  await fireEvent.press(screen.getByRole("link", { name: "Home" }));

  expect(onItemPress).toHaveBeenCalledWith(iconItems[0], 0);
  expect(screen.getByRole("text", { name: "Reports" })).toBeTruthy();
  expect(screen.queryAllByRole("image")).toHaveLength(0);
  expect(screen.queryAllByText("/")).toHaveLength(0);
});

it("renders nothing for an empty trail", async () => {
  await render(<Breadcrumb items={[]} />);

  expect(screen.queryAllByRole("text")).toHaveLength(0);
  expect(screen.queryAllByRole("link")).toHaveLength(0);
});
