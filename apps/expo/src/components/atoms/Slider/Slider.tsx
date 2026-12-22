import type { GestureResponderEvent, ViewProps } from "react-native";
import { useRef, useState } from "react";
import { View } from "react-native";
import { VariableContextProvider } from "nativewind";

type SliderValue = number | readonly [number, number];

interface SliderProps extends Omit<
  ViewProps,
  "children" | "accessibilityValue" | "accessibilityState" | "accessibilityRole"
> {
  accessibilityLabel: string;
  value: SliderValue;
  minimumValue?: number;
  maximumValue?: number;
  /** Zero means continuous. Accessibility adjustments use 1% of the interval. */
  step?: number;
  isDisabled?: boolean;
  onValueChange?: (value: SliderValue) => void;
  onSlidingStart?: (value: SliderValue) => void;
  onSlidingComplete?: (value: SliderValue) => void;
  formatValue?: (value: number) => string;
}

function Slider({
  accessibilityLabel,
  value,
  minimumValue = 0,
  maximumValue = 100,
  step = 0,
  isDisabled = false,
  onValueChange,
  onSlidingStart,
  onSlidingComplete,
  formatValue,
  className,
  onLayout,
  onFocus,
  onBlur,
  onPointerEnter,
  onPointerLeave,
  ...props
}: SliderProps) {
  const [width, setWidth] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focusedHandle, setFocusedHandle] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ handle: number; values: number[] } | null>(
    null,
  );
  const gesture = useRef<{ handle: number; values: number[] } | null>(null);
  const minimum = Number.isFinite(minimumValue) ? minimumValue : 0;
  const maximum = Number.isFinite(maximumValue)
    ? Math.max(minimum, maximumValue)
    : minimum;
  const increment = Number.isFinite(step) && step > 0 ? step : 0;
  const isRange = typeof value !== "number";
  const blocked = isDisabled || maximum === minimum;

  function normalize(candidate: number) {
    const finite = Number.isFinite(candidate) ? candidate : minimum;
    if (finite <= minimum) return minimum;
    if (finite >= maximum) return maximum;
    const snapped =
      increment > 0
        ? minimum + Math.round((finite - minimum) / increment) * increment
        : finite;
    return Math.max(minimum, Math.min(maximum, Number(snapped.toFixed(10))));
  }

  const values = (
    typeof value === "number"
      ? [normalize(value)]
      : [normalize(value[0]), normalize(value[1])]
  ).sort((a, b) => a - b);
  const first = values[0] ?? minimum;
  const last = values[1] ?? first;
  const selectedValues = drag?.values ?? values;
  const selectedFirst = selectedValues[0] ?? minimum;
  const selectedLast = selectedValues[1] ?? selectedFirst;
  const position = (current: number) =>
    maximum === minimum
      ? 0
      : ((current - minimum) / (maximum - minimum)) * width;
  const publicValue = (current: number[]): SliderValue =>
    isRange
      ? [current[0] ?? minimum, current[1] ?? minimum]
      : (current[0] ?? minimum);

  function requestChange(handle: number, candidate: number, current: number[]) {
    const next = [...current];
    const lowerBound =
      isRange && handle === 1 ? (current[0] ?? minimum) : minimum;
    const upperBound =
      isRange && handle === 0 ? (current[1] ?? maximum) : maximum;
    next[handle] = Math.max(
      lowerBound,
      Math.min(upperBound, normalize(candidate)),
    );
    if (next[handle] !== current[handle]) onValueChange?.(publicValue(next));
    return next;
  }

  function move(locationX: number) {
    if (blocked || width <= 0 || !gesture.current) return;
    const candidate =
      minimum +
      (Math.max(0, Math.min(width, locationX)) / width) * (maximum - minimum);
    gesture.current.values = requestChange(
      gesture.current.handle,
      candidate,
      gesture.current.values,
    );
    setDrag({ ...gesture.current });
  }

  function start(event: GestureResponderEvent) {
    if (blocked || width <= 0) return;
    const locationX = event.nativeEvent.locationX;
    const handle =
      isRange &&
      (Math.abs(locationX - position(last)) <
        Math.abs(locationX - position(first)) ||
        (first === last && locationX >= position(last)))
        ? 1
        : 0;
    gesture.current = { handle, values };
    onSlidingStart?.(publicValue(values));
    move(locationX);
  }

  function finish() {
    if (!gesture.current) return;
    const finalValue = publicValue(gesture.current.values);
    gesture.current = null;
    setDrag(null);
    if (!blocked) onSlidingComplete?.(finalValue);
  }

  function adjust(handle: number, action: string) {
    if (blocked || (action !== "increment" && action !== "decrement")) return;
    const amount = increment || (maximum - minimum) / 100;
    const candidate =
      (values[handle] ?? minimum) + (action === "increment" ? amount : -amount);
    const next = requestChange(handle, candidate, values);
    if (next[handle] !== values[handle]) onSlidingComplete?.(publicValue(next));
  }

  return (
    <View
      {...props}
      accessible={!isRange}
      focusable={!isRange && !blocked}
      accessibilityLabel={isRange ? undefined : accessibilityLabel}
      accessibilityRole={isRange ? undefined : "adjustable"}
      accessibilityState={{ disabled: blocked }}
      accessibilityValue={
        isRange
          ? undefined
          : {
              min: minimum,
              max: maximum,
              now: first,
              text: formatValue?.(first),
            }
      }
      accessibilityActions={
        isRange || blocked ? [] : [{ name: "increment" }, { name: "decrement" }]
      }
      onAccessibilityAction={
        isRange ? undefined : (event) => adjust(0, event.nativeEvent.actionName)
      }
      onFocus={(event) => {
        if (!isRange) setFocusedHandle(0);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (!isRange) setFocusedHandle(null);
        onBlur?.(event);
      }}
      onPointerEnter={(event) => {
        setHovered(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        setHovered(false);
        onPointerLeave?.(event);
      }}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
        onLayout?.(event);
      }}
      onStartShouldSetResponder={() => !blocked}
      onMoveShouldSetResponder={() => !blocked}
      onResponderGrant={start}
      onResponderMove={(event) => move(event.nativeEvent.locationX)}
      onResponderRelease={finish}
      onResponderTerminate={finish}
      onResponderTerminationRequest={() => false}
      hitSlop={{ top: 6, bottom: 6 }}
      className={["h-size-sm min-w-size-2xl justify-center", className]
        .filter(Boolean)
        .join(" ")}
    >
      <View
        pointerEvents="none"
        className={[
          "h-space-2 rounded-corner-radius-full",
          blocked ? "bg-semantic-bg-disabled" : "bg-semantic-accent-subtle",
        ].join(" ")}
      />
      <VariableContextProvider
        value={{
          "--slider-fill-start": isRange ? position(selectedFirst) : 0,
          "--slider-fill-width":
            position(selectedLast) - (isRange ? position(selectedFirst) : 0),
        }}
      >
        <View
          pointerEvents="none"
          className={[
            "h-space-2 rounded-corner-radius-full absolute left-[var(--slider-fill-start)] w-[var(--slider-fill-width)]",
            blocked
              ? "bg-semantic-border-disabled"
              : "bg-semantic-accent-moderate",
          ].join(" ")}
        />
      </VariableContextProvider>
      {values.map((current, index) => {
        const pressed = !blocked && drag?.handle === index;
        const focused = !blocked && focusedHandle === index;
        return (
          <VariableContextProvider
            key={index}
            value={{
              "--slider-knob-x":
                position(selectedValues[index] ?? minimum) - 22,
            }}
          >
            <View
              pointerEvents="none"
              accessible={isRange}
              focusable={isRange && !blocked}
              accessibilityRole={isRange ? "adjustable" : undefined}
              accessibilityLabel={
                isRange
                  ? `${accessibilityLabel}, ${index === 0 ? "minimum" : "maximum"}`
                  : undefined
              }
              accessibilityState={{ disabled: blocked }}
              accessibilityValue={
                isRange
                  ? {
                      min: index === 0 ? minimum : first,
                      max: index === 0 ? last : maximum,
                      now: current,
                      text: formatValue?.(current),
                    }
                  : undefined
              }
              accessibilityActions={
                blocked ? [] : [{ name: "increment" }, { name: "decrement" }]
              }
              onAccessibilityAction={(event) =>
                adjust(index, event.nativeEvent.actionName)
              }
              onFocus={isRange ? () => setFocusedHandle(index) : undefined}
              onBlur={isRange ? () => setFocusedHandle(null) : undefined}
              className="absolute top-[-6px] left-[var(--slider-knob-x)] size-[44px] items-center justify-center"
            >
              <View
                accessible={false}
                className={[
                  "size-size-xs rounded-corner-radius-full",
                  blocked
                    ? "bg-semantic-fg-disabled"
                    : pressed
                      ? "bg-semantic-accent-strong"
                      : hovered
                        ? "bg-semantic-accent-bold"
                        : "bg-semantic-accent-moderate",
                  focused
                    ? "shadow-[0px_0px_0px_4px_rgba(114,87,255,0.3)]"
                    : "shadow-[0px_1px_8px_rgba(20,20,20,0.08),0px_0px_1px_rgba(20,20,20,0.12)]",
                ].join(" ")}
              />
            </View>
          </VariableContextProvider>
        );
      })}
    </View>
  );
}

export { Slider };
export type { SliderProps, SliderValue };
