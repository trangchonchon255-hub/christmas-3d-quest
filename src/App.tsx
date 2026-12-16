import React, { useEffect } from 'react';
import { ChristmasWorld } from './components/scene/ChristmasWorld';
import { WelcomeModal } from './components/ui/WelcomeModal';
import { GiftCreatorDrawer } from './components/ui/GiftCreatorDrawer';
import { HUD } from './components/ui/HUD';
import { MemoryModal } from './components/ui/MemoryModal';
import { SpecialTileModal } from './components/ui/SpecialTileModal';
import { TreasureModal } from './components/ui/TreasureModal';
import { TreePhotoLightbox } from './components/ui/TreePhotoLightbox';
import { useGameStore } from './store/useGameStore';
import { decodeGiftFromHash } from './utils/shareLink';
import { musicBoxEngine } from './audio/musicBoxEngine';

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#050918] text-slate-200 p-6 text-center">
          <div className="max-w-md rounded-2xl border border-amber-300/25 bg-slate-900/90 p-6">
            <h2 className="font-display text-xl font-bold text-amber-200">
              Không thể khởi tạo khung cảnh 3D
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Trình duyệt hiện tại có thể đang tắt WebGL hoặc tăng tốc phần cứng. Vui lòng bật WebGL và tải lại trang.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const applyGiftPayload = useGameStore((s) => s.applyGiftPayload);

  useEffect(() => {
    const syncFromHash = () => {
      const payload = decodeGiftFromHash(window.location.hash);
      if (payload) {
        applyGiftPayload(payload);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [applyGiftPayload]);

  useEffect(() => {
    const unlockEvents = ['touchstart', 'pointerdown', 'click', 'keydown'] as const;
    const handleFirstGesture = () => {
      if (musicBoxEngine.unlock()) {
        unlockEvents.forEach((evt) =>
          window.removeEventListener(evt, handleFirstGesture, true)
        );
      }
    };
    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, handleFirstGesture, { capture: true, passive: true })
    );

    const handleVisibility = () => {
      musicBoxEngine.handleVisibilityChange(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      unlockEvents.forEach((evt) =>
        window.removeEventListener(evt, handleFirstGesture, true)
      );
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#050918] select-none">
      <SceneErrorBoundary>
        <ChristmasWorld />
      </SceneErrorBoundary>

      <HUD />
      <WelcomeModal />
      <GiftCreatorDrawer />
      <MemoryModal />
      <SpecialTileModal />
      <TreasureModal />
      <TreePhotoLightbox />
    </div>
  );
}

export default App;
