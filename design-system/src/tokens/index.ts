// Single source of truth for design tokens. No component should hardcode
// a color, spacing, or type value that isn't derived from here.

export const color = {
  bg: "#0b0d12",
  surface: "#14171f",
  surfaceRaised: "#1c202b",
  border: "#2a2f3d",
  text: "#e8eaf0",
  textMuted: "#9aa1b2",
  primary: "#7c5cff",
  primaryHover: "#8f72ff",
  danger: "#ff5c7c",
  success: "#4ade80",
} as const;

export const space = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "40px",
} as const;

export const radius = {
  sm: "6px",
  md: "10px",
  lg: "16px",
  pill: "999px",
} as const;

export const font = {
  family: "'Inter', system-ui, sans-serif",
  size: {
    sm: "13px",
    md: "15px",
    lg: "20px",
    xl: "28px",
  },
  weight: {
    regular: 400,
    medium: 500,
    bold: 700,
  },
} as const;

export type Color = keyof typeof color;
export type Space = keyof typeof space;
