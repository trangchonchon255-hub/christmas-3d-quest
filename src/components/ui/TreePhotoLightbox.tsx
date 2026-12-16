import { X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export function TreePhotoLightbox() {
  const selectedTreePhoto = useGameStore((s) => s.selectedTreePhoto);
  const setSelectedTreePhoto = useGameStore((s) => s.setSelectedTreePhoto);
  const playerName = useGameStore((s) => s.playerName);
  const partnerName = useGameStore((s) => s.partnerName);

  if (!selectedTreePhoto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      onClick={() => setSelectedTreePhoto(null)}
    >
      <div
        className="relative max-w-sm w-full bg-[#faf8f5] rounded-2xl p-4 pb-6 shadow-2xl text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setSelectedTreePhoto(null)}
          className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-900 text-white border border-white/20 flex items-center justify-center shadow-lg hover:bg-slate-800"
          aria-label="Đóng ảnh"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-square w-full overflow-hidden rounded-lg bg-slate-200">
          <img
            src={selectedTreePhoto}
            alt="Kỷ niệm trên cây thông"
            className="w-full h-full object-cover"
          />
        </div>
        <p className="mt-4 text-center font-display font-bold text-lg text-slate-800">
          {playerName} ♥ {partnerName}
        </p>
        <p className="text-center text-xs text-slate-500 mt-0.5">
          Kỷ niệm treo trên cây thông Giáng Sinh 🎄
        </p>
      </div>
    </div>
  );
}
