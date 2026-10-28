import { chalkStroke, type ChalkProps } from "./chalk-base";

/** A faint halfway line and centre circle, for the board bands. */
export function PitchLines({
  size = 400,
  rotate = 0,
  draw = false,
  strokeWidth = 1.5,
  className,
}: ChalkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 240"
      width={size}
      height={(size * 240) / 400}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`${draw ? "chalk-fade" : ""}${className ?? ""}`}
    >
      <path
        d="M200 2v236"
        {...chalkStroke}
        data-draw=""
        strokeWidth={strokeWidth}
        strokeDasharray="6 10"
      />
      <path
        d="M200 78c24 0 43 19 43 42s-19 42-43 42-42-19-42-42 18-42 42-42"
        {...chalkStroke}
        data-draw=""
        strokeWidth={strokeWidth}
        strokeDasharray="6 10"
      />
    </svg>
  );
}
