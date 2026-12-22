import { fireEvent, render, screen } from "@testing-library/react-native";

import { IconOutlineCircle } from "../../icons";
import { ButtonGroup } from "./ButtonGroup";

const items = [
  { value: "left", label: "Left" },
  { value: "middle", label: "Middle" },
  { value: "right", label: "Right" },
];

it("dispatches the pressed member's stable value", async () => {
  const onPress = jest.fn();
  await render(<ButtonGroup items={items} onPress={onPress} />);

  await fireEvent.press(screen.getByRole("button", { name: "Middle" }));

  expect(onPress).toHaveBeenCalledTimes(1);
  expect(onPress).toHaveBeenCalledWith("middle");
});

it("exposes plain buttons without selection or disabled semantics", async () => {
  await render(<ButtonGroup items={items} />);

  for (const button of screen.getAllByRole("button")) {
    expect(button).toBeEnabled();
    expect(button).not.toBeSelected();
  }
  expect(screen.queryAllByRole("tab")).toHaveLength(0);
});

it("keeps icon members named and honors an accessible label", async () => {
  const onPress = jest.fn();
  await render(
    <ButtonGroup
      items={[
        {
          value: "left",
          label: "Left",
          accessibilityLabel: "Align left",
          icon: IconOutlineCircle,
        },
        { value: "right", label: "Right", icon: IconOutlineCircle },
      ]}
      onPress={onPress}
    />,
  );

  expect(screen.getAllByRole("button")).toHaveLength(2);
  await fireEvent.press(screen.getByRole("button", { name: "Align left" }));
  expect(onPress).toHaveBeenCalledWith("left");
});

it("handles empty and changed membership without stale actions", async () => {
  const onPress = jest.fn();
  const view = await render(<ButtonGroup items={items} onPress={onPress} />);
  await view.rerender(<ButtonGroup items={[]} onPress={onPress} />);
  expect(screen.queryAllByRole("button")).toHaveLength(0);

  await view.rerender(
    <ButtonGroup
      items={[{ value: "new", label: "New action" }]}
      onPress={onPress}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "New action" }));
  expect(onPress).toHaveBeenCalledWith("new");
});
