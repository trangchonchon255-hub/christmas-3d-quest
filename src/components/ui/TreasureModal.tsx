import { useEffect, useState } from 'react';
import {
  Backpack,
  BookHeart,
  Camera,
  Check,
  Download,
  Edit3,
  Heart,
  Mail,
  Send,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { musicBoxEngine } from '../../audio/musicBoxEngine';
import { useGameStore } from '../../store/useGameStore';
import { capturePolaroidPNG, exportWishCardPNG } from '../../utils/polaroidExport';

type TreasureTab = 'card' | 'coupons' | 'journal' | 'orb';

export function TreasureModal() {
  const showTreasureModal = useGameStore((s) => s.showTreasureModal);
  const playerName = useGameStore((s) => s.playerName);
  const partnerName = useGameStore((s) => s.partnerName);
  const customMessage = useGameStore((s) => s.customMessage);
  const isGiftMode = useGameStore((s) => s.isGiftMode);
  const answeredMemories = useGameStore((s) => s.answeredMemories);
  const collectedRewards = useGameStore((s) => s.collectedRewards);
  const loveCoupons = useGameStore((s) => s.loveCoupons);
  const wishingOrbText = useGameStore((s) => s.wishingOrbText);

  const setCustomMessage = useGameStore((s) => s.setCustomMessage);
  const setShowTreasureModal = useGameStore((s) => s.setShowTreasureModal);
  const submitWishingOrb = useGameStore((s) => s.submitWishingOrb);

  const [isSealed, setIsSealed] = useState(true);
  const [visibleChars, setVisibleChars] = useState(0);
  const [activeTab, setActiveTab] = useState<TreasureTab>('card');
  const [isEditingWish, setIsEditingWish] = useState(false);
  const [polaroidPreview, setPolaroidPreview] = useState<string | null>(null);
  const [flippedCoupons, setFlippedCoupons] = useState<Record<number, boolean>>({});
  const [wishInput, setWishInput] = useState('');
  const [wishCardPreview, setWishCardPreview] = useState<string | null>(null);

  const formattedMessage = customMessage
    .replace(/\{player\}/g, playerName || 'Bạn')
    .replace(/\{partner\}/g, partnerName || 'Người ấy');

  useEffect(() => {
    if (showTreasureModal) {
      setIsSealed(true);
      setVisibleChars(0);
    }
  }, [showTreasureModal]);

  useEffect(() => {
    if (isSealed || isEditingWish) {
      setVisibleChars(formattedMessage.length);
      return;
    }
    setVisibleChars(0);
    const id = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= formattedMessage.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 3;
      });
    }, 18);
    return () => window.clearInterval(id);
  }, [isSealed, formattedMessage, isEditingWish]);

  if (!showTreasureModal) return null;

  const memoryList = Object.values(answeredMemories).sort(
    (a, b) => a.step - b.step
  );

  const handleUnseal = () => {
    musicBoxEngine.playSealBreak();
    setIsSealed(false);
  };

  const handleCapturePolaroid = () => {
    const result = capturePolaroidPNG({
      playerName,
      partnerName,
      memoriesCount: memoryList.length,
    });
    if (result) {
      setPolaroidPreview(result.dataUrl);
    }
  };

  const toggleCouponFlip = (idx: number) => {
    setFlippedCoupons((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishInput.trim()) return;
    submitWishingOrb(wishInput);
    const res = exportWishCardPNG({
      playerName,
      partnerName,
      wishText: wishInput,
    });
    if (res) {
      setWishCardPreview(res.dataUrl);
    }
  };

  // LAYER 1: Wax-Sealed Crimson Envelope
  if (isSealed) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
        <div className="relative w-full max-w-md rounded-3xl border border-amber-300/40 bg-gradient-to-b from-rose-950 via-red-950 to-slate-950 p-7 shadow-2xl text-center text-amber-50">
          <button
            type="button"
            onClick={() => setShowTreasureModal(false)}
            className="absolute top-4 right-4 p-2 rounded-xl text-rose-200/70 hover:text-white hover:bg-white/10 transition"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>

          <p className="text-xs uppercase tracking-widest text-amber-300/90 font-semibold">
            Thư Niêm Phong Đỉnh Núi
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-amber-100">
            Dành riêng cho {playerName}
          </h2>
          <p className="mt-1 text-xs text-rose-200/80">
            Từ {partnerName} gửi trong đêm cực quang Giáng Sinh
          </p>

          {/* Red Envelope Visual */}
          <div className="mt-6 relative mx-auto w-64 h-44 rounded-2xl border-2 border-amber-400/40 bg-gradient-to-br from-rose-800 to-red-900 shadow-2xl flex items-center justify-center overflow-hidden">
            {/* Diagonal envelope flap lines */}
            <div className="absolute inset-x-0 top-0 h-24 border-b-2 border-amber-300/35 rounded-b-[100%] bg-rose-700/40" />

            {/* Golden Heart Wax Seal Button */}
            <button
              type="button"
              onClick={handleUnseal}
              className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-600 border-4 border-amber-200/80 shadow-xl hover:scale-110 active:scale-95 transition-transform flex flex-col items-center justify-center animate-pulse-glow"
            >
              <Heart className="w-7 h-7 text-rose-900 fill-rose-900" />
              <span className="text-[9px] font-extrabold text-rose-950 uppercase tracking-tight mt-0.5">
                Mở Thư
              </span>
            </button>
          </div>

          <p className="mt-5 text-xs text-amber-200/90">
            ✨ Chạm vào con dấu sáp vàng hình trái tim để bóc thư
          </p>
        </div>
      </div>
    );
  }

  // LAYER 2: 4-Tab Treasure Experience
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-md">
      <div className="w-full max-w-2xl max-h-[92vh] rounded-3xl border border-amber-300/35 bg-gradient-to-b from-slate-900/95 via-slate-900/95 to-rose-950/85 shadow-2xl flex flex-col text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-amber-300/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
              <Heart className="w-4 h-4 fill-rose-400" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
                Kho Báu Đỉnh Núi Giáng Sinh
              </h2>
              <p className="text-xs text-amber-200/80">
                {playerName} ♥ {partnerName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowTreasureModal(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Tabs */}
        <div className="px-4 pt-3 flex flex-wrap gap-1.5 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveTab('card')}
            className={`pb-2.5 px-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'card'
                ? 'border-amber-400 text-amber-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Thư Chúc &amp; Polaroid
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('coupons')}
            className={`pb-2.5 px-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'coupons'
                ? 'border-rose-400 text-rose-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            Love Coupons (4)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`pb-2.5 px-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'journal'
                ? 'border-sky-400 text-sky-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookHeart className="w-3.5 h-3.5" />
            Nhật ký &amp; Quà ({memoryList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orb')}
            className={`pb-2.5 px-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'orb'
                ? 'border-emerald-400 text-emerald-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Quả Cầu Ước Nguyện
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5">
          {activeTab === 'card' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-300/25 bg-slate-950/55 p-5 relative">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    Merry Christmas
                  </span>
                  {!isGiftMode && (
                    <button
                      type="button"
                      onClick={() => setIsEditingWish((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-amber-200 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      {isEditingWish ? 'Xong' : 'Sửa lời chúc'}
                    </button>
                  )}
                </div>

                {isEditingWish && !isGiftMode ? (
                  <textarea
                    rows={6}
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-amber-300/30 p-3 text-sm text-slate-100 leading-relaxed focus:outline-none focus:border-amber-400"
                  />
                ) : (
                  <p className="whitespace-pre-line font-display italic text-sm sm:text-base text-amber-50/95 leading-relaxed min-h-[110px]">
                    {formattedMessage.slice(0, visibleChars)}
                    {visibleChars < formattedMessage.length && (
                      <span className="inline-block w-1.5 h-4 bg-amber-300 animate-pulse ml-0.5 align-middle" />
                    )}
                  </p>
                )}
              </div>

              {polaroidPreview && (
                <div className="rounded-2xl border border-amber-300/30 bg-slate-950/60 p-3 text-center">
                  <p className="text-xs text-emerald-300 mb-2 font-medium">
                    ✅ Đã xuất &amp; tải ảnh Polaroid PNG thành công!
                  </p>
                  <img
                    src={polaroidPreview}
                    alt="Polaroid Giáng Sinh"
                    className="mx-auto w-44 rounded-lg shadow-xl border border-white/20"
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-300 text-center">
                Chạm vào từng tấm thẻ để lật mở Phiếu Quà Tặng Tình Yêu dành riêng cho {playerName}!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {loveCoupons.slice(0, 4).map((coupon, idx) => {
                  const flipped = Boolean(flippedCoupons[idx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleCouponFlip(idx)}
                      className="text-left h-32 rounded-2xl transition-all duration-500 relative"
                      style={{
                        transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      {!flipped ? (
                        <div className="h-full w-full rounded-2xl border border-amber-300/40 bg-gradient-to-br from-rose-900/75 to-amber-900/60 p-4 flex flex-col items-center justify-center gap-2 shadow-lg">
                          <Ticket className="w-6 h-6 text-amber-300" />
                          <span className="font-display font-bold text-sm text-amber-100">
                            Love Coupon #{idx + 1}
                          </span>
                          <span className="text-[11px] text-rose-200/80">
                            Chạm để lật mở ✨
                          </span>
                        </div>
                      ) : (
                        <div
                          className="h-full w-full rounded-2xl border border-emerald-300/45 bg-gradient-to-br from-slate-800 to-rose-950/90 p-4 flex flex-col justify-between shadow-lg"
                          style={{ transform: 'rotateY(180deg)' }}
                        >
                          <div className="flex items-center justify-between text-[10px] text-emerald-300 font-semibold">
                            <span>PHIẾU QUÀ TẶNG #{idx + 1}</span>
                            <Check className="w-3.5 h-3.5" />
                          </div>
                          <p className="font-display text-sm font-bold text-amber-100 leading-snug">
                            {coupon}
                          </p>
                          <span className="text-[10px] text-slate-400">
                            Hiệu lực: Mãi mãi ♥ ({partnerName})
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'journal' && (
            <div className="space-y-4">
              {/* Collected Mini Rewards */}
              <div className="rounded-2xl border border-amber-300/20 bg-slate-800/50 p-3.5">
                <h3 className="text-xs font-bold text-amber-200 flex items-center gap-1.5 mb-2">
                  <Backpack className="w-3.5 h-3.5" />
                  Bộ sưu tập Quà đã nhặt ({collectedRewards.length})
                </h3>
                {collectedRewards.length === 0 ? (
                  <p className="text-xs text-slate-400">Chưa có món quà nhỏ nào.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {collectedRewards.map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-200"
                      >
                        <span>{item.emoji}</span>
                        <span>{item.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Memory Timeline */}
              {memoryList.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-6">
                  Chưa có câu trả lời nào được ghi lại trong hành trình này.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {memoryList.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-slate-700/70 bg-slate-800/60 p-3.5"
                    >
                      <div className="flex items-center justify-between text-[11px] text-amber-300 font-medium">
                        <span>Chặng {item.step}</span>
                        <span className="text-slate-400">{item.answeredAt}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300 font-medium">
                        {item.question}
                      </p>
                      <p className="mt-1.5 text-sm text-rose-200 italic">
                        “{item.answer}”
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orb' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-300/25 bg-slate-950/50 p-4">
                <h3 className="font-display text-base font-bold text-amber-100">
                  Gửi Quả Cầu Ước Nguyện lên Đỉnh Cây Thông ✨
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  Viết điều ước Giáng Sinh gửi ngược lại cho {partnerName} — một quả cầu ánh sáng 3D sẽ bay lên xoay quanh ngôi sao đỉnh cây thông và xuất thành thẻ ảnh PNG!
                </p>

                <form onSubmit={handleWishSubmit} className="mt-3 space-y-3">
                  <textarea
                    rows={3}
                    value={wishInput}
                    onChange={(e) => setWishInput(e.target.value)}
                    placeholder={`Ví dụ: Cảm ơn ${partnerName} vì món quà tuyệt vời! Chúc chúng mình đón thật nhiều mùa Noel nữa bên nhau ♥`}
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 text-slate-950 font-bold text-sm hover:brightness-110 transition flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Thả Quả Cầu Ước Nguyện &amp; Tải Thẻ PNG
                  </button>
                </form>

                {wishingOrbText && (
                  <div className="mt-3 rounded-xl border border-amber-300/30 bg-amber-400/10 p-3 text-xs text-amber-100">
                    🌟 Quả cầu 3D đang tỏa sáng quanh ngôi sao đỉnh cây thông với điều ước: “{wishingOrbText}”
                  </div>
                )}

                {wishCardPreview && (
                  <div className="mt-3 text-center">
                    <p className="text-xs text-emerald-300 mb-2 flex items-center justify-center gap-1">
                      <Download className="w-3.5 h-3.5" />
                      Đã tải Thẻ Ước Nguyện PNG để gửi lại {partnerName}!
                    </p>
                    <img
                      src={wishCardPreview}
                      alt="Thẻ Ước Nguyện"
                      className="mx-auto w-44 rounded-xl border border-amber-300/40 shadow-lg"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/50 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleCapturePolaroid}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-rose-400 text-slate-950 font-bold text-sm hover:brightness-110 active:scale-[0.98] transition flex items-center justify-center gap-2 shadow-lg"
          >
            <Camera className="w-4 h-4" />
            Chụp ảnh Polaroid (PNG)
          </button>
          <button
            type="button"
            onClick={() => setShowTreasureModal(false)}
            className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition"
          >
            Ngắm cảnh 3D tiếp
          </button>
        </div>
      </div>
    </div>
  );
}
