import { useEffect, useRef, useState } from 'react';
import {
  Armchair,
  Camera,
  Eye,
  Focus,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import referenceImg from '../assets/reference/reference.jpg';
import {
  CAMERA_PRESETS,
  type CameraPresetId,
  type InspectableItemInfo,
  type SceneVisibility,
} from '../types/scene';

interface ViewerUIProps {
  activePreset: CameraPresetId;
  onSelectPreset: (id: CameraPresetId) => void;
  onResetView: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  visibility: SceneVisibility;
  onToggleLighting: () => void;
  onToggleFurniture: () => void;
  onToggleDecor: () => void;
  inspectionEnabled: boolean;
  onToggleInspection: () => void;
  selectedItem: InspectableItemInfo | null;
  onCloseSelectedItem: () => void;
  onFocusItem: (item: InspectableItemInfo) => void;
  onCaptureScreenshot: () => void;
  statusMessage: string;
  isSceneReady: boolean;
}

function useToolbarRovingFallback(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const bar = ref.current;
    if (!bar || 'focusGroup' in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLButtonElement>('button[type="button"]'));

    const items = getItems();
    items.forEach((b, i) => {
      b.tabIndex = i === 0 ? 0 : -1;
    });

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.tagName !== 'BUTTON') return;
      getItems().forEach((b) => {
        b.tabIndex = b === target ? 0 : -1;
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const currentItems = getItems();
      const idx = currentItems.indexOf(document.activeElement as HTMLButtonElement);
      if (idx === -1) return;

      const rtl = getComputedStyle(bar).direction === 'rtl';
      const stepMap: Record<string, number> = {
        ArrowRight: rtl ? -1 : 1,
        ArrowLeft: rtl ? 1 : -1,
      };

      if (e.key === 'Home') {
        e.preventDefault();
        currentItems[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        currentItems[currentItems.length - 1]?.focus();
      } else if (e.key in stepMap) {
        e.preventDefault();
        const nextIdx = (idx + stepMap[e.key] + currentItems.length) % currentItems.length;
        currentItems[nextIdx]?.focus();
      }
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);
    return () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }, [ref]);
}

