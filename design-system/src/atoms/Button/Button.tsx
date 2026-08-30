import { ButtonHTMLAttributes } from "react";
import { color, radius, space, font } from "../../tokens";

export type ButtonVariant = "primary" | "secondary" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantStyles: Record<ButtonVariant, { bg: string; hoverBg: string; text: string }> = {
  primary: { bg: color.primary, hoverBg: color.primaryHover, text: "#ffffff" },
  secondary: { bg: color.surfaceRaised, hoverBg: color.border, text: color.text },
  danger: { bg: color.danger, hoverBg: "#ff7d97", text: "#ffffff" },
};

export function Button({ variant = "primary", style, children, ...rest }: ButtonProps) {
  const v = variantStyles[variant];
  return (
    <button
      {...rest}
      style={{
        background: v.bg,
        color: v.text,
        border: "none",
        borderRadius: radius.md,
        padding: `${space.sm} ${space.md}`,
        fontFamily: font.family,
        fontSize: font.size.md,
        fontWeight: font.weight.medium,
        cursor: "pointer",
        transition: "background 120ms ease",
        ...style,
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = v.hoverBg)}
      onMouseLeave={(e) => (e.currentTarget.style.background = v.bg)}
    >
      {children}
    </button>
  );
}
