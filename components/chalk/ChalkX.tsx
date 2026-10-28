import { chalkStroke, type ChalkProps } from "./chalk-base";

/** A marker X. The two strokes miss their crossing point slightly, as a drawn one would. */
export function ChalkX({
  size = 40,
  rotate = 0,
  draw = false,
  strokeWidth = 2.5,
  className,
}: ChalkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`${draw ? "chalk-draw" : ""}${className ?? ""}`}
    >
      {["M8 7c8 9 16 18 25 26", "M32 9C24 17 15 25 7 33"].map((d, i) => (
        <path
          key={d}
          d={d}
          {...chalkStroke}
          strokeWidth={strokeWidth}
          pathLength={1}
          data-draw=""
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </svg>
  );
}
