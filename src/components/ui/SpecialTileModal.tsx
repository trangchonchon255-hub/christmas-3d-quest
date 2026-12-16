import { useEffect, useRef, useState } from 'react';
import { Heart, Sparkles, Wind } from 'lucide-react';
import { SPECIAL_GOLD_TILES } from '../../data/tileRewards';
import { useGameStore } from '../../store/useGameStore';
import { TOTAL_STEPS } from '../../utils/mountainPath';

export function SpecialTileModal() {
  const activeSpecialStep = useGameStore((s) => s.activeSpecialStep);
  const completeSpecialTile = useGameStore((s) => s.completeSpecialTile);

  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setHoldProgress(0);
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
  }, [activeSpecialStep]);

  if (activeSpecialStep === null) return null;
  const tile = SPECIAL_GOLD_TILES[activeSpecialStep];
  if (!tile) return null;

  const startHold = () => {
    if (holdTimerRef.current !== null) return;
    const startedAt = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - startedAt) / 3000) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        if (holdTimerRef.current !== null) {
          window.clearInterval(holdTimerRef.current);
          holdTimerRef.current = null;
        }
        completeSpecialTile('hold_heart');
      }
    }, 50);
  };

  const stopHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress((prev) => (prev >= 100 ? 100 : 0));
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-amber-300/45 bg-gradient-to-b from-slate-900/95 to-amber-950/45 backdrop-blur-xl p-6 shadow-2xl text-slate-100 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/20 border border-amber-300/40 text-amber-200">
          <Sparkles className="w-3.5 h-3.5" />
          Ô Vàng Đặc Biệt • Chặng {activeSpecialStep} / {TOTAL_STEPS}
        </span>

        <div className="mt-4 text-4xl">{tile.emoji}</div>
        <h2 className="mt-2 font-display text-xl font-bold text-amber-100">
          {tile.title}
        </h2>
        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
          {tile.subtitle}
        </p>

        {tile.type === 'hold_heart' && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onContextMenu={(e) => e.preventDefault()}
              className="relative w-24 h-24 rounded-full bg-rose-500/25 border-2 border-rose-400 flex items-center justify-center shadow-lg shadow-rose-900/40 active:scale-95 transition select-none touch-none"
            >
              <Heart
                className={`w-10 h-10 text-rose-300 transition-transform ${
                  holdProgress > 0 ? 'fill-rose-400 scale-110' : ''
                }`}
              />
            </button>
            <div className="w-52 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-400 to-amber-300 transition-all duration-75"
                style={{ width: `${holdProgress}%` }}
              />
            </div>
            <span className="text-xs text-amber-200">
              {holdProgress > 0
                ? `Đang truyền hơi ấm... ${Math.round(holdProgress)}%`
                : 'Nhấn và giữ trái tim trong 3 giây'}
            </span>
          </div>
        )}

        {tile.type === 'magic_wind' && (
          <button
            type="button"
            onClick={() => completeSpecialTile('magic_wind')}
            className="mt-6 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-sky-400 via-amber-300 to-sky-400 text-slate-950 font-bold text-sm hover:brightness-110 active:scale-[0.98] transition flex items-center justify-center gap-2"
          >
            <Wind className="w-4 h-4" />
            Đón gió thần kỳ (+1 bước nhảy)
          </button>
        )}

        {tile.type === 'air_kiss' && (
          <button
            type="button"
            onClick={() => completeSpecialTile('air_kiss')}
            className="mt-6 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-400 via-pink-300 to-rose-400 text-slate-950 font-bold text-sm hover:brightness-110 active:scale-[0.98] transition flex items-center justify-center gap-2"
          >
            <Heart className="w-4 h-4 fill-slate-950" />
            Thả nụ hôn gió (Mưa tim 3D!)
          </button>
        )}
      </div>
    </div>
  );
}
