import { InputHTMLAttributes } from "react";
import { color, radius, space, font } from "../../tokens";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ style, ...rest }: InputProps) {
  return (
    <input
      {...rest}
      style={{
        background: color.surface,
        color: color.text,
        border: `1px solid ${color.border}`,
        borderRadius: radius.sm,
        padding: `${space.sm} ${space.md}`,
        fontFamily: font.family,
        fontSize: font.size.md,
        outline: "none",
        ...style,
      }}
    />
  );
}
