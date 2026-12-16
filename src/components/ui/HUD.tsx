import {
  Backpack,
  Camera,
  Coffee,
  Dices,
  Flame,
  Gift,
  Heart,
  MountainSnow,
  Music,
  Snowflake,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MUSIC_TRACK_LABELS } from '../../audio/musicBoxEngine';
import { useGameStore } from '../../store/useGameStore';
import { TOTAL_STEPS } from '../../utils/mountainPath';

export function HUD() {
  const phase = useGameStore((s) => s.phase);
  const playerName = useGameStore((s) => s.playerName);
  const partnerName = useGameStore((s) => s.partnerName);
  const currentStep = useGameStore((s) => s.currentStep);
  const litStarCount = useGameStore((s) => s.litStarCount);
  const isRollingDice = useGameStore((s) => s.isRollingDice);
  const isMoving = useGameStore((s) => s.isMoving);
  const activeMemoryStep = useGameStore((s) => s.activeMemoryStep);
  const activeSpecialStep = useGameStore((s) => s.activeSpecialStep);
  const isMuted = useGameStore((s) => s.isMuted);
  const musicTrack = useGameStore((s) => s.musicTrack);
  const asmrEnabled = useGameStore((s) => s.asmrEnabled);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const isGiftMode = useGameStore((s) => s.isGiftMode);
  const wishToast = useGameStore((s) => s.wishToast);
  const activeRewardToast = useGameStore((s) => s.activeRewardToast);
  const collectedRewards = useGameStore((s) => s.collectedRewards);
  const showBagDrawer = useGameStore((s) => s.showBagDrawer);
  const isChestOpen = useGameStore((s) => s.isChestOpen);

  const rollDice = useGameStore((s) => s.rollDice);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const cycleMusicTrack = useGameStore((s) => s.cycleMusicTrack);
  const toggleAsmr = useGameStore((s) => s.toggleAsmr);
  const toggleCinematicMode = useGameStore((s) => s.toggleCinematicMode);
  const setShowGiftDrawer = useGameStore((s) => s.setShowGiftDrawer);
  const setShowBagDrawer = useGameStore((s) => s.setShowBagDrawer);
  const shakeSnowGlobe = useGameStore((s) => s.shakeSnowGlobe);
  const triggerCoupleAction = useGameStore((s) => s.triggerCoupleAction);
  const openChest = useGameStore((s) => s.openChest);

  if (phase === 'welcome') return null;

  const progressPct = Math.round((currentStep / TOTAL_STEPS) * 100);
  const canRoll =
    phase === 'playing' &&
    !isRollingDice &&
    !isMoving &&
    activeMemoryStep === null &&
    activeSpecialStep === null &&
    currentStep < TOTAL_STEPS;

  return (
    <div className="quest-hud pointer-events-none fixed inset-0 z-20 flex flex-col">
      {/* Top Bar */}
      <div className="quest-hud-top">
        {/* Progress Pill */}
        <div className="quest-hud-progress">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#fff1d9]">
            <Heart className="w-3.5 h-3.5 text-[#eab8a3] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {playerName} &amp; {partnerName}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-3 text-xs text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <MountainSnow className="w-4 h-4 text-[#a5e4d9]" aria-hidden="true" />
              Chặng <strong className="text-white">{currentStep}</strong>/{TOTAL_STEPS}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-200" aria-label={`${litStarCount}/${TOTAL_STEPS} sao đã thắp`}>
              <Star className="w-3 h-3 fill-amber-300" />
              {litStarCount}/{TOTAL_STEPS}
            </span>
          </div>
          <div
            className="mt-2 h-1.5 rounded-full bg-white/15 overflow-hidden"
            role="progressbar"
            aria-label="Tiến độ leo núi"
            aria-valuemin={0}
            aria-valuemax={TOTAL_STEPS}
            aria-valuenow={currentStep}
          >
            <div
              className="h-full rounded-full bg-[#a5e4d9] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Right Compact Controls */}
        <div className="quest-hud-tools pointer-events-auto">
          {/* Camera Mode: Free vs Cinematic */}
          <button
            type="button"
            onClick={toggleCinematicMode}
            className={`rounded-xl border px-2.5 py-2 text-xs font-medium backdrop-blur-md transition flex items-center gap-1.5 shadow-md ${
              cameraMode === 'cinematic'
                ? 'border-amber-300/60 bg-amber-400/20 text-amber-100'
                : 'border-white/15 bg-slate-900/72 text-slate-200 hover:bg-slate-800/90'
            }`}
            title="Chuyển chế độ Camera (Tự do / Điện ảnh)"
            aria-label="Chế độ camera điện ảnh"
            aria-pressed={cameraMode === 'cinematic'}
          >
            <Camera className="w-3.5 h-3.5 text-sky-300" />
            <span className="hidden md:inline">
              {cameraMode === 'cinematic' ? 'Điện ảnh' : 'Tự do'}
            </span>
          </button>

          {/* Snow Globe Shake */}
          <button
            type="button"
            onClick={shakeSnowGlobe}
            className="rounded-xl border border-white/15 bg-slate-900/72 backdrop-blur-md px-2.5 py-2 text-xs font-medium text-sky-200 hover:bg-slate-800/90 transition flex items-center gap-1.5 shadow-md"
            title="Lắc quả cầu tuyết"
            aria-label="Lắc quả cầu tuyết"
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Lắc tuyết</span>
          </button>

          {/* Journey Gift Bag */}
          <button
            type="button"
            onClick={() => setShowBagDrawer(!showBagDrawer)}
            className="rounded-xl border border-white/15 bg-slate-900/72 backdrop-blur-md px-2.5 py-2 text-xs font-medium text-rose-200 hover:bg-slate-800/90 transition flex items-center gap-1 shadow-md"
            title="Túi Quà Hành Trình"
            aria-label={`Túi quà hành trình, ${collectedRewards.length} món`}
            aria-expanded={showBagDrawer}
          >
            <Backpack className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">{collectedRewards.length}</span>
          </button>

          {/* Music Track Switcher */}
          <button
            type="button"
            onClick={cycleMusicTrack}
            className="rounded-xl border border-white/15 bg-slate-900/72 backdrop-blur-md px-2.5 py-2 text-xs font-medium text-amber-200 hover:bg-slate-800/90 transition flex items-center gap-1.5 shadow-md"
            title="Đổi bản nhạc hộp (Jingle Bells / Silent Night / We Wish You)"
            aria-label={`Đổi bản nhạc, đang chọn ${MUSIC_TRACK_LABELS[musicTrack]}`}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{MUSIC_TRACK_LABELS[musicTrack]}</span>
          </button>

          {/* ASMR Campfire/Wind Toggle */}
          <button
            type="button"
            onClick={toggleAsmr}
            className={`rounded-xl border p-2 backdrop-blur-md transition shadow-md ${
              asmrEnabled
                ? 'border-orange-400/55 bg-orange-500/25 text-orange-200'
                : 'border-white/15 bg-slate-900/72 text-slate-400 hover:text-slate-200'
            }`}
            title="Âm thanh ASMR lửa trại & gió tuyết"
            aria-label="Âm thanh ASMR"
            aria-pressed={asmrEnabled}
          >
            <Flame className="w-3.5 h-3.5" />
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={toggleMute}
            className="rounded-xl border border-white/15 bg-slate-900/72 backdrop-blur-md p-2 text-slate-200 hover:bg-slate-800/90 transition shadow-md"
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-amber-300" />
            )}
          </button>

          {!isGiftMode && (
            <button
              type="button"
              onClick={() => setShowGiftDrawer(true)}
              className="rounded-xl border border-amber-300/25 bg-slate-900/72 backdrop-blur-md px-2.5 py-2 text-xs font-medium text-amber-200 hover:bg-slate-800/90 transition flex items-center gap-1.5 shadow-md"
              title="Chế độ Người Tặng"
              aria-label="Tạo quà"
            >
              <Gift className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tạo quà</span>
            </button>
          )}
        </div>
      </div>

      {/* Journey Gift Bag Popover */}
      {showBagDrawer && (
        <div className="pointer-events-auto self-end mt-2 w-72 max-w-[85vw] rounded-2xl border border-amber-300/30 bg-slate-900/90 backdrop-blur-xl p-3.5 shadow-2xl text-slate-100">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
              <Backpack className="w-4 h-4" />
              Túi Quà Hành Trình ({collectedRewards.length})
            </span>
            <button
              type="button"
              onClick={() => setShowBagDrawer(false)}
              aria-label="Đóng túi quà"
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2.5 max-h-48 overflow-y-auto custom-scrollbar space-y-1.5">
            {collectedRewards.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                Đổ xúc xắc để thu thập quà nhỏ trên từng bậc đá nhé!
              </p>
            ) : (
              collectedRewards.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl bg-slate-800/70 px-2.5 py-1.5 text-xs"
                >
                  <span className="flex items-center gap-2">
                    <span>{item.emoji}</span>
                    <span className="text-slate-200">{item.name}</span>
                  </span>
                  <span className="text-[10px] text-amber-300">Chặng {item.step}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Floating Toasts */}
      <div className="mt-auto mb-2 flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
        {activeRewardToast && (
          <div className="px-4 py-2 rounded-full border border-rose-300/45 bg-slate-900/88 backdrop-blur-md text-xs sm:text-sm text-rose-100 shadow-lg animate-float-slow text-center">
            {activeRewardToast.emoji} Nhận được: <strong>{activeRewardToast.name}</strong>
          </div>
        )}

        {wishToast && (
          <div className="px-4 py-2 rounded-full border border-amber-300/35 bg-slate-900/85 backdrop-blur-md text-xs sm:text-sm text-amber-100 shadow-lg animate-float-slow text-center max-w-md">
            {wishToast}
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-col items-center gap-2 pb-1">
        <p className="quest-hud-hint">
          Kéo để xoay · Chạm bầu trời để gọi sao băng
        </p>

        {phase === 'playing' && (
          <button
            type="button"
            disabled={!canRoll}
            onClick={rollDice}
            className="quest-primary quest-roll pointer-events-auto"
          >
            <Dices className="w-5 h-5" />
            {isRollingDice
              ? 'Đang tung xúc xắc...'
              : isMoving
              ? 'Chibi đang nhảy lên núi...'
              : 'Đổ xúc xắc'}
          </button>
        )}

        {phase === 'reunion' && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => triggerCoupleAction('hug')}
              className="rounded-xl border border-rose-300/45 bg-rose-500/25 hover:bg-rose-500/35 backdrop-blur-md px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-rose-100 transition flex items-center gap-1.5 shadow-lg"
            >
              🤗 Ôm một cái
            </button>
            <button
              type="button"
              onClick={() => triggerCoupleAction('cocoa')}
              className="rounded-xl border border-amber-300/45 bg-amber-500/25 hover:bg-amber-500/35 backdrop-blur-md px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 transition flex items-center gap-1.5 shadow-lg"
            >
              <Coffee className="w-4 h-4" />
              Cụng ly Cacao
            </button>
            <button
              type="button"
              onClick={openChest}
              className="rounded-2xl px-5 py-2.5 font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-400 via-yellow-300 to-rose-400 text-slate-950 shadow-xl hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 animate-pulse-glow"
            >
              <Sparkles className="w-4 h-4" />
              {isChestOpen ? 'Mở Kho Báu & Love Coupons' : 'Mở Rương Kho Báu!'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
