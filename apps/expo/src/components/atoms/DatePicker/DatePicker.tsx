import { useState } from "react";
import { Pressable, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineChevronLeft, IconOutlineChevronRight } from "../../icons";

interface DatePickerProps {
  /** Selected local calendar day; null means no selection. Time of day is ignored. */
  value?: Date | null;
  onChange: (date: Date) => void;
  /** Earliest selectable day, inclusive. Time of day is ignored. */
  minimumDate?: Date;
  /** Seven weekday headings, Sunday first. */
  weekdayLabels?: readonly string[];
  // No Figma design yet.
  showMonthNavigation?: boolean;
}

// The app has no locale source yet, so dates are formatted as en-US.
const locale = "en-US";
// January 1, 2023 is a Sunday, so these seven dates give Sunday-first weekdays.
const week = Array.from(
  { length: 7 },
  (_, index) => new Date(2023, 0, index + 1),
);
const weekdayNames = week.map((date) =>
  date.toLocaleDateString(locale, { weekday: "long" }),
);
const defaultWeekdayLabels = week.map((date) =>
  date.toLocaleDateString(locale, { weekday: "narrow" }),
);
// includeFontPadding is Android-only and has no NativeWind utility.
const textStyle = { includeFontPadding: false };

function dateTime(date?: Date | null) {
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

function formatDate(time: number) {
  return new Date(time).toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function DatePicker({
  value = null,
  onChange,
  minimumDate,
  weekdayLabels = defaultWeekdayLabels,
  showMonthNavigation = false,
}: DatePickerProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const valueTime = dateTime(value);
  const minTime = dateTime(minimumDate) ?? -Infinity;
  const startingTime = Math.max(
    minTime,
    valueTime ?? dateTime(new Date()) ?? 0,
  );
  const [calendarState, setCalendarState] = useState(() => ({
    anchor: startingTime,
    month: monthStart(startingTime),
  }));
  const [pressedDay, setPressedDay] = useState<number | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const currentMonth = new Date(calendarState.month);
  const year = currentMonth.getFullYear();
  const monthIndex = currentMonth.getMonth();
  const firstWeekday = currentMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const weeks = Math.ceil((firstWeekday + daysInMonth) / 7);
  const monthName = currentMonth.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
  const previousBlocked = new Date(year, monthIndex, 0).getTime() < minTime;

  if (calendarState.anchor !== startingTime) {
    setCalendarState({ anchor: startingTime, month: monthStart(startingTime) });
  }

  function setMonth(month: number) {
    setCalendarState({ anchor: startingTime, month });
  }

  return (
    <View className="bg-semantic-bg-canvas rounded-corner-radius-lg w-full p-[9px]">
      {showMonthNavigation && (
        <View className="mb-space-2 flex-row items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            accessibilityState={{ disabled: previousBlocked }}
            disabled={previousBlocked}
            onPress={() =>
              setMonth(new Date(year, monthIndex - 1, 1).getTime())
            }
            className="size-size-md items-center justify-center"
          >
            <IconOutlineChevronLeft
              accessible={false}
              size={getTokenValue("size/xs")}
              color={getTokenValue(
                previousBlocked
                  ? "semantic/fg/disabled"
                  : "semantic/accent/bold",
                mode,
              )}
            />
          </Pressable>
          <Text
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
            className="text-typography-font-size-sm font-typography-font-weight-bold text-semantic-fg-base flex-1 text-center font-sans"
          >
            {monthName}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            onPress={() =>
              setMonth(new Date(year, monthIndex + 1, 1).getTime())
            }
            className="size-size-md items-center justify-center"
          >
            <IconOutlineChevronRight
              accessible={false}
              size={getTokenValue("size/xs")}
              color={getTokenValue("semantic/accent/bold", mode)}
            />
          </Pressable>
        </View>
      )}
      <View
        role="grid"
        accessibilityLabel={monthName}
        className="gap-space-2 w-full max-w-[352px] self-center"
      >
        <View className="flex-row justify-between">
          {weekdayNames.map((weekday, index) => (
            <View
              key={weekday}
              className="h-size-md w-size-md shrink items-center justify-center"
            >
              <Text
                accessibilityLabel={weekday}
                className="text-typography-font-size-xs font-typography-font-weight-bold text-semantic-fg-base text-center font-sans leading-none"
                style={textStyle}
              >
                {weekdayLabels[index]}
              </Text>
            </View>
          ))}
        </View>
        {Array.from({ length: weeks }, (_, row) => (
          <View key={row} className="flex-row justify-between">
            {weekdayNames.map((weekday, index) => {
              const day = row * 7 + index - firstWeekday + 1;
              if (day < 1 || day > daysInMonth)
                return (
                  <View
                    key={weekday}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    className="bg-semantic-bg-canvas rounded-corner-radius-full w-size-md aspect-square shrink"
                  />
                );
              const time = new Date(year, monthIndex, day).getTime();
              const isDisabled = time < minTime;
              const isSelected = time === valueTime;
              const pressed = pressedDay === time;
              const hovered = hoveredDay === time;

              return (
                <View key={weekday} className="w-size-md shrink">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={formatDate(time)}
                    accessibilityState={{
                      disabled: isDisabled,
                      selected: isSelected,
                    }}
                    disabled={isDisabled}
                    onPress={() => {
                      if (!isDisabled) onChange(new Date(time));
                    }}
                    onPressIn={() => setPressedDay(time)}
                    onPressOut={() => setPressedDay(null)}
                    onHoverIn={() => setHoveredDay(time)}
                    onHoverOut={() => setHoveredDay(null)}
                    className={[
                      "rounded-corner-radius-full aspect-square w-full items-center justify-center",
                      isDisabled
                        ? isSelected
                          ? "bg-semantic-bg-disabled"
                          : ""
                        : isSelected
                          ? pressed
                            ? "bg-semantic-accent-strong"
                            : hovered
                              ? "bg-semantic-accent-bold"
                              : "bg-semantic-accent-moderate"
                          : pressed
                            ? "bg-[#DBD4FF]"
                            : hovered
                              ? "bg-[#F0EDFF]"
                              : "bg-semantic-bg-canvas",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <Text
                      className={[
                        "text-typography-font-size-sm font-typography-font-weight-bold w-full text-center font-sans leading-none",
                        isDisabled
                          ? "text-semantic-fg-disabled"
                          : isSelected
                            ? "text-semantic-accent-on-accent"
                            : "text-semantic-accent-bold",
                      ].join(" ")}
                      style={textStyle}
                    >
                      {day}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

export { DatePicker };
export type { DatePickerProps };
