import { useState } from "react";
import { CanvasPage } from "./pages/Canvas/CanvasPage";
import { PetsPage } from "./pages/Pets/PetsPage";
import { color, space, font } from "./tokens";

type Route = "canvas" | "pets";

export function App() {
  const [route, setRoute] = useState<Route>("pets");

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: space.sm,
          padding: space.sm,
          background: color.bg,
          borderBottom: `1px solid ${color.border}`,
        }}
      >
        {(["pets", "canvas"] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRoute(r)}
            style={{
              background: route === r ? color.surfaceRaised : "transparent",
              color: route === r ? color.text : color.textMuted,
              border: "none",
              borderRadius: 6,
              padding: `${space.xs} ${space.sm}`,
              fontFamily: font.family,
              fontSize: font.size.sm,
              cursor: "pointer",
            }}
          >
            {r === "pets" ? "Pets Playground" : "Design System Canvas"}
          </button>
        ))}
      </div>
      {route === "pets" ? <PetsPage /> : <CanvasPage />}
    </div>
  );
}
