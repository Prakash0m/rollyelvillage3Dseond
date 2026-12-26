import { type SelectableMeshProps } from '../types/scene';
import { DisplayShelves } from './DisplayShelves';
import { FloatingCabinet } from './FloatingCabinet';
import { MarblePanel } from './MarblePanel';
import { Television } from './Television';
import { WoodenSlats } from './WoodenSlats';

interface TVWallProps extends SelectableMeshProps {
  lightsOn: boolean;
  showDecor: boolean;
}

export function TVWall({ lightsOn, showDecor, selectedId, onSelect, inspectionEnabled }: TVWallProps) {
  return (
    <group name="TVFeatureWall">
      <WoodenSlats selectedId={selectedId} onSelect={onSelect} inspectionEnabled={inspectionEnabled} />
      <MarblePanel lightsOn={lightsOn} selectedId={selectedId} onSelect={onSelect} inspectionEnabled={inspectionEnabled} />
      <Television selectedId={selectedId} onSelect={onSelect} inspectionEnabled={inspectionEnabled} />
      <FloatingCabinet lightsOn={lightsOn} selectedId={selectedId} onSelect={onSelect} inspectionEnabled={inspectionEnabled} />
      <DisplayShelves
        lightsOn={lightsOn}
        showDecor={showDecor}
        selectedId={selectedId}
        onSelect={onSelect}
        inspectionEnabled={inspectionEnabled}
      />
    </group>
  );
}
