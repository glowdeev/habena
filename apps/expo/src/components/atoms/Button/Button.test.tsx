import { fireEvent, render, screen } from "@testing-library/react-native";

import { IconOutlineArrowRight } from "../../icons";
import { Button } from "./Button";

it("calls the action when pressed", async () => {
  const onPress = jest.fn();
  await render(<Button label="Buy tickets" onPress={onPress} />);

  await fireEvent.press(screen.getByRole("button", { name: "Buy tickets" }));

  expect(onPress).toHaveBeenCalledTimes(1);
});

it("announces disabled and blocks presses while isDisabled", async () => {
  const onPress = jest.fn();
  await render(<Button label="Buy tickets" isDisabled onPress={onPress} />);

  const button = screen.getByRole("button", { name: "Buy tickets" });
  await fireEvent.press(button);

  expect(button).toBeDisabled();
  expect(onPress).not.toHaveBeenCalled();
});

it("stays focusable and busy while loading, and resumes when ready", async () => {
  const onPress = jest.fn();
  const view = await render(
    <Button label="Buy tickets" isLoading onPress={onPress} />,
  );

  const loading = screen.getByRole("button", {
    name: "Buy tickets",
    busy: true,
  });
  expect(loading).toBeEnabled();
  expect(screen.queryByText("Buy tickets")).toBeNull();
  await fireEvent.press(loading);
  expect(onPress).not.toHaveBeenCalled();

  await view.rerender(<Button label="Buy tickets" onPress={onPress} />);
  const button = screen.getByRole("button", {
    name: "Buy tickets",
    busy: false,
  });
  await fireEvent.press(button);
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("resolves loading over disabled", async () => {
  await render(<Button label="Buy tickets" isLoading isDisabled />);

  expect(
    screen.getByRole("button", { name: "Buy tickets", busy: true }),
  ).toBeEnabled();
});

it("hides the decorative skeleton and blocks presses until ready", async () => {
  const onPress = jest.fn();
  const view = await render(
    <Button label="Buy tickets" isSkeleton isLoading onPress={onPress} />,
  );

  expect(
    screen.queryByRole("button", { includeHiddenElements: true }),
  ).toBeNull();
  expect(screen.queryByText("Buy tickets")).toBeNull();
  await fireEvent.press(
    screen.getByLabelText("Buy tickets", { includeHiddenElements: true }),
  );
  expect(onPress).not.toHaveBeenCalled();

  await view.rerender(<Button label="Buy tickets" onPress={onPress} />);
  await fireEvent.press(screen.getByRole("button", { name: "Buy tickets" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("gives icon-only buttons an accessible name without a visible label", async () => {
  const onPress = jest.fn();
  await render(
    <Button
      label="Next event"
      icon={IconOutlineArrowRight}
      iconPosition="iconOnly"
      onPress={onPress}
    />,
  );

  await fireEvent.press(screen.getByRole("button", { name: "Next event" }));
  expect(screen.queryByText("Next event")).toBeNull();
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("renders no icon when iconPosition is none", async () => {
  const renderIcon = jest.fn(() => null);
  await render(<Button label="Next" renderIcon={renderIcon} />);

  expect(renderIcon).not.toHaveBeenCalled();
});

it.each(["small", "large"] as const)(
  "sizes the %s icon from the spec",
  async (size) => {
    const renderIcon = jest.fn(() => null);
    await render(
      <Button
        label="Next"
        size={size}
        iconPosition="trailing"
        renderIcon={renderIcon}
      />,
    );

    expect(renderIcon).toHaveBeenCalledWith(
      expect.objectContaining({ size: size === "small" ? 16 : 24 }),
    );
  },
);

it.each(["google", "apple", "facebook"] as const)(
  "keeps the %s sign-in button actionable and accessible",
  async (provider) => {
    const onPress = jest.fn();
    await render(
      <Button
        label={`Continue with ${provider}`}
        provider={provider}
        onPress={onPress}
      />,
    );

    await fireEvent.press(
      screen.getByRole("button", { name: `Continue with ${provider}` }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  },
);

it("names an icon-only sign-in button by its label and blocks it when disabled", async () => {
  const onPress = jest.fn();
  await render(
    <Button
      label="Continue with Google"
      provider="google"
      layout="iconOnly"
      isDisabled
      onPress={onPress}
    />,
  );

  const button = screen.getByRole("button", { name: "Continue with Google" });
  expect(screen.queryByText("Continue with Google")).toBeNull();
  expect(button).toBeDisabled();
  await fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});

it("forwards focus and hover callbacks while managing interaction feedback", async () => {
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  const onHoverIn = jest.fn();
  const onHoverOut = jest.fn();
  await render(
    <Button
      label="Buy tickets"
      onFocus={onFocus}
      onBlur={onBlur}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
    />,
  );

  const button = screen.getByRole("button", { name: "Buy tickets" });
  await fireEvent(button, "focus", {});
  await fireEvent(button, "blur", {});
  await fireEvent(button, "hoverIn", {});
  await fireEvent(button, "hoverOut", {});

  for (const callback of [onFocus, onBlur, onHoverIn, onHoverOut]) {
    expect(callback).toHaveBeenCalledTimes(1);
  }
});

it("updates caller styles during a press and forwards press callbacks", async () => {
  const onPressIn = jest.fn();
  const onPressOut = jest.fn();
  await render(
    <Button
      label="Buy tickets"
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
    />,
  );

  const button = screen.getByRole("button", { name: "Buy tickets" });
  expect(button).toHaveStyle({ opacity: 1 });

  await fireEvent(button, "pressIn", {});
  expect(button).toHaveStyle({ opacity: 0.5 });
  expect(onPressIn).toHaveBeenCalledTimes(1);

  await fireEvent(button, "pressOut", {});
  expect(button).toHaveStyle({ opacity: 1 });
  expect(onPressOut).toHaveBeenCalledTimes(1);
});
