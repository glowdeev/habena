"use client";

import type { KeyboardEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";

import { IconOutlineChevronLeft } from "../icons/outline/arrows/IconOutlineChevronLeft";
import { IconOutlineChevronRight } from "../icons/outline/arrows/IconOutlineChevronRight";
import { cn } from "../utils/cn";

interface DatePickerProps {
  /** Selected local calendar day; null means no selection. Time of day is ignored. */
  value: Date | null;
  onChange: (date: Date) => void;
  /** Earliest selectable day, inclusive. */
  minDate?: Date;
  // No Figma design yet.
  /** Latest selectable day, inclusive. */
  maxDate?: Date;
  /** Month shown first when there is no value; defaults to today. */
  initialMonth?: Date;
  className?: string;
}

// The app has no locale source yet; dates are formatted as en-US like the mobile atom.
const locale = "en-US";
// January 1, 2023 is a Sunday, so these seven dates give Sunday-first weekdays.
const week = Array.from(
  { length: 7 },
  (_, index) => new Date(2023, 0, index + 1),
);
const weekdayNames = week.map((date) =>
  date.toLocaleDateString(locale, { weekday: "long" }),
);
const weekdayLetters = week.map((date) =>
  date.toLocaleDateString(locale, { weekday: "narrow" }),
);

function dayTime(date?: Date | null) {
  if (!date || !Number.isFinite(date.getTime())) return undefined;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

function monthStart(time: number) {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), 1).getTime();
}

function addDays(time: number, days: number) {
  const date = new Date(time);
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
  ).getTime();
}

function addMonths(time: number, months: number) {
  const date = new Date(time);
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(date.getDate(), lastDay),
  ).getTime();
}

