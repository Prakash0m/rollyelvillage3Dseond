import { useCallback, useRef } from 'react';
import {
  type InspectableItemInfo,
  type SceneVisibility,
} from '../types/scene';
import { CameraControls, type ZoomCommand } from './CameraControls';
import { Ceiling } from './Ceiling';
import { Chandelier } from './Chandelier';
import { CoffeeTable } from './CoffeeTable';
import { Curtains } from './Curtains';
import { Lighting } from './Lighting';
import { Plants } from './Plants';
import { RoomStructure } from './RoomStructure';
import { Rug } from './Rug';
import { Sofa } from './Sofa';
import { TVWall } from './TVWall';
import { WallPaintings } from './WallPaintings';
import { Window } from './Window';

interface LivingRoomSceneProps {
  visibility: SceneVisibility;
  selectedId: string | null;
  onSelectItem: (item: InspectableItemInfo | null) => void;
  inspectionEnabled: boolean;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  cameraFov: number;
  transitionTrigger: number;
  cutawayCeiling: boolean;
  zoomCommand: ZoomCommand | null;
}

export function LivingRoomScene({
  visibility,
  selectedId,
  onSelectItem,
  inspectionEnabled,
  cameraPosition,
  cameraTarget,
  cameraFov,
  transitionTrigger,
  cutawayCeiling,
  zoomCommand,
}: LivingRoomSceneProps) {
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const wasDragRef = useRef(false);

  const handleSelect = useCallback(
    (item: InspectableItemInfo) => {
      if (wasDragRef.current) return;
      onSelectItem(item);
    },
    [onSelectItem]
  );

  return (
    <group
      onPointerDown={(e) => {
        downPosRef.current = { x: e.clientX, y: e.clientY };
        wasDragRef.current = false;
      }}
      onPointerUp={(e) => {
        if (!downPosRef.current) return;
        const dist = Math.hypot(
          e.clientX - downPosRef.current.x,
          e.clientY - downPosRef.current.y
        );
        // Allow slightly higher tap jitter on touchscreens
        const threshold = e.pointerType === 'touch' ? 12 : 6;
        wasDragRef.current = dist > threshold;
      }}
      onPointerMissed={() => {
        if (!wasDragRef.current) onSelectItem(null);
      }}
    >
      <Lighting lightsOn={visibility.lighting} />

      <CameraControls
        desiredPosition={cameraPosition}
        desiredTarget={cameraTarget}
        desiredFov={cameraFov}
        transitionTrigger={transitionTrigger}
        cutawayCeiling={cutawayCeiling}
        zoomCommand={zoomCommand}
      />

      <RoomStructure
        selectedId={selectedId}
        onSelect={handleSelect}
        inspectionEnabled={inspectionEnabled}
        cutawayCeiling={cutawayCeiling}
      />

      <Ceiling
        lightsOn={visibility.lighting}
        cutawayCeiling={cutawayCeiling}
        selectedId={selectedId}
        onSelect={handleSelect}
        inspectionEnabled={inspectionEnabled}
      />

      <Chandelier
        lightsOn={visibility.lighting}
        cutawayCeiling={cutawayCeiling}
        selectedId={selectedId}
        onSelect={handleSelect}
        inspectionEnabled={inspectionEnabled}
      />

      <Window
        selectedId={selectedId}
        onSelect={handleSelect}
        inspectionEnabled={inspectionEnabled}
      />

      {visibility.furniture && (
        <>
          <Curtains
            selectedId={selectedId}
            onSelect={handleSelect}
            inspectionEnabled={inspectionEnabled}
          />

          <Rug
            selectedId={selectedId}
            onSelect={handleSelect}
            inspectionEnabled={inspectionEnabled}
          />

          <Sofa
            selectedId={selectedId}
            onSelect={handleSelect}
            inspectionEnabled={inspectionEnabled}
          />

          <CoffeeTable
            selectedId={selectedId}
            onSelect={handleSelect}
            inspectionEnabled={inspectionEnabled}
          />

          <TVWall
            lightsOn={visibility.lighting}
            showDecor={visibility.decor}
            selectedId={selectedId}
            onSelect={handleSelect}
            inspectionEnabled={inspectionEnabled}
          />

          {visibility.decor && (
            <>
              <WallPaintings
                selectedId={selectedId}
                onSelect={handleSelect}
                inspectionEnabled={inspectionEnabled}
              />

              <Plants
                selectedId={selectedId}
                onSelect={handleSelect}
                inspectionEnabled={inspectionEnabled}
              />
            </>
          )}
        </>
      )}
    </group>
  );
}
