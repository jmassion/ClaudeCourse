import { color, space, font } from "../../tokens";
import { Button } from "../../atoms/Button/Button";

export interface NavbarProps {
  title: string;
  onNewComponent?: () => void;
}

export function Navbar({ title, onNewComponent }: NavbarProps) {
  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: `${space.md} ${space.lg}`,
        borderBottom: `1px solid ${color.border}`,
        background: color.bg,
      }}
    >
      <span style={{ fontFamily: font.family, fontSize: font.size.lg, fontWeight: font.weight.bold, color: color.text }}>
        {title}
      </span>
      {onNewComponent && (
        <Button variant="secondary" onClick={onNewComponent}>
          + Component
        </Button>
      )}
    </nav>
  );
}
