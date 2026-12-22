import type * as ReactNative from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import type * as Icons from "../../icons";
import avatar from "../../assets/avatars/portrait.png";
import { IconOutlineHeart } from "../../icons";
import { Chip } from "./Chip";

// Each design glyph renders its name so the test can tell them apart.
jest.mock("../../icons", () => {
  const icons = jest.requireActual<typeof Icons>("../../icons");
  const { Text } = jest.requireActual<typeof ReactNative>("react-native");
  const glyph = (name: string) =>
    function MockGlyph() {
      return <Text>{name}</Text>;
    };
  return {
    ...icons,
    IconOutlineCancel: glyph("cancel"),
    IconOutlineCheck: glyph("check"),
    IconOutlinePlus: glyph("plus"),
  };
});

it.each([
  { props: {}, glyph: "plus" },
  { props: { isSelected: true }, glyph: "cancel" },
  { props: { isSelected: true, isFullWidth: true }, glyph: "check" },
])("switches the design glyph with selection: %j", async ({ props, glyph }) => {
  await render(<Chip label="Rock" iconPosition="trailing" {...props} />);
  expect(
    screen.getByText(glyph, { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  for (const other of ["plus", "cancel", "check"].filter((n) => n !== glyph)) {
    expect(
      screen.queryByText(other, { includeHiddenElements: true }),
    ).toBeNull();
  }
});

it("lets a caller icon replace the design glyph", async () => {
  await render(
    <Chip
      label="Rock"
      iconPosition="leading"
      isSelected
      icon={IconOutlineHeart}
    />,
  );
  expect(
    screen.queryByText("cancel", { includeHiddenElements: true }),
  ).toBeNull();
});

it("reports the next selection to its owner and stays controlled", async () => {
  const onSelectedChange = jest.fn();
  const onPress = jest.fn();
  const view = await render(
    <Chip label="Rock" onSelectedChange={onSelectedChange} onPress={onPress} />,
  );

  await fireEvent.press(
    screen.getByRole("button", { name: "Rock", selected: false }),
  );
  expect(onSelectedChange).toHaveBeenLastCalledWith(true);
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(
    screen.getByRole("button", { name: "Rock", selected: false }),
  ).toBeVisible();

  await view.rerender(
    <Chip label="Rock" isSelected onSelectedChange={onSelectedChange} />,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Rock", selected: true }),
  );
  expect(onSelectedChange).toHaveBeenLastCalledWith(false);
});

it.each([
  { iconPosition: "none" as const },
  { iconPosition: "leading" as const },
  { iconPosition: "trailing" as const },
  { iconPosition: "trailing" as const, isSelected: true },
  { iconPosition: "leading" as const, isFullWidth: true },
  { iconPosition: "trailing" as const, icon: IconOutlineHeart },
])("has one focus stop named by its label with %j", async (props) => {
  await render(<Chip label="Rock" {...props} />);
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Rock" })).toBeVisible();
});

it("keeps the avatar decorative so the label stays the only name", async () => {
  await render(<Chip label="James" avatar={avatar} iconPosition="trailing" />);
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "James" })).toBeVisible();
});

it("blocks interaction and announces disabled when isDisabled", async () => {
  const onPress = jest.fn();
  const onSelectedChange = jest.fn();
  await render(
    <Chip
      label="Rock"
      isDisabled
      onPress={onPress}
      onSelectedChange={onSelectedChange}
    />,
  );
  const chip = screen.getByRole("button", { name: "Rock" });
  expect(chip).toBeDisabled();
  await fireEvent.press(chip);
  expect(onPress).not.toHaveBeenCalled();
  expect(onSelectedChange).not.toHaveBeenCalled();
});

it("announces invalid as a value, outside the accessible name", async () => {
  const onPress = jest.fn();
  await render(<Chip label="Size" isInvalid onPress={onPress} />);
  const chip = screen.getByRole("button", {
    name: "Size",
    value: { text: "Invalid" },
  });
  expect(chip).toBeEnabled();
  await fireEvent.press(chip);
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("lets isDisabled win over isInvalid", async () => {
  await render(<Chip label="Size" isDisabled isInvalid />);
  const chip = screen.getByRole("button", { name: "Size" });
  expect(chip).toBeDisabled();
  expect(chip).not.toHaveAccessibilityValue({ text: "Invalid" });
});

it("hides the skeleton from assistive technology and restores the chip", async () => {
  const onPress = jest.fn();
  const view = await render(
    <Chip label="Rock" isSkeleton isDisabled onPress={onPress} />,
  );
  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(screen.queryByText("Rock")).toBeNull();

  await view.rerender(<Chip label="Rock" onPress={onPress} />);
  await fireEvent.press(screen.getByRole("button", { name: "Rock" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("forwards focus, hover and press events while resolving caller feedback styles", async () => {
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  const onHoverIn = jest.fn();
  const onHoverOut = jest.fn();
  const onPressIn = jest.fn();
  const onPressOut = jest.fn();
  const style = jest.fn(({ pressed }: { pressed: boolean }) => ({
    opacity: pressed ? 0.5 : 1,
  }));
  await render(
    <Chip
      label="Rock"
      onFocus={onFocus}
      onBlur={onBlur}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={style}
    />,
  );
  const chip = screen.getByRole("button", { name: "Rock" });
  for (const event of ["focus", "blur", "hoverIn", "hoverOut", "pressIn"]) {
    await fireEvent(chip, event, {});
  }
  expect(style).toHaveBeenLastCalledWith({ pressed: true, hovered: false });
  await fireEvent(chip, "pressOut", {});
  expect(style).toHaveBeenLastCalledWith({ pressed: false, hovered: false });
  for (const callback of [
    onFocus,
    onBlur,
    onHoverIn,
    onHoverOut,
    onPressIn,
    onPressOut,
  ]) {
    expect(callback).toHaveBeenCalledTimes(1);
  }
});
