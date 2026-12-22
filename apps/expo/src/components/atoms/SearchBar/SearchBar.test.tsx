import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { SearchBar } from "./SearchBar";

it("keeps a controlled query in sync while typing and clearing", async () => {
  const onClear = jest.fn();
  function ControlledSearch() {
    const [value, setValue] = useState("");
    return (
      <SearchBar value={value} onChangeText={setValue} onClear={onClear} />
    );
  }
  await render(<ControlledSearch />);
  const input = screen.getByLabelText("Search");

  expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  await fireEvent.changeText(input, "Rock festival");
  expect(screen.getByDisplayValue("Rock festival")).toBe(input);
  await fireEvent.press(screen.getByRole("button", { name: "Clear search" }));

  expect(screen.getByLabelText("Search")).toHaveDisplayValue("");
  expect(onClear).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
});

it("submits the current uncontrolled query from the keyboard", async () => {
  const onSearch = jest.fn();
  const onSubmitEditing = jest.fn();
  await render(
    <SearchBar
      defaultValue="Rock"
      onSearch={onSearch}
      onSubmitEditing={onSubmitEditing}
    />,
  );
  const input = screen.getByLabelText("Search");
  await fireEvent.changeText(input, "Rock festival");
  const event = { nativeEvent: { text: "Rock festival" } };
  await fireEvent(input, "submitEditing", event);
  expect(onSearch).toHaveBeenCalledWith("Rock festival");
  expect(onSubmitEditing).toHaveBeenCalledWith(event);
});

it("submits the compact query through its search button", async () => {
  const onSearch = jest.fn();
  await render(
    <SearchBar variant="compact" defaultValue="Rock" onSearch={onSearch} />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Submit search" }));
  expect(onSearch).toHaveBeenCalledWith("Rock");
});

it.each(["contained", "plain"] as const)(
  "keeps the %s search icon decorative, so the field and voice are the only stops at rest",
  async (variant) => {
    await render(<SearchBar variant={variant} onSearch={jest.fn()} />);
    expect(screen.getAllByRole("button")).toEqual([
      screen.getByRole("button", { name: "Voice search" }),
    ]);
  },
);

it.each(["contained", "plain"] as const)(
  "transitions %s focus, voice and back actions without replacing the input",
  async (variant) => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    const onBack = jest.fn();
    const onVoiceSearch = jest.fn();
    await render(
      <SearchBar
        variant={variant}
        onFocus={onFocus}
        onBlur={onBlur}
        onBack={onBack}
        onVoiceSearch={onVoiceSearch}
      />,
    );
    const input = screen.getByLabelText("Search");
    await fireEvent.press(screen.getByRole("button", { name: "Voice search" }));
    expect(onVoiceSearch).toHaveBeenCalledTimes(1);

    await fireEvent(input, "focus", {});
    expect(screen.queryByRole("button", { name: "Voice search" })).toBeNull();
    expect(screen.getByLabelText("Search")).toBe(input);
    await fireEvent.press(
      screen.getByRole("button", { name: "Back from search" }),
    );
    expect(onBack).toHaveBeenCalledTimes(1);
    await fireEvent(input, "blur", {});
    expect(screen.getByRole("button", { name: "Voice search" })).toBeEnabled();
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  },
);

it.each([
  { editable: false },
  { readOnly: true },
  { accessibilityState: { disabled: true } },
])("blocks editing and every action when unavailable: %j", async (props) => {
  const onChangeText = jest.fn();
  const onSearch = jest.fn();
  const onClear = jest.fn();
  const onBack = jest.fn();
  await render(
    <SearchBar
      {...props}
      defaultValue="Rock"
      onChangeText={onChangeText}
      onSearch={onSearch}
      onClear={onClear}
      onBack={onBack}
    />,
  );
  const input = screen.getByLabelText("Search");
  expect(input).toBeDisabled();
  await fireEvent.changeText(input, "Changed");
  await fireEvent(input, "submitEditing", { nativeEvent: { text: "Changed" } });
  for (const name of ["Clear search", "Back from search"]) {
    const action = screen.getByRole("button", { name });
    expect(action).toBeDisabled();
    await fireEvent.press(action);
  }
  expect(input).toHaveDisplayValue("Rock");
  for (const callback of [onChangeText, onSearch, onClear, onBack])
    expect(callback).not.toHaveBeenCalled();
});

it("retains a controlled value until its owner accepts a clear request", async () => {
  const onChangeText = jest.fn();
  const view = await render(
    <SearchBar value="Rock" onChangeText={onChangeText} />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Clear search" }));
  expect(onChangeText).toHaveBeenCalledWith("");
  expect(screen.getByLabelText("Search")).toHaveDisplayValue("Rock");
  await view.rerender(<SearchBar value="" onChangeText={onChangeText} />);
  expect(screen.getByLabelText("Search")).toHaveDisplayValue("");
});

it("shows voice search by default and hides it with hasVoiceSearch false", async () => {
  const view = await render(<SearchBar />);
  expect(screen.getByRole("button", { name: "Voice search" })).toBeEnabled();
  await view.rerender(<SearchBar hasVoiceSearch={false} />);
  expect(screen.queryByRole("button", { name: "Voice search" })).toBeNull();
});

it("keeps the placeholder as the field name while it has a value", async () => {
  await render(<SearchBar defaultValue="Website redesign" />);
  expect(screen.getByRole("search", { name: "Search" })).toHaveDisplayValue(
    "Website redesign",
  );
});

it("supports a custom accessible name", async () => {
  await render(
    <SearchBar
      accessibilityLabel="Find rock events"
      placeholder="Search events"
    />,
  );
  expect(screen.getByLabelText("Find rock events")).toHaveProp(
    "placeholder",
    "Search events",
  );
});
