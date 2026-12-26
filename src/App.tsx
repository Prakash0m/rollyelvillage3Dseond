import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { LivingRoomScene } from './components/LivingRoomScene';
import { ViewerUI } from './components/ViewerUI';
import {
  CAMERA_PRESETS,
  type CameraPresetId,
  type InspectableItemInfo,
  type SceneVisibility,
} from './types/scene';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  const initialPreset = CAMERA_PRESETS[0];

  const [activePreset, setActivePreset] = useState<CameraPresetId>('reference');
  const [cameraGoal, setCameraGoal] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    fov: number;
    cutawayCeiling: boolean;
  }>({
    position: initialPreset.position,
    target: initialPreset.target,
    fov: initialPreset.fov,
    cutawayCeiling: Boolean(initialPreset.cutawayCeiling),
  });
  const [transitionTrigger, setTransitionTrigger] = useState(0);

  const [visibility, setVisibility] = useState<SceneVisibility>({
    furniture: true,
    decor: true,
    lighting: true,
  });

  const [inspectionEnabled, setInspectionEnabled] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InspectableItemInfo | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleSelectPreset = useCallback((id: CameraPresetId) => {
    const found = CAMERA_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setActivePreset(id);
    setCameraGoal({
      position: found.position,
      target: found.target,
      fov: found.fov,
      cutawayCeiling: Boolean(found.cutawayCeiling),
    });
    setTransitionTrigger((n) => n + 1);
    setStatusMessage(`Camera moved to ${found.label}`);
  }, []);

  const handleResetView = useCallback(() => {
    handleSelectPreset('reference');
    setSelectedItem(null);
    setStatusMessage('Camera reset to Original Reference View');
  }, [handleSelectPreset]);

  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setStatusMessage('Entered fullscreen view');
      } else {
        await document.exitFullscreen();
        setStatusMessage('Exited fullscreen view');
      }
    } catch {
      setStatusMessage('Fullscreen unavailable in this browser');
    }
  }, []);

  const handleFocusItem = useCallback((item: InspectableItemInfo) => {
    setCameraGoal({
      position: item.focusPosition,
      target: item.focusTarget,
      fov: 46,
      cutawayCeiling: false,
    });
    setTransitionTrigger((n) => n + 1);
    setStatusMessage(`Focused camera on ${item.name}`);
  }, []);

  const handleCaptureScreenshot = useCallback(() => {
    const canvas = canvasElRef.current;
    if (!canvas) {
      setStatusMessage('Screenshot failed');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `luxury-living-room-${activePreset}.png`;
      link.href = dataUrl;
      link.click();
      setStatusMessage('Screenshot saved as PNG');
    } catch {
      setStatusMessage('Screenshot export failed');
    }
  }, [activePreset]);

  return (
    <div ref={containerRef} className="viewer-shell">
      <main id="living-room-viewport" className="canvas-viewport" aria-label="Interactive 3D Luxury Living Room">
        <Canvas
          shadows="soft"
          dpr={[1, 2]}
          camera={{
            position: initialPreset.position,
            fov: initialPreset.fov,
            near: 0.1,
            far: 45,
          }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          onCreated={({ gl }) => {
            canvasElRef.current = gl.domElement;
            // Allow first frame render settle
            requestAnimationFrame(() => setIsSceneReady(true));
          }}
        >
          <color attach="background" args={['#E7E0D5']} />
          <Suspense fallback={null}>
            <LivingRoomScene
              visibility={visibility}
              selectedId={selectedItem?.id ?? null}
              onSelectItem={setSelectedItem}
              inspectionEnabled={inspectionEnabled}
              cameraPosition={cameraGoal.position}
              cameraTarget={cameraGoal.target}
              cameraFov={cameraGoal.fov}
              transitionTrigger={transitionTrigger}
              cutawayCeiling={cameraGoal.cutawayCeiling}
            />
          </Suspense>
        </Canvas>
      </main>

      <ViewerUI
        activePreset={activePreset}
        onSelectPreset={handleSelectPreset}
        onResetView={handleResetView}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        visibility={visibility}
        onToggleLighting={() =>
          setVisibility((v) => {
            const next = !v.lighting;
            setStatusMessage(next ? 'Room lighting turned on' : 'Room lighting turned off');
            return { ...v, lighting: next };
          })
        }
        onToggleFurniture={() =>
          setVisibility((v) => {
            const next = !v.furniture;
            setStatusMessage(next ? 'Furniture shown' : 'Furniture hidden');
            return { ...v, furniture: next };
          })
        }
        onToggleDecor={() =>
          setVisibility((v) => {
            const next = !v.decor;
            setStatusMessage(next ? 'Decor and plants shown' : 'Decor and plants hidden');
            return { ...v, decor: next };
          })
        }
        inspectionEnabled={inspectionEnabled}
        onToggleInspection={() =>
          setInspectionEnabled((e) => {
            const next = !e;
            setStatusMessage(next ? 'Inspection mode enabled' : 'Inspection mode disabled');
            return next;
          })
        }
        selectedItem={selectedItem}
        onCloseSelectedItem={() => setSelectedItem(null)}
        onFocusItem={handleFocusItem}
        onCaptureScreenshot={handleCaptureScreenshot}
        statusMessage={statusMessage}
        isSceneReady={isSceneReady}
      />
    </div>
  );
}

export default App;
