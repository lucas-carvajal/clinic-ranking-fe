import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PressButtonProps = {
  children: ReactNode;
  fillColor?: string;
  /** Also used for the outline and pressed fill. */
  shadowColor?: string;
} & (
  | (ComponentProps<"button"> & { href?: never })
  | (Omit<ComponentProps<typeof Link>, "onClick"> & { onClick?: never })
);

export function PressButton({
  fillColor,
  shadowColor,
  className,
  style,
  ...props
}: PressButtonProps) {
  const colors = {
    ...style,
    "--press-fill": fillColor,
    "--press-shadow": shadowColor,
  } satisfies CSSProperties & Record<`--${string}`, string | undefined>;

  const classes = cn(
    "h-12 min-w-48 px-8 text-base sm:h-14 sm:min-w-56 sm:px-10 sm:text-lg",
    className,
  );

  if (props.href !== undefined) {
    return (
      <Button asChild variant="brand" className={classes} style={colors}>
        <Link {...props} />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      {...props}
      variant="brand"
      className={classes}
      style={colors}
    />
  );
}
