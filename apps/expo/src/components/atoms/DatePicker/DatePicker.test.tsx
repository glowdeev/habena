import { fireEvent, render, screen } from "@testing-library/react-native";

import { DatePicker } from "./DatePicker";

const selected = new Date(2023, 5, 15);
const day = (name: string) => screen.getByRole("button", { name });

it("names the grid with its month and the weekday headings with full names", async () => {
  await render(<DatePicker value={selected} onChange={jest.fn()} />);
  expect(screen.getByLabelText("June 2023")).toHaveProp("role", "grid");
  expect(screen.getByLabelText("Sunday")).toHaveTextContent("S");
  expect(screen.getByLabelText("Saturday")).toHaveTextContent("S");
  expect(screen.queryByRole("button", { name: "Next month" })).toBeNull();
});

it("renders custom weekday labels and keeps full names for screen readers", async () => {
  await render(
    <DatePicker
      value={selected}
      weekdayLabels={["D", "L", "M", "X", "J", "V", "S"]}
      onChange={jest.fn()}
    />,
  );
  expect(screen.getByLabelText("Wednesday")).toHaveTextContent("X");
});

it("selects a day and blocks days before the inclusive minimum date", async () => {
  const onChange = jest.fn();
  await render(
    <DatePicker
      value={selected}
      onChange={onChange}
      minimumDate={new Date(2023, 5, 15, 23, 59)}
    />,
  );
  expect(day("June 15, 2023")).toBeSelected();
  expect(day("June 14, 2023")).toBeDisabled();
  await fireEvent.press(day("June 14, 2023"));
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent.press(day("June 20, 2023"));
  expect(onChange).toHaveBeenCalledWith(new Date(2023, 5, 20));
});

it("announces a selected day before the minimum date as selected and disabled", async () => {
  await render(
    <DatePicker
      value={selected}
      minimumDate={new Date(2023, 5, 20)}
      onChange={jest.fn()}
    />,
  );
  expect(day("June 15, 2023")).toBeSelected();
  expect(day("June 15, 2023")).toBeDisabled();
});

it("includes the last day when a month spans six calendar rows", async () => {
  const onChange = jest.fn();
  await render(
    <DatePicker value={new Date(2023, 6, 15)} onChange={onChange} />,
  );
  await fireEvent.press(day("July 31, 2023"));
  expect(onChange).toHaveBeenCalledWith(new Date(2023, 6, 31));
});

it("navigates across years and supports leap days when navigation is shown", async () => {
  const onChange = jest.fn();
  await render(
    <DatePicker
      showMonthNavigation
      value={new Date(2023, 11, 31)}
      onChange={onChange}
    />,
  );
  await fireEvent.press(day("Next month"));
  expect(screen.getByText("January 2024")).toBeTruthy();
  await fireEvent.press(day("Next month"));
  expect(
    screen.queryByRole("button", { name: "February 30, 2024" }),
  ).toBeNull();
  await fireEvent.press(day("February 29, 2024"));
  expect(onChange).toHaveBeenCalledWith(new Date(2024, 1, 29));
});

it("blocks navigation to a month before the minimum date", async () => {
  await render(
    <DatePicker
      showMonthNavigation
      value={selected}
      minimumDate={new Date(2023, 5, 1)}
      onChange={jest.fn()}
    />,
  );
  expect(day("Previous month")).toBeDisabled();
});

it("follows a controlled value change and opens an empty picker at the minimum date", async () => {
  const onChange = jest.fn();
  const view = await render(
    <DatePicker value={selected} onChange={onChange} />,
  );
  await view.rerender(
    <DatePicker value={new Date(2024, 1, 29)} onChange={onChange} />,
  );
  expect(day("February 29, 2024")).toBeSelected();
  await view.rerender(
    <DatePicker
      value={null}
      minimumDate={new Date(2999, 0, 10)}
      onChange={onChange}
    />,
  );
  expect(day("January 9, 2999")).toBeDisabled();
  expect(day("January 10, 2999")).not.toBeSelected();
});
