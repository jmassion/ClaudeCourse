import { ReactNode } from "react";
import { color, space } from "../../tokens";
import { Navbar } from "../../organisms/Navbar/Navbar";

export interface CanvasTemplateProps {
  title: string;
  onNewComponent?: () => void;
  children: ReactNode;
}

// Layout skeleton only: a navbar plus a pan-able surface for components.
// Real content (which components render on the surface) is supplied by pages.
export function CanvasTemplate({ title, onNewComponent, children }: CanvasTemplateProps) {
  return (
    <div style={{ minHeight: "100vh", background: color.bg }}>
      <Navbar title={title} onNewComponent={onNewComponent} />
      <div
        style={{
          padding: space.xl,
          display: "flex",
          flexWrap: "wrap",
          gap: space.lg,
        }}
      >
        {children}
      </div>
    </div>
  );
}
