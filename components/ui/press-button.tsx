import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PressButtonTone = "brand" | "neutral" | "surface";
export type PressButtonSize = "hero" | "md" | "sm";

const toneClasses: Record<PressButtonTone, string> = {
  brand: "",
  neutral:
    "[--press-fill:var(--press-neutral-fill,#2c2925)] [--press-hover:var(--press-neutral-hover,#38342f)] [--press-shadow:var(--press-neutral-shadow,#161412)] text-white",
  surface:
    "[--press-fill:var(--press-surface-fill,#fffdfa)] [--press-hover:var(--press-surface-hover,#f7f3eb)] [--press-border:var(--press-surface-border,#cbc2b1)] [--press-shadow:var(--press-surface-shadow,#b3a892)] [--press-active-fill:var(--press-surface-active,#efe9dc)] text-[color:var(--press-neutral-fill,#2c2925)] disabled:opacity-100 disabled:bg-[color:var(--press-disabled-fill,#ece8dd)] disabled:border-[color:var(--press-disabled-border,#ded8cc)] disabled:text-[color:var(--press-disabled-text,#a8a091)]",
};

const sizeClasses: Record<PressButtonSize, string> = {
  hero: "h-12 min-w-48 px-8 text-base sm:h-14 sm:min-w-56 sm:px-10 sm:text-lg",
  md: "h-11 min-w-0 px-6 text-sm sm:text-base",
  sm: "h-10 min-w-0 px-5 text-sm",
};

export type PressButtonProps = {
  children: ReactNode;
  tone?: PressButtonTone;
  size?: PressButtonSize;
  fillColor?: string;
  /** Also used for the outline and pressed fill. */
  shadowColor?: string;
} & (
  | (ComponentProps<"button"> & { href?: never })
  | (Omit<ComponentProps<typeof Link>, "onClick"> & { onClick?: never })
);

export function PressButton({
  tone = "brand",
  size = "hero",
  fillColor,
  shadowColor,
  className,
  style,
  ...props
}: PressButtonProps) {
  const colors = {
    ...style,
    ...(fillColor !== undefined ? { "--press-fill": fillColor } : {}),
    ...(shadowColor !== undefined ? { "--press-shadow": shadowColor } : {}),
  } satisfies CSSProperties & Record<`--${string}`, string | undefined>;

  const classes = cn(sizeClasses[size], toneClasses[tone], className);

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
