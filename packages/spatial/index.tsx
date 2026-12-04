"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

export type SpatialDockMode =
  | "docked-right"
  | "docked-left"
  | "docked-bottom"
  | "floating";

export function quantizeToGrid(value: number, step = 8): number {
  return Math.round(value / step) * step;
}

export function computeMagneticDockSnap(params: {
  readonly offsetX: number;
  readonly offsetY: number;
  readonly stageWidth: number;
  readonly stageHeight: number;
  readonly snapThreshold?: number;
}): SpatialDockMode | null {
  const threshold = params.snapThreshold ?? 16;
  if (params.offsetX <= -Math.max(threshold, params.stageWidth * 0.42)) {
    return "docked-left";
  }
  if (params.offsetX >= threshold) {
    return "docked-right";
  }
  if (params.offsetY >= Math.max(threshold * 4, params.stageHeight * 0.35)) {
    return "docked-bottom";
  }
  return null;
}

export interface SpatialWorkspaceProps {
  readonly main: ReactNode;
  readonly inspectorTitle: string;
  readonly inspectorChildren: ReactNode;
  readonly defaultDock?: SpatialDockMode;
}

export function SpatialWorkspace({
  main,
  inspectorTitle,
  inspectorChildren,
  defaultDock = "docked-right",
}: SpatialWorkspaceProps) {
  const [dock, setDock] = useState<SpatialDockMode>(defaultDock);
  const [offset, setOffset] = useState<{ readonly x: number; readonly y: number }>({
    x: 0,
    y: 0,
  });
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragOriginRef = useRef<{
    readonly pointerX: number;
    readonly pointerY: number;
    readonly baseX: number;
    readonly baseY: number;
  } | null>(null);

  function selectDock(next: SpatialDockMode) {
    setDock(next);
    setOffset({ x: 0, y: 0 });
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (dock !== "floating") return;
    if ((event.target as HTMLElement).closest("button, input, select, a")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      baseX: offset.x,
      baseY: offset.y,
    };
    setDragging(true);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragOriginRef.current || dock !== "floating") return;
    const rawX = dragOriginRef.current.baseX + (event.clientX - dragOriginRef.current.pointerX);
    const rawY = dragOriginRef.current.baseY + (event.clientY - dragOriginRef.current.pointerY);
    setOffset({
      x: quantizeToGrid(rawX, 8),
      y: quantizeToGrid(rawY, 8),
    });
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragOriginRef.current || dock !== "floating") return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    const stageRect = stageRef.current?.getBoundingClientRect();
    if (stageRect) {
      const snapped = computeMagneticDockSnap({
        offsetX: offset.x,
        offsetY: offset.y,
        stageWidth: stageRect.width,
        stageHeight: stageRect.height,
        snapThreshold: 16,
      });
      if (snapped) {
        setDock(snapped);
        setOffset({ x: 0, y: 0 });
      }
    }
    dragOriginRef.current = null;
    setDragging(false);
  }

  const inspectorPanel = (
    <aside
      aria-label={inspectorTitle}
      className="aj-material-glass aj-spatial-inspector"
      data-floating={dock === "floating" ? "true" : "false"}
      data-dragging={dragging ? "true" : "false"}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={
        dock === "floating"
          ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
          : undefined
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        <strong style={{ fontSize: "var(--aj-size-small)" }}>{inspectorTitle}</strong>
        <div className="aj-spatial-dock-bar" role="group" aria-label="Inspector dock position">
          {(
            [
              ["docked-left", "Left"],
              ["docked-right", "Right"],
              ["docked-bottom", "Bottom"],
              ["floating", "Float"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className="aj-spatial-dock-btn"
              aria-pressed={dock === mode}
              onClick={() => selectDock(mode)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {inspectorChildren}
    </aside>
  );

  return (
    <div ref={stageRef} className="aj-spatial-stage" data-dock={dock}>
      {dock === "docked-left" ? (
        <>
          {inspectorPanel}
          <div style={{ minWidth: 0 }}>{main}</div>
        </>
      ) : (
        <>
          <div style={{ minWidth: 0 }}>{main}</div>
          {inspectorPanel}
        </>
      )}
    </div>
  );
}
