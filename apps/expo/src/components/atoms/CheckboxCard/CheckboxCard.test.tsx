import { useState } from "react";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { CheckboxCard } from "./CheckboxCard";

it("exposes single-choice cards as radios that cannot deselect the current choice", async () => {
  function Example() {
    const [selected, setSelected] = useState("Personal");
    return (
      <>
        {["Personal", "Team"].map((title) => (
          <CheckboxCard
            key={title}
            title={title}
            selectionMode="single"
            isSelected={selected === title}
            onCheckedChange={(checked) => setSelected(checked ? title : "")}
          />
        ))}
      </>
    );
  }
  await render(<Example />);
  expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  await fireEvent.press(screen.getByRole("radio", { name: "Team" }));
  expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
  expect(screen.getByRole("radio", { name: "Personal" })).not.toBeChecked();
  await fireEvent.press(screen.getByRole("radio", { name: "Team" }));
  expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
});

it("does not select a disabled single-choice card", async () => {
  const onCheckedChange = jest.fn();
  await render(
    <CheckboxCard
      title="Standard"
      selectionMode="single"
      isDisabled
      onCheckedChange={onCheckedChange}
    />,
  );
  await fireEvent.press(screen.getByRole("radio", { name: "Standard" }));
  expect(screen.getByRole("radio", { name: "Standard" })).not.toBeChecked();
  expect(onCheckedChange).not.toHaveBeenCalled();
});

it("toggles independently from the title, description and entire card", async () => {
  function Example() {
    const [first, setFirst] = useState(false);
    const [second, setSecond] = useState(false);
    return (
      <>
        <CheckboxCard
          title="Projects"
          description="Find your next project"
          isSelected={first}
          onCheckedChange={setFirst}
        />
        <CheckboxCard
          title="Tasks"
          description="Planned for you"
          isSelected={second}
          onCheckedChange={setSecond}
        />
      </>
    );
  }
  await render(<Example />);
  await fireEvent.press(screen.getByText("Find your next project"));
  await fireEvent.press(screen.getByText("Tasks"));
  expect(screen.getByRole("checkbox", { name: "Projects" })).toBeChecked();
  expect(screen.getByRole("checkbox", { name: "Tasks" })).toBeChecked();
  await fireEvent.press(screen.getByRole("checkbox", { name: "Projects" }));
  expect(screen.getByRole("checkbox", { name: "Projects" })).not.toBeChecked();
  expect(screen.getByRole("checkbox", { name: "Tasks" })).toBeChecked();
});

it("keeps the parent's checked value authoritative", async () => {
  const onCheckedChange = jest.fn();
  await render(
    <CheckboxCard title="Projects" onCheckedChange={onCheckedChange} />,
  );
  await fireEvent.press(screen.getByRole("checkbox", { name: "Projects" }));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("checkbox", { name: "Projects" })).not.toBeChecked();
});

it("blocks selection when disabled", async () => {
  const onCheckedChange = jest.fn();
  await render(
    <CheckboxCard
      title="Projects"
      isSelected
      isDisabled
      onCheckedChange={onCheckedChange}
    />,
  );
  const card = screen.getByRole("checkbox", { name: "Projects" });
  await fireEvent.press(card);
  expect(card).toBeDisabled();
  expect(card).toBeChecked();
  expect(onCheckedChange).not.toHaveBeenCalled();
});

it("reads the description after the title as a hint", async () => {
  await render(
    <CheckboxCard title="Learn for free" description="Core features" />,
  );
  const card = screen.getByRole("checkbox", { name: "Learn for free" });
  expect(card.props.accessibilityHint).toBe("Core features");
  expect(card).not.toBeChecked();
});

it("only shows the optional artwork slot when requested", async () => {
  const view = await render(
    <CheckboxCard title="Projects" artwork={<Text>Artwork</Text>} />,
  );
  expect(
    screen.queryByText("Artwork", { includeHiddenElements: true }),
  ).toBeNull();
  await view.rerender(
    <CheckboxCard
      title="Projects"
      leadingArtwork="image"
      artwork={<Text>Artwork</Text>}
    />,
  );
  expect(
    screen.getByText("Artwork", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  expect(screen.getAllByRole("checkbox")).toHaveLength(1);
});