export function ViewerUI({
  activePreset,
  onSelectPreset,
  onResetView,
  isFullscreen,
  onToggleFullscreen,
  visibility,
  onToggleLighting,
  onToggleFurniture,
  onToggleDecor,
  inspectionEnabled,
  onToggleInspection,
  selectedItem,
  onCloseSelectedItem,
  onFocusItem,
  onCaptureScreenshot,
  statusMessage,
  isSceneReady,
}: ViewerUIProps) {
  const headerToolbarRef = useRef<HTMLDivElement | null>(null);
  const presetToolbarRef = useRef<HTMLDivElement | null>(null);
  const [showReferencePeek, setShowReferencePeek] = useState(false);

  useToolbarRovingFallback(headerToolbarRef);
  useToolbarRovingFallback(presetToolbarRef);

  const activePresetInfo = CAMERA_PRESETS.find((p) => p.id === activePreset);

  return (
    <>
      {/* Loading Overlay */}
      {!isSceneReady && (
        <div className="loading-overlay" role="alert" aria-busy="true">
          <div className="loading-card">
            <div className="loading-spinner" aria-hidden="true" />
            <p className="loading-title">Reconstructing Living Room 3D</p>
            <p className="loading-subtitle">Generating PBR marble, upholstery, wood & lighting…</p>
          </div>
        </div>
      )}

      {/* Minimal Floating Top Header */}
      <header className="viewer-header">
        <div className="brand-badge">
          <span className="brand-dot" aria-hidden="true" />
          <div className="brand-text">
            <h1>Luxury Living Room 3D</h1>
            <p>{activePresetInfo?.label ?? 'Interactive Architectural Reconstruction'}</p>
          </div>
        </div>

        <div
          ref={headerToolbarRef}
          role="toolbar"
          {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
          aria-label="Viewer Controls"
          aria-controls="living-room-viewport"
          className="glass-toolbar"
        >
          <div role="group" aria-label="Scene Toggles" className="toolbar-group">
            <button
              type="button"
              className="tool-btn"
              aria-pressed={visibility.lighting}
              aria-label="Toggle Room Lighting"
              title="Lighting ON/OFF"
              onClick={onToggleLighting}
            >
              <Lightbulb size={16} aria-hidden="true" />
              <span className="btn-label">Lights</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={visibility.furniture}
              aria-label="Toggle Furniture Visibility"
              title="Furniture Visibility"
              onClick={onToggleFurniture}
            >
              <Armchair size={16} aria-hidden="true" />
              <span className="btn-label">Furniture</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={visibility.decor}
              aria-label="Toggle Plants and Decor"
              title="Decor & Plants"
              onClick={onToggleDecor}
            >
              <Sparkles size={16} aria-hidden="true" />
              <span className="btn-label">Decor</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={inspectionEnabled}
              aria-label="Material & Object Inspection Mode"
              title="Material & Object Inspection"
              onClick={onToggleInspection}
            >
              <Layers size={16} aria-hidden="true" />
              <span className="btn-label">Inspect</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={showReferencePeek}
              aria-label="Compare Original Reference Photo"
              title="Compare Reference Photo"
              onClick={() => setShowReferencePeek((v) => !v)}
            >
              <ImageIcon size={16} aria-hidden="true" />
              <span className="btn-label">Ref</span>
            </button>
          </div>

          <span role="separator" aria-orientation="vertical" className="toolbar-sep" />

          <div role="group" aria-label="Viewport Actions" className="toolbar-group">
            <button
              type="button"
              className="tool-btn"
              aria-label="Export Screenshot"
              title="Screenshot Export"
              onClick={onCaptureScreenshot}
            >
              <Camera size={16} aria-hidden="true" />
              <span className="btn-label">Shot</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-label="Reset Camera View"
              title="Reset View"
              onClick={onResetView}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span className="btn-label">Reset</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={isFullscreen}
              aria-label="Toggle Fullscreen"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              onClick={onToggleFullscreen}
            >
              {isFullscreen ? (
                <Minimize2 size={16} aria-hidden="true" />
              ) : (
                <Maximize2 size={16} aria-hidden="true" />
              )}
              <span className="btn-label">{isFullscreen ? 'Exit' : 'Full'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Optional Original Reference Photo Comparison Card */}
      {showReferencePeek && (
        <aside className="ref-peek-card" aria-label="Original Reference Photograph">
          <div className="panel-card-header">
            <span>Original Reference Photo</span>
            <button
              type="button"
              className="icon-close-btn"
              aria-label="Close reference photo"
              onClick={() => setShowReferencePeek(false)}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
          <img
            src={referenceImg}
            alt="Original luxury living room reference photograph"
            className="ref-peek-img"
          />
          <button
            type="button"
            className="ref-match-btn"
            onClick={() => onSelectPreset('reference')}
          >
            <Eye size={14} aria-hidden="true" />
            <span>Snap to Reference Camera</span>
          </button>
        </aside>
      )}

      {/* Selected Object & PBR Material Inspection Card */}
      {(selectedItem || inspectionEnabled) && (
        <aside className="inspector-card" aria-label="Object and Material Inspector">
          {selectedItem ? (
            <>
              <div className="panel-card-header">
                <div>
                  <span className="item-category">{selectedItem.category}</span>
                  <h2>{selectedItem.name}</h2>
                </div>
                <button
                  type="button"
                  className="icon-close-btn"
                  aria-label="Close inspector"
                  onClick={onCloseSelectedItem}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
              <p className="item-dims">{selectedItem.dimensions}</p>
              <p className="item-desc">{selectedItem.description}</p>
              <div className="material-chips">
                {selectedItem.materials.map((mat) => (
                  <span key={mat} className="material-chip">
                    {mat}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="focus-item-btn"
                onClick={() => onFocusItem(selectedItem)}
              >
                <Focus size={14} aria-hidden="true" />
                <span>Focus Camera on Item</span>
              </button>
            </>
          ) : (
            <div className="inspector-hint">
              <Layers size={16} aria-hidden="true" />
              <span>Click any furniture item, wall, light, or plant in the room to inspect its geometry and PBR materials.</span>
            </div>
          )}
        </aside>
      )}

      {/* Bottom Camera Preset Selector Bar */}
      <footer className="viewer-footer">
        <div
          ref={presetToolbarRef}
          role="toolbar"
          {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
          aria-label="Camera Presets"
          aria-controls="living-room-viewport"
          className="presets-bar"
        >
          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-btn"
              aria-pressed={activePreset === preset.id}
              title={preset.description}
              onClick={() => onSelectPreset(preset.id)}
            >
              {preset.shortLabel}
            </button>
          ))}
        </div>
        <p className="controls-hint">
          Drag to orbit · Scroll to zoom · Right-drag to pan · Click objects to inspect
        </p>
      </footer>

      {/* Live region outside toolbars for screen reader feedback */}
      <p role="status" className="sr-only">
        {statusMessage}
      </p>
    </>
  );
}
