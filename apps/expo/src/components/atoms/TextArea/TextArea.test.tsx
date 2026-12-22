import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { TextArea } from "./TextArea";

it("edits controlled multiline text and preserves line breaks", async () => {
  function ControlledArea() {
    const [value, setValue] = useState("");
    return <TextArea label="Notes" value={value} onChangeText={setValue} />;
  }
  await render(<ControlledArea />);
  await fireEvent.changeText(
    screen.getByLabelText("Notes"),
    "First line\nSecond line",
  );
  expect(screen.getByLabelText("Notes")).toHaveDisplayValue(
    "First line\nSecond line",
  );
  await fireEvent.changeText(screen.getByLabelText("Notes"), "");
  expect(screen.getByLabelText("Notes")).toHaveDisplayValue("");
});

it("keeps the supplied value until its parent accepts an edit", async () => {
  const onChangeText = jest.fn();
  const view = await render(
    <TextArea label="Notes" value="Original" onChangeText={onChangeText} />,
  );
  await fireEvent.changeText(screen.getByLabelText("Notes"), "Proposed");
  expect(onChangeText).toHaveBeenCalledWith("Proposed");
  expect(screen.getByLabelText("Notes")).toHaveDisplayValue("Original");
  await view.rerender(
    <TextArea label="Notes" value="Accepted" onChangeText={onChangeText} />,
  );
  expect(screen.getByLabelText("Notes")).toHaveDisplayValue("Accepted");
});

it("retains uncontrolled edits and forwards native focus, blur and submission events", async () => {
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  const onSubmitEditing = jest.fn();
  await render(
    <TextArea
      label="Notes"
      defaultValue="Existing"
      onFocus={onFocus}
      onBlur={onBlur}
      onSubmitEditing={onSubmitEditing}
    />,
  );
  const input = screen.getByLabelText("Notes");
  const event = { nativeEvent: { text: "Updated\nnote" } };
  await fireEvent(input, "focus", event);
  await fireEvent.changeText(input, event.nativeEvent.text);
  await fireEvent(input, "submitEditing", event);
  await fireEvent(input, "blur", event);
  expect(input).toHaveDisplayValue(event.nativeEvent.text);
  expect(onFocus).toHaveBeenCalledWith(event);
  expect(onSubmitEditing).toHaveBeenCalledWith(event);
  expect(onBlur).toHaveBeenCalledWith(event);
});

it.each([
  { isDisabled: true },
  { editable: false },
  { readOnly: true },
  { accessibilityState: { disabled: true } },
])("blocks editing and submission when unavailable: %j", async (props) => {
  const onChangeText = jest.fn();
  const onSubmitEditing = jest.fn();
  await render(
    <TextArea
      {...props}
      label="Notes"
      defaultValue="Saved note"
      onChangeText={onChangeText}
      onSubmitEditing={onSubmitEditing}
    />,
  );
  const input = screen.getByLabelText("Notes");
  expect(input).toBeDisabled();
  await fireEvent.changeText(input, "Changed");
  await fireEvent(input, "submitEditing", { nativeEvent: { text: "Changed" } });
  expect(input).toHaveDisplayValue("Saved note");
  expect(onChangeText).not.toHaveBeenCalled();
  expect(onSubmitEditing).not.toHaveBeenCalled();
});

it("exposes error guidance in preference to helper text and returns to the helper when cleared", async () => {
  const view = await render(
    <TextArea
      label="Notes"
      helperText="Add useful details"
      error="A note is required"
    />,
  );
  expect(screen.getByText("A note is required")).toBeVisible();
  expect(screen.queryByText("Add useful details")).toBeNull();
  expect(screen.getByLabelText("Notes")).toHaveProp(
    "accessibilityHint",
    "Invalid. A note is required",
  );
  await view.rerender(
    <TextArea label="Notes" helperText="Add useful details" />,
  );
  expect(screen.queryByText("A note is required")).toBeNull();
  expect(screen.getByText("Add useful details")).toBeVisible();
});

it("forwards content-size changes for callers that coordinate the keyboard layout", async () => {
  const onContentSizeChange = jest.fn();
  await render(
    <TextArea
      label="Notes"
      autoGrow
      onContentSizeChange={onContentSizeChange}
    />,
  );
  const event = { nativeEvent: { contentSize: { width: 300, height: 180 } } };
  await fireEvent(screen.getByLabelText("Notes"), "contentSizeChange", event);
  expect(onContentSizeChange).toHaveBeenCalledWith(event);
});

it("never uses the placeholder as the accessible name", async () => {
  await render(<TextArea placeholder="Write a note" />);
  const input = screen.getByPlaceholderText("Write a note");
  expect(input).not.toHaveProp("accessibilityLabel", "Write a note");
  expect(screen.queryByLabelText("Write a note")).toBeNull();
});

it("announces isInvalid without changing the name and keeps the field editable", async () => {
  const onChangeText = jest.fn();
  await render(
    <TextArea
      isInvalid
      accessibilityLabel="Note"
      accessibilityHint="Required"
      onChangeText={onChangeText}
    />,
  );
  const input = screen.getByLabelText("Note");
  expect(input).toHaveProp("accessibilityHint", "Invalid. Required");
  expect(input).not.toBeDisabled();
  await fireEvent.changeText(input, "Fixed");
  expect(onChangeText).toHaveBeenCalledWith("Fixed");
});
