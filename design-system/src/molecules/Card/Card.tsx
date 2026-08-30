import { ReactNode } from "react";
import { color, radius, space, font } from "../../tokens";

export interface CardProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function Card({ title, description, actions }: CardProps) {
  return (
    <div
      style={{
        background: color.surface,
        border: `1px solid ${color.border}`,
        borderRadius: radius.lg,
        padding: space.lg,
        display: "flex",
        flexDirection: "column",
        gap: space.sm,
        minWidth: 220,
      }}
    >
      <h3 style={{ margin: 0, fontFamily: font.family, fontSize: font.size.lg, color: color.text }}>
        {title}
      </h3>
      {description && (
        <p style={{ margin: 0, fontFamily: font.family, fontSize: font.size.sm, color: color.textMuted }}>
          {description}
        </p>
      )}
      {actions && <div style={{ marginTop: space.sm }}>{actions}</div>}
    </div>
  );
}