function formatDay(time: number) {
  return new Date(time).toLocaleDateString(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function DatePicker({
  value,
  onChange,
  minDate,
  maxDate,
  initialMonth,
  className,
}: DatePickerProps) {
  const titleId = useId();
  const valueTime = dayTime(value);
  const minTime = dayTime(minDate) ?? -Infinity;
  const maxTime = dayTime(maxDate) ?? Infinity;
  const [view, setView] = useState(() => {
    const start =
      valueTime ?? dayTime(initialMonth) ?? dayTime(new Date()) ?? 0;
    return {
      value: valueTime,
      month: monthStart(Math.min(maxTime, Math.max(minTime, start))),
    };
  });
  const [focusedTime, setFocusedTime] = useState<number | null>(null);
  const shouldFocus = useRef(false);
  const grid = useRef<HTMLTableElement>(null);

  // A new value from outside moves the calendar to its month.
  if (view.value !== valueTime) {
    setView({
      value: valueTime,
      month: valueTime === undefined ? view.month : monthStart(valueTime),
    });
  }

  const month = new Date(view.month);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstWeekday = month.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const weeks = Math.ceil((firstWeekday + daysInMonth) / 7);
  const monthName = month.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
  const lastOfPrevious = new Date(year, monthIndex, 0).getTime();
  const firstOfNext = new Date(year, monthIndex + 1, 1).getTime();
  const previousBlocked = lastOfPrevious < minTime;
  const nextBlocked = firstOfNext > maxTime;
  const isEnabled = (time: number) => time >= minTime && time <= maxTime;
  const inMonth = (time: number) => monthStart(time) === view.month;
  const firstEnabled = Array.from({ length: daysInMonth }, (_, index) =>
    new Date(year, monthIndex, index + 1).getTime(),
  ).find(isEnabled);
  const tabTarget =
    focusedTime !== null && inMonth(focusedTime) && isEnabled(focusedTime)
      ? focusedTime
      : valueTime !== undefined && inMonth(valueTime) && isEnabled(valueTime)
        ? valueTime
        : firstEnabled;

  function showMonth(time: number) {
    setView((current) => ({ ...current, month: monthStart(time) }));
  }

  function handleDayKeyDown(time: number, event: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowLeft: addDays(time, -1),
      ArrowRight: addDays(time, 1),
      ArrowUp: addDays(time, -7),
      ArrowDown: addDays(time, 7),
      Home: addDays(time, -new Date(time).getDay()),
      End: addDays(time, 6 - new Date(time).getDay()),
      PageUp: addMonths(time, -1),
      PageDown: addMonths(time, 1),
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (!isEnabled(target)) return;
    shouldFocus.current = true;
    setFocusedTime(target);
    if (!inMonth(target)) showMonth(target);
  }

  useEffect(() => {
    if (!shouldFocus.current || focusedTime === null) return;
    shouldFocus.current = false;
    grid.current
      ?.querySelector<HTMLButtonElement>(`[data-day="${focusedTime}"]`)
      ?.focus();
  }, [focusedTime, view.month]);

  return (
    <div
      data-slot="date-picker"
      className={cn(
        "bg-semantic-bg-canvas rounded-corner-radius-lg w-full max-w-[370px] p-[9px] font-sans",
        className,
      )}
    >
      <div className="mb-space-2 flex items-center">
        <button
          type="button"
          aria-label="Previous month"
          disabled={previousBlocked}
          onClick={() => showMonth(lastOfPrevious)}
          className="size-size-md rounded-corner-radius-full text-semantic-accent-bold hover:bg-semantic-accent-subtle disabled:text-semantic-fg-disabled flex cursor-pointer items-center justify-center outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)] disabled:cursor-not-allowed disabled:bg-transparent"
        >
          <IconOutlineChevronLeft aria-hidden className="size-size-xs" />
        </button>
        <p
          id={titleId}
          aria-live="polite"
          className="text-typography-font-size-sm font-typography-font-weight-bold text-semantic-fg-base flex-1 text-center"
        >
          {monthName}
        </p>
        <button
          type="button"
          aria-label="Next month"
          disabled={nextBlocked}
          onClick={() => showMonth(firstOfNext)}
          className="size-size-md rounded-corner-radius-full text-semantic-accent-bold hover:bg-semantic-accent-subtle disabled:text-semantic-fg-disabled flex cursor-pointer items-center justify-center outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)] disabled:cursor-not-allowed disabled:bg-transparent"
        >
          <IconOutlineChevronRight aria-hidden className="size-size-xs" />
        </button>
      </div>
      <table
        ref={grid}
        role="grid"
        aria-labelledby={titleId}
        className="mx-auto w-full max-w-[352px] border-separate border-spacing-y-[8px]"
      >
        <thead>
          <tr>
            {weekdayNames.map((weekday, index) => (
              <th
                key={weekday}
                scope="col"
                abbr={weekday}
                className="h-size-md text-typography-font-size-xs font-typography-font-weight-bold text-semantic-fg-base text-center leading-none"
              >
                {weekdayLetters[index]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, row) => (
            <tr key={row}>
              {weekdayNames.map((weekday, column) => {
                const day = row * 7 + column - firstWeekday + 1;
                if (day < 1 || day > daysInMonth)
                  return <td key={weekday} role="presentation" />;
                const time = new Date(year, monthIndex, day).getTime();
                const enabled = isEnabled(time);
                const selected = time === valueTime;

                return (
                  <td key={weekday} role="gridcell" aria-selected={selected}>
                    <button
                      type="button"
                      data-day={time}
                      aria-label={formatDay(time)}
                      disabled={!enabled}
                      tabIndex={time === tabTarget ? 0 : -1}
                      onClick={() => {
                        setFocusedTime(time);
                        onChange(new Date(time));
                      }}
                      onKeyDown={(event) => handleDayKeyDown(time, event)}
                      onFocus={() => setFocusedTime(time)}
                      className={cn(
                        // The hover and pressed tints are raw values in Figma; no token exists.
                        "size-size-md rounded-corner-radius-full text-typography-font-size-sm font-typography-font-weight-bold mx-auto flex cursor-pointer items-center justify-center leading-none transition-colors outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)] disabled:cursor-not-allowed",
                        !enabled
                          ? cn(
                              "text-semantic-fg-disabled",
                              selected && "bg-semantic-bg-disabled",
                            )
                          : selected
                            ? "bg-semantic-accent-moderate text-semantic-accent-on-accent hover:bg-semantic-accent-bold active:bg-semantic-accent-strong"
                            : "bg-semantic-bg-canvas text-semantic-accent-bold hover:bg-[#F0EDFF] active:bg-[#DBD4FF]",
                      )}
                    >
                      {day}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { DatePicker };
export type { DatePickerProps };
