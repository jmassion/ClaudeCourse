import { CanvasTemplate } from "../../templates/CanvasTemplate/CanvasTemplate";
import { Card } from "../../molecules/Card/Card";
import { Button } from "../../atoms/Button/Button";
import { Input } from "../../atoms/Input/Input";

// Living documentation: every component + its states, side by side.
// This is the "canvas" workbench referenced throughout docs/VISION.md.
export function CanvasPage() {
  return (
    <CanvasTemplate title="Design System Canvas">
      <Card
        title="Button"
        description="atoms/Button — primary, secondary, danger"
        actions={
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="danger">Danger</Button>
          </div>
        }
      />
      <Card
        title="Input"
        description="atoms/Input — text field"
        actions={<Input placeholder="Type something…" />}
      />
      <Card
        title="Card"
        description="molecules/Card — atoms composed with intent"
      />
    </CanvasTemplate>
  );
}
