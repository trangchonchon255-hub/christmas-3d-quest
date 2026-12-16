import { useRef, useState } from 'react';
import {
  CalendarHeart,
  Camera,
  Check,
  Copy,
  Gift,
  ImagePlus,
  ImageUp,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { compressTreePhoto } from '../../utils/imageCompress';
import { encodeGiftLink } from '../../utils/shareLink';
import { PhotoToChibiStudio } from './PhotoToChibiStudio';

export function GiftCreatorDrawer() {
  const showGiftDrawer = useGameStore((s) => s.showGiftDrawer);
  const isGiftMode = useGameStore((s) => s.isGiftMode);
  const playerName = useGameStore((s) => s.playerName);
  const playerGender = useGameStore((s) => s.playerGender);
  const partnerName = useGameStore((s) => s.partnerName);
  const femaleDna = useGameStore((s) => s.femaleDna);
  const customMessage = useGameStore((s) => s.customMessage);
  const memories = useGameStore((s) => s.memories);
  const anniversaryDate = useGameStore((s) => s.anniversaryDate);
  const treePhotos = useGameStore((s) => s.treePhotos);
  const loveCoupons = useGameStore((s) => s.loveCoupons);

  const setPlayerInfo = useGameStore((s) => s.setPlayerInfo);
  const setCustomMessage = useGameStore((s) => s.setCustomMessage);
  const setMemories = useGameStore((s) => s.setMemories);
  const setAnniversaryDate = useGameStore((s) => s.setAnniversaryDate);
  const setTreePhotos = useGameStore((s) => s.setTreePhotos);
  const setLoveCoupons = useGameStore((s) => s.setLoveCoupons);
  const setShowGiftDrawer = useGameStore((s) => s.setShowGiftDrawer);

  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [showChibiStudio, setShowChibiStudio] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isCompressingPhotos, setIsCompressingPhotos] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoSizesKB, setPhotoSizesKB] = useState<Record<string, number>>({});

  if (!showGiftDrawer || isGiftMode) return null;

  const handleQuestionChange = (idx: number, val: string) => {
    setMemories(
      memories.map((m, i) => (i === idx ? { ...m, question: val } : m))
    );
  };

  const handleCouponChange = (idx: number, val: string) => {
    const next = [...loveCoupons];
    next[idx] = val;
    setLoveCoupons(next);
  };

  const handlePhotoUrlChange = (idx: number, val: string) => {
    const next = [...treePhotos];
    while (next.length < 5) next.push('');
    next[idx] = val;
    setTreePhotos(next.filter((u) => u.trim().length > 0));
  };

  const handleRemovePhoto = (index: number) => {
    setPhotoError(null);
    setTreePhotos(treePhotos.filter((_, i) => i !== index));
  };

  const handlePhotoFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = Math.max(0, 5 - treePhotos.length);
    if (remaining === 0) {
      setPhotoError('Đã đủ tối đa 5 ảnh kỷ niệm. Hãy xóa bớt ảnh để thêm mới.');
      return;
    }

    const picked = files.slice(0, remaining);
    setIsCompressingPhotos(true);
    setPhotoError(
      files.length > remaining
        ? `Chỉ lấy ${remaining} ảnh đầu để vừa tối đa 5 ảnh trên cây thông.`
        : null
    );

    const addedUrls: string[] = [];
    const addedSizes: Record<string, number> = {};
    const failedFiles: string[] = [];

    for (const file of picked) {
      try {
        const res = await compressTreePhoto(file, {
          maxSide: 512,
          quality: 0.72,
          maxKB: 36,
        });
        addedUrls.push(res.dataUrl);
        addedSizes[res.dataUrl] = res.approxKB;
      } catch {
        failedFiles.push(file.name);
      }
    }

    if (addedUrls.length > 0) {
      setPhotoSizesKB((prev) => ({ ...prev, ...addedSizes }));
      setTreePhotos([...treePhotos, ...addedUrls].slice(0, 5));
    }

    if (failedFiles.length > 0) {
      setPhotoError(
        `Không thể xử lý ảnh: ${failedFiles.join(', ')}. Vui lòng chọn ảnh JPG/PNG/WebP hợp lệ.`
      );
    }

    setIsCompressingPhotos(false);
  };

  const handleGenerate = async () => {
    const url = encodeGiftLink({
      p: playerName,
      g: playerGender,
      r: partnerName,
      m: customMessage,
      q: memories.map((m) => m.question),
      d: femaleDna,
      ad: anniversaryDate,
      cp: loveCoupons,
      ph: treePhotos,
    });
    setGeneratedUrl(url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const photoSlots = [0, 1, 2, 3, 4].map((i) => treePhotos[i] ?? '');

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm">
      <div className="w-full max-w-lg h-full bg-slate-900/95 border-l border-amber-300/25 shadow-2xl flex flex-col text-slate-100">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-300">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-amber-100">
                Chế độ Người Tặng Bí Mật
              </h2>
              <p className="text-xs text-slate-400">
                Soạn câu hỏi, Chibi Nữ, ảnh cây thông &amp; Love Coupons
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowGiftDrawer(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Tên người nhận (sẽ leo núi)
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerInfo({ playerName: e.target.value })}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Tên của bạn (chờ trên đỉnh)
              </label>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPlayerInfo({ partnerName: e.target.value })}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-rose-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Giới tính của người nhận
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPlayerInfo({ playerGender: 'male' })}
                className={`py-2 rounded-xl border text-xs font-medium transition ${
                  playerGender === 'male'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                🧣 Nam (Bạn là Nữ)
              </button>
              <button
                type="button"
                onClick={() => setPlayerInfo({ playerGender: 'female' })}
                className={`py-2 rounded-xl border text-xs font-medium transition ${
                  playerGender === 'female'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                🎀 Nữ (Bạn là Nam)
              </button>
            </div>
          </div>

          {/* Photo-to-Chibi Studio inside Drawer */}
          <div>
            <button
              type="button"
              onClick={() => setShowChibiStudio((v) => !v)}
              className="w-full py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              {showChibiStudio
                ? 'Ẩn Photo-to-Chibi Studio'
                : '📸 Tạo hình Chibi Nữ từ ảnh mẫu (lưu gọn DNA vào Link)'}
            </button>
            {showChibiStudio && (
              <div className="mt-2.5">
                <PhotoToChibiStudio />
              </div>
            )}
          </div>

          {/* Anniversary Date for Summit Signboard */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <CalendarHeart className="w-3.5 h-3.5 text-rose-400" />
              Ngày bắt đầu yêu / kỷ niệm (hiện trên biển gỗ đỉnh núi)
            </label>
            <input
              type="date"
              value={anniversaryDate}
              onChange={(e) => setAnniversaryDate(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Secret Letter */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Lời chúc bí mật trong Rương Kho Báu
            </label>
            <p className="text-[11px] text-slate-400 mb-1.5">
              Mẹo: Dùng <code className="text-amber-300">{'{player}'}</code> và{' '}
              <code className="text-rose-300">{'{partner}'}</code> để tự chèn tên.
            </p>
            <textarea
              rows={4}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm leading-relaxed focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* 4 Love Coupons */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-2">
              <Ticket className="w-3.5 h-3.5 text-amber-300" />
              4 Phiếu Quà Tặng Tình Yêu (Love Coupons)
            </label>
            <div className="space-y-2">
              {loveCoupons.map((c, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={c}
                  onChange={(e) => handleCouponChange(idx, e.target.value)}
                  placeholder={`Phiếu quà tặng #${idx + 1}`}
                  className="w-full rounded-xl bg-slate-800/80 border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              ))}
            </div>
          </div>

          {/* 3-5 Tree Photos (Direct Upload + URL) */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <ImagePlus className="w-3.5 h-3.5 text-sky-300" />
              Ảnh kỷ niệm treo lên cây thông 3D (tối đa 5 ảnh)
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoFilesSelected}
              className="hidden"
            />

            <button
              type="button"
              disabled={isCompressingPhotos || treePhotos.length >= 5}
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-50 disabled:cursor-not-allowed border border-sky-400/40 text-sky-100 text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <ImageUp className="w-4 h-4 text-sky-300 shrink-0" />
              {isCompressingPhotos
                ? 'Đang nén ảnh (512px)...'
                : `📸 Chọn ảnh từ máy / điện thoại (tối đa 5 ảnh) (${treePhotos.length}/5)`}
            </button>

            <p className="mt-1.5 text-[11px] text-slate-400">
              Ảnh tải từ máy tự động nén nhẹ (~20–35 KB/ảnh) để nhúng mượt vào link{' '}
              <code className="text-sky-300">#gift=...</code> hoặc dán link URL bên dưới.
            </p>

            {photoError && (
              <p className="mt-1.5 text-[11px] text-rose-300 bg-rose-500/10 border border-rose-400/30 rounded-lg px-2.5 py-1.5">
                {photoError}
              </p>
            )}

            {treePhotos.length > 0 && (
              <div className="mt-2.5 grid grid-cols-5 gap-2">
                {treePhotos.slice(0, 5).map((photo, idx) => {
                  const isDataUri = photo.startsWith('data:image/');
                  const sizeKB =
                    photoSizesKB[photo] ??
                    (isDataUri
                      ? Math.max(
                          1,
                          Math.round(
                            ((photo.length - photo.indexOf(',') - 1) * 3) /
                              4 /
                              1024
                          )
                        )
                      : null);
                  return (
                    <div
                      key={`preview-${idx}-${photo.slice(0, 24)}`}
                      className="relative aspect-square rounded-xl overflow-hidden border border-sky-400/45 bg-slate-800 group"
                    >
                      <img
                        src={photo}
                        alt={`Ảnh kỷ niệm #${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        aria-label={`Xóa ảnh #${idx + 1}`}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-950/85 text-white border border-white/30 flex items-center justify-center hover:bg-rose-500 transition text-xs leading-none"
                      >
                        ×
                      </button>
                      <span className="absolute bottom-1 left-1 px-1 py-0.5 rounded bg-slate-950/80 text-[9px] font-medium text-sky-200 leading-none">
                        {sizeKB ? `${sizeKB}KB` : 'URL'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-2.5 space-y-2">
              {photoSlots.map((url, idx) =>
                url.startsWith('data:image/') ? (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl bg-slate-800/80 border border-sky-400/30 px-3 py-1.5 text-xs text-sky-200"
                  >
                    <span className="truncate">
                      📷 Ảnh đã tải từ thiết bị (#{idx + 1})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      aria-label={`Xóa ảnh đã tải #${idx + 1}`}
                      className="ml-2 px-1.5 py-0.5 rounded-md text-slate-300 hover:text-white hover:bg-rose-500/80 transition text-xs font-bold"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <input
                    key={idx}
                    type="url"
                    value={url}
                    onChange={(e) => handlePhotoUrlChange(idx, e.target.value)}
                    placeholder={`https://... (Hoặc dán link ảnh #${idx + 1})`}
                    className="w-full rounded-xl bg-slate-800/80 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sky-400"
                  />
                )
              )}
            </div>
          </div>

          {/* 14 Questions */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Tùy chỉnh 14 câu hỏi kỷ niệm
            </label>
            <div className="space-y-2.5">
              {memories.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-slate-800/70 border border-slate-700/70 p-2.5"
                >
                  <div className="text-[11px] text-amber-300/90 font-medium mb-1">
                    Chặng {idx + 1} • {item.category}
                  </div>
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) => handleQuestionChange(idx, e.target.value)}
                    className="w-full rounded-lg bg-slate-900/70 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/95 space-y-2.5">
          {generatedUrl && (
            <div className="rounded-xl bg-slate-800 border border-amber-400/35 p-2.5 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={generatedUrl}
                className="flex-1 bg-transparent text-[11px] text-amber-200 focus:outline-none truncate"
              />
              <button
                type="button"
                onClick={handleGenerate}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-200 text-xs flex items-center gap-1 shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Đã copy' : 'Copy'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-bold text-sm hover:brightness-110 transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {copied
              ? 'Đã tạo & Copy Link Bí Mật!'
              : 'Tạo & Copy Link Bí Mật (#gift=...)'}
          </button>
        </div>
      </div>
    </div>
  );
}
