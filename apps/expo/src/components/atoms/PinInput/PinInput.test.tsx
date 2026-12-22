import { fireEvent, render, screen } from "@testing-library/react-native";

import { PinInput } from "./PinInput";

const digit = (index: number, length = 4) =>
  screen.getByLabelText(`PIN, digit ${index} of ${length}`);

it("shows the digits when secureTextEntry is false", async () => {
  await render(<PinInput defaultValue="3715" secureTextEntry={false} />);
  expect(digit(1)).toHaveDisplayValue("3");
  expect(digit(1)).toHaveProp("secureTextEntry", false);
});

it("accepts only digits and distributes pasted text up to the PIN length", async () => {
  const onChangeText = jest.fn();
  const onComplete = jest.fn();
  await render(
    <PinInput onChangeText={onChangeText} onComplete={onComplete} />,
  );

  await fireEvent.changeText(digit(1), "a");
  expect(onChangeText).not.toHaveBeenCalled();
  await fireEvent.changeText(digit(1), "12 a345");

  for (let index = 1; index <= 4; index++) {
    expect(digit(index)).toHaveDisplayValue(String(index));
  }
  expect(onChangeText).toHaveBeenLastCalledWith("1234");
  expect(onComplete).toHaveBeenCalledTimes(1);
  expect(onComplete).toHaveBeenLastCalledWith("1234");
});

it("replaces a digit and completes again only when the complete value changes", async () => {
  const onComplete = jest.fn();
  await render(<PinInput defaultValue="123" onComplete={onComplete} />);

  await fireEvent.changeText(digit(4), "4");
  await fireEvent.changeText(digit(4), "4");
  expect(onComplete).toHaveBeenCalledTimes(1);
  await fireEvent.changeText(digit(2), "9");
  expect(digit(1)).toHaveDisplayValue("1");
  expect(digit(2)).toHaveDisplayValue("9");
  expect(digit(3)).toHaveDisplayValue("3");
  expect(digit(4)).toHaveDisplayValue("4");
  expect(onComplete).toHaveBeenLastCalledWith("1934");
});

it("deletes an entered digit and removes the previous digit on empty Backspace", async () => {
  const onChangeText = jest.fn();
  const onComplete = jest.fn();
  await render(
    <PinInput
      defaultValue="1234"
      onChangeText={onChangeText}
      onComplete={onComplete}
    />,
  );

  await fireEvent.changeText(digit(4), "");
  expect(onChangeText).toHaveBeenLastCalledWith("123");
  await fireEvent(digit(4), "keyPress", { nativeEvent: { key: "Backspace" } });
  expect(onChangeText).toHaveBeenLastCalledWith("12");
  expect(digit(3)).toHaveDisplayValue("");
  expect(digit(4)).toHaveDisplayValue("");
  expect(onComplete).not.toHaveBeenCalled();
  await fireEvent.changeText(digit(3), "34");
  expect(onComplete).toHaveBeenLastCalledWith("1234");
});

it("pastes a full code over existing digits from any cell", async () => {
  const onComplete = jest.fn();
  await render(<PinInput defaultValue="12" onComplete={onComplete} />);
  await fireEvent.changeText(digit(3), "9876");
  expect(onComplete).toHaveBeenLastCalledWith("9876");
  expect(digit(1)).toHaveDisplayValue("9");
  expect(digit(4)).toHaveDisplayValue("6");
});

it("keeps controlled values owned by the caller and accepts external clearing", async () => {
  const onChangeText = jest.fn();
  const view = await render(
    <PinInput value="12" onChangeText={onChangeText} />,
  );
  await fireEvent.changeText(digit(3), "3");
  expect(onChangeText).toHaveBeenLastCalledWith("123");
  expect(digit(3)).toHaveDisplayValue("");
  await view.rerender(<PinInput value="123" onChangeText={onChangeText} />);
  expect(digit(3)).toHaveDisplayValue("3");
  await view.rerender(<PinInput value="" onChangeText={onChangeText} />);
  expect(digit(1)).toHaveDisplayValue("");
});

it("blocks input and deletion while disabled", async () => {
  const onChangeText = jest.fn();
  const onComplete = jest.fn();
  await render(
    <PinInput
      isDisabled
      defaultValue="123"
      onChangeText={onChangeText}
      onComplete={onComplete}
    />,
  );

  expect(digit(4)).toBeDisabled();
  await fireEvent.changeText(digit(4), "4");
  await fireEvent(digit(4), "keyPress", { nativeEvent: { key: "Backspace" } });
  expect(onChangeText).not.toHaveBeenCalled();
  expect(onComplete).not.toHaveBeenCalled();
  expect(digit(3)).toHaveDisplayValue("3");
});

it("announces the error once, marks each cell invalid and allows correction", async () => {
  const onComplete = jest.fn();
  await render(
    <PinInput
      isInvalid
      errorMessage="Incorrect code. Try again."
      onComplete={onComplete}
    />,
  );
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Incorrect code. Try again.",
  );
  expect(screen.getAllByText("Incorrect code. Try again.")).toHaveLength(1);
  for (let index = 1; index <= 4; index++) {
    expect(digit(index)).toHaveProp("accessibilityHint", "Invalid");
  }
  const first = digit(1);
  await fireEvent.changeText(first, "5678");
  expect(onComplete).toHaveBeenLastCalledWith("5678");
});

it("supports a six-digit code and normalizes initial content", async () => {
  await render(<PinInput length={6} defaultValue="a1234567" />);
  expect(digit(6, 6)).toHaveDisplayValue("6");
  expect(screen.queryByLabelText("PIN, digit 7 of 6")).toBeNull();
  expect(digit(1, 6)).toHaveProp("secureTextEntry", true);
  expect(digit(1, 6)).not.toHaveProp("accessibilityHint", "Invalid");
  expect(digit(1, 6)).toHaveProp("keyboardType", "number-pad");
});

it("keeps a partial paste incomplete and fills sequentially from a later empty cell", async () => {
  const onChangeText = jest.fn();
  const onComplete = jest.fn();
  await render(
    <PinInput onChangeText={onChangeText} onComplete={onComplete} />,
  );

  await fireEvent.changeText(digit(4), "12");
  expect(digit(1)).toHaveDisplayValue("1");
  expect(digit(2)).toHaveDisplayValue("2");
  expect(digit(3)).toHaveDisplayValue("");
  expect(onChangeText).toHaveBeenLastCalledWith("12");
  expect(onComplete).not.toHaveBeenCalled();
  await fireEvent.changeText(digit(3), "34");
  expect(onComplete).toHaveBeenCalledTimes(1);
  expect(onComplete).toHaveBeenLastCalledWith("1234");
});

it("does not report externally supplied complete values as user completion", async () => {
  const onComplete = jest.fn();
  const view = await render(<PinInput value="1234" onComplete={onComplete} />);

  await view.rerender(<PinInput value="9876" onComplete={onComplete} />);
  expect(digit(1)).toHaveDisplayValue("9");
  expect(digit(4)).toHaveDisplayValue("6");
  expect(onComplete).not.toHaveBeenCalled();
});

it("keeps the focus ring on the active cell while the code is invalid", async () => {
  await render(<PinInput isInvalid defaultValue="12" />);
  expect(digit(3)).not.toHaveStyle({
    boxShadow: "0px 0px 0px 4px rgba(114, 87, 255, 0.3)",
  });
  await fireEvent(digit(3), "focus");
  expect(digit(3)).toHaveStyle({
    boxShadow: "0px 0px 0px 4px rgba(114, 87, 255, 0.3)",
  });
});
