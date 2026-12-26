import { useEffect, useId, useRef, useState } from 'react';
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
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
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
  canFullscreen: boolean;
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
  onZoomStep: (dir: -1 | 1) => void;
  statusMessage: string;
  isSceneReady: boolean;
}

function useToolbarRovingFallback(
  ref: React.RefObject<HTMLDivElement | null>,
  vertical = false
) {
  useEffect(() => {
    const bar = ref.current;
    if (!bar || 'focusGroup' in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLButtonElement>('button[type="button"]')).filter(
        (b) => b.offsetParent !== null
      );

    const syncTabStops = () => {
      const visible = getItems();
      const hasZero = visible.some((b) => b.tabIndex === 0);
      if (!hasZero && visible[0]) {
        visible.forEach((b, i) => {
          b.tabIndex = i === 0 ? 0 : -1;
        });
      }
    };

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
      const stepMap: Record<string, number> = vertical
        ? { ArrowDown: 1, ArrowUp: -1 }
        : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };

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
    window.addEventListener('resize', syncTabStops);
    return () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', syncTabStops);
    };
  }, [ref, vertical]);
}

export function ViewerUI({
  activePreset,
  onSelectPreset,
  onResetView,
  isFullscreen,
  canFullscreen,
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
  onZoomStep,
  statusMessage,
  isSceneReady,
}: ViewerUIProps) {
  const headerToolbarRef = useRef<HTMLDivElement | null>(null);
  const presetToolbarRef = useRef<HTMLDivElement | null>(null);
  const zoomToolbarRef = useRef<HTMLDivElement | null>(null);
  const toolsMenuId = useId();

  const [showReferencePeek, setShowReferencePeek] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  useToolbarRovingFallback(headerToolbarRef, false);
  useToolbarRovingFallback(presetToolbarRef, false);
  useToolbarRovingFallback(zoomToolbarRef, true);

  // Scroll active preset chip smoothly into view on mobile
  useEffect(() => {
    const bar = presetToolbarRef.current;
    if (!bar) return;
    const activeBtn = bar.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    activeBtn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activePreset]);

  // Fallback scroll fades via IntersectionObserver when scroll-driven animations aren't supported
  useEffect(() => {
    const scroller = presetToolbarRef.current;
    if (!scroller || CSS.supports('animation-timeline', 'scroll()')) return;

    const first = scroller.firstElementChild;
    const last = scroller.lastElementChild;
    if (!first || !last) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          scroller.classList.toggle(
            target === first ? 'more-start' : 'more-end',
            intersectionRatio < 1
          );
        }
      },
      { root: scroller, threshold: 1, rootMargin: '1px' }
    );

    observer.observe(first);
    observer.observe(last);
    return () => observer.disconnect();
  }, []);

  const activePresetInfo = CAMERA_PRESETS.find((p) => p.id === activePreset);

  return (
    <>
      {/* شاشة التحميل */}
      {!isSceneReady && (
        <div className="loading-overlay" role="alert" aria-busy="true">
          <div className="loading-card">
            <div className="loading-spinner" aria-hidden="true" />
            <p className="loading-title">جاري تجهيز الغرفة ثلاثية الأبعاد</p>
            <p className="loading-subtitle">
              يتم الآن بناء خامات الرخام والقماش والخشب والإضاءة الواقعية…
            </p>
          </div>
        </div>
      )}

      {/* الشريط العلوي */}
      <header className="viewer-header">
        <div className="header-top-row">
          <div className="brand-badge">
            <span className="brand-dot" aria-hidden="true" />
            <div className="brand-text">
              <h1>غرفة المعيشة الفاخرة 3D</h1>
              <p>{activePresetInfo?.label ?? 'إعادة بناء معمارية تفاعلية'}</p>
            </div>
          </div>

          {/* شريط الأدوات الرئيسي (شاشات سطح المكتب واللابتوب) */}
          <div
            ref={headerToolbarRef}
            role="toolbar"
            {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
            aria-label="أدوات العرض والتحكم"
            aria-controls="living-room-viewport"
            className="glass-toolbar"
          >
          <div role="group" aria-label="إظهار وإخفاء العناصر" className="toolbar-group desktop-only-group">
            <button
              type="button"
              className="tool-btn"
              aria-pressed={visibility.lighting}
              aria-label="تشغيل أو إطفاء الإضاءة"
              title="الإضاءة"
              onClick={onToggleLighting}
            >
              <Lightbulb size={16} aria-hidden="true" />
              <span className="btn-label">الإضاءة</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={visibility.furniture}
              aria-label="إظهار أو إخفاء الأثاث"
              title="الأثاث"
              onClick={onToggleFurniture}
            >
              <Armchair size={16} aria-hidden="true" />
              <span className="btn-label">الأثاث</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={visibility.decor}
              aria-label="إظهار أو إخفاء الديكور والنباتات"
              title="الديكور"
              onClick={onToggleDecor}
            >
              <Sparkles size={16} aria-hidden="true" />
              <span className="btn-label">الديكور</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={inspectionEnabled}
              aria-label="وضع فحص الخامات والقطع"
              title="فحص الخامات"
              onClick={onToggleInspection}
            >
              <Layers size={16} aria-hidden="true" />
              <span className="btn-label">الفحص</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-pressed={showReferencePeek}
              aria-label="مقارنة بالصورة المرجعية الأصلية"
              title="الصورة المرجعية"
              onClick={() => setShowReferencePeek((v) => !v)}
            >
              <ImageIcon size={16} aria-hidden="true" />
              <span className="btn-label">المرجع</span>
            </button>
          </div>

          <span role="separator" aria-orientation="vertical" className="toolbar-sep desktop-only-sep" />

          <div role="group" aria-label="إجراءات العرض" className="toolbar-group">
            {/* زر الإضاءة السريع للموبايل */}
            <button
              type="button"
              className="tool-btn mobile-only-btn"
              aria-pressed={visibility.lighting}
              aria-label="تشغيل أو إطفاء الإضاءة"
              title="الإضاءة"
              onClick={onToggleLighting}
            >
              <Lightbulb size={17} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="tool-btn desktop-only-btn"
              aria-label="التقاط وحفظ صورة"
              title="حفظ لقطة"
              onClick={onCaptureScreenshot}
            >
              <Camera size={16} aria-hidden="true" />
              <span className="btn-label">لقطة</span>
            </button>

            <button
              type="button"
              className="tool-btn"
              aria-label="إعادة ضبط زاوية الكاميرا"
              title="إعادة ضبط"
              onClick={onResetView}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span className="btn-label">إعادة ضبط</span>
            </button>

            {canFullscreen && (
              <button
                type="button"
                className="tool-btn"
                aria-pressed={isFullscreen}
                aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'تفعيل ملء الشاشة'}
                title={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
                onClick={onToggleFullscreen}
              >
                {isFullscreen ? (
                  <Minimize2 size={16} aria-hidden="true" />
                ) : (
                  <Maximize2 size={16} aria-hidden="true" />
                )}
                <span className="btn-label">
                  {isFullscreen ? 'تصغير' : 'ملء الشاشة'}
                </span>
              </button>
            )}

            {/* قائمة الأدوات الإضافية على الموبايل */}
            <button
              type="button"
              className="tool-btn mobile-only-btn"
              aria-expanded={mobileToolsOpen}
              aria-controls={toolsMenuId}
              aria-label="أدوات العرض الإضافية"
              title="المزيد من الأدوات"
              onClick={() => setMobileToolsOpen((o) => !o)}
            >
              <SlidersHorizontal size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
        </div>

        {/* درج أدوات الموبايل المرن */}
        {mobileToolsOpen && (
          <div id={toolsMenuId} className="mobile-tools-drawer" role="region" aria-label="قائمة أدوات الموبايل">
            <button
              type="button"
              className="drawer-btn"
              aria-pressed={visibility.furniture}
              onClick={onToggleFurniture}
            >
              <Armchair size={17} aria-hidden="true" />
              <span>الأثاث</span>
            </button>
            <button
              type="button"
              className="drawer-btn"
              aria-pressed={visibility.decor}
              onClick={onToggleDecor}
            >
              <Sparkles size={17} aria-hidden="true" />
              <span>الديكور</span>
            </button>
            <button
              type="button"
              className="drawer-btn"
              aria-pressed={inspectionEnabled}
              onClick={() => {
                onToggleInspection();
                setMobileToolsOpen(false);
              }}
            >
              <Layers size={17} aria-hidden="true" />
              <span>فحص الخامات</span>
            </button>
            <button
              type="button"
              className="drawer-btn"
              aria-pressed={showReferencePeek}
              onClick={() => {
                setShowReferencePeek((v) => !v);
                setMobileToolsOpen(false);
              }}
            >
              <ImageIcon size={17} aria-hidden="true" />
              <span>الصورة المرجعية</span>
            </button>
            <button
              type="button"
              className="drawer-btn drawer-btn-wide"
              onClick={() => {
                onCaptureScreenshot();
                setMobileToolsOpen(false);
              }}
            >
              <Camera size={17} aria-hidden="true" />
              <span>حفظ صورة من المشهد</span>
            </button>
          </div>
        )}
      </header>

      {/* شريط التقريب والتبعيد السريع (مفيد جداً باللمس بيد واحدة) */}
      <div
        ref={zoomToolbarRef}
        role="toolbar"
        aria-orientation="vertical"
        {...({ focusgroup: 'toolbar wrap block' } as Record<string, string>)}
        aria-label="أدوات التكبير والتصغير"
        aria-controls="living-room-viewport"
        className="zoom-rail"
      >
        <button
          type="button"
          className="zoom-btn"
          aria-label="تقريب الكاميرا"
          title="تقريب"
          onClick={() => onZoomStep(-1)}
        >
          <Plus size={18} aria-hidden="true" />
        </button>
        <span role="separator" aria-orientation="horizontal" className="zoom-sep" />
        <button
          type="button"
          className="zoom-btn"
          aria-label="تبعيد الكاميرا"
          title="تبعيد"
          onClick={() => onZoomStep(1)}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
      </div>

      {/* بطاقة مقارنة الصورة المرجعية */}
      {showReferencePeek && (
        <aside className="ref-peek-card" aria-label="الصورة المرجعية الأصلية">
          <div className="panel-card-header">
            <span>الصورة المرجعية الأصلية</span>
            <button
              type="button"
              className="icon-close-btn"
              aria-label="إغلاق الصورة المرجعية"
              onClick={() => setShowReferencePeek(false)}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          <img
            src={referenceImg}
            alt="الصورة المرجعية الأصلية لغرفة المعيشة الفاخرة"
            className="ref-peek-img"
          />
          <button
            type="button"
            className="ref-match-btn"
            onClick={() => {
              onSelectPreset('reference');
              setShowReferencePeek(false);
            }}
          >
            <Eye size={15} aria-hidden="true" />
            <span>مطابقة الكاميرا المرجعية</span>
          </button>
        </aside>
      )}

      {/* بطاقة فحص القطع والخامات */}
      {(selectedItem || inspectionEnabled) && (
        <aside className="inspector-card" aria-label="فحص القطع والخامات">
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
                  aria-label="إغلاق لوحة الفحص"
                  onClick={onCloseSelectedItem}
                >
                  <X size={16} aria-hidden="true" />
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
                <Focus size={15} aria-hidden="true" />
                <span>التركيز على هذه القطعة</span>
              </button>
            </>
          ) : (
            <div className="inspector-hint">
              <Layers size={16} aria-hidden="true" />
              <span>
                انقر على أي قطعة أثاث أو جدار أو ثريا أو نبتة لعرض أبعادها وخاماتها الواقعية.
              </span>
            </div>
          )}
        </aside>
      )}

      {/* شريط زوايا الكاميرا السفلي */}
      <footer className="viewer-footer">
        <div
          ref={presetToolbarRef}
          role="toolbar"
          {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
          aria-label="زوايا الكاميرا المسبقة"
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
        <p className="controls-hint controls-hint-desktop">
          اسحب للتدوير · عجلة الماوس للتكبير · الزر الأيمن للتحريك · انقر على القطع للفحص
        </p>
        <p className="controls-hint controls-hint-touch">
          اسحب بإصبع للتدوير · بإصبعين للتكبير والتحريك · المس أي قطعة للفحص
        </p>
      </footer>

      {/* منطقة إعلان الحالة لقارئات الشاشة */}
      <p role="status" className="sr-only">
        {statusMessage}
      </p>
    </>
  );
}
