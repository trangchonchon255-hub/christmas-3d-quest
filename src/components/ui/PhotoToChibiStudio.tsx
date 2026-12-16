import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Camera, ChevronDown, Glasses, Sparkles, Upload } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import {
  ACCESSORY_OPTIONS,
  HAIR_COLOR_SWATCHES,
  HAIR_STYLE_OPTIONS,
  OUTFIT_COLOR_SWATCHES,
} from '../../utils/chibiDna';
import { analyzePhotoWithOptionalGemini } from '../../utils/photoToChibi';
import { ChibiModel } from '../scene/ChibiModel';

export function PhotoToChibiStudio() {
  const femaleDna = useGameStore((s) => s.femaleDna);
  const setFemaleDna = useGameStore((s) => s.setFemaleDna);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [manualKey, setManualKey] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setAnalyzing(true);
    setStatusNote(null);

    const { dna, source } = await analyzePhotoWithOptionalGemini(file, manualKey);
    setFemaleDna(dna);
    setAnalyzing(false);
    setStatusNote(
      source === 'gemini'
        ? '✨ Đã phân tích chân dung bằng Gemini Vision!'
        : '🎨 Đã trích xuất màu tóc, da & trang phục từ ảnh!'
    );
  };

  return (
    <div className="rounded-2xl border border-rose-300/25 bg-slate-950/60 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
          <Camera className="w-4 h-4 text-rose-300" />
          <span>Photo-to-Chibi Studio (Chibi Nữ)</span>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={analyzing}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 px-2.5 py-1.5 text-[11px] font-semibold text-rose-100 transition"
        >
          <Upload className="w-3.5 h-3.5" />
          {analyzing ? 'Đang dựng...' : 'Chọn ảnh JPG/PNG'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {statusNote && (
        <div className="text-[11px] text-amber-200 bg-amber-400/10 border border-amber-300/25 rounded-lg px-2.5 py-1">
          {statusNote}
        </div>
      )}

      {/* Photo Thumbnail + Rotatable Mini 3D Chibi Preview */}
      <div className="grid grid-cols-2 gap-2.5 items-center">
        <div className="h-36 rounded-xl border border-slate-700/70 bg-slate-900/80 overflow-hidden flex items-center justify-center relative">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Ảnh mẫu"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center px-2 text-[11px] text-slate-400">
              <Sparkles className="w-5 h-5 mx-auto mb-1 text-rose-300/70" />
              Tải ảnh mẫu hoặc chỉnh nhanh bên cạnh
            </div>
          )}
        </div>

        <div className="h-36 rounded-xl border border-amber-300/25 bg-gradient-to-b from-slate-900 to-indigo-950/70 overflow-hidden relative">
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.45, 2.35], fov: 38 }}
            gl={{ antialias: true }}
          >
            <ambientLight intensity={0.85} />
            <directionalLight position={[2, 4, 3]} intensity={1.25} />
            <Suspense fallback={null}>
              <group position={[0, -0.78, 0]}>
                <ChibiModel gender="female" dna={femaleDna} />
              </group>
            </Suspense>
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              autoRotate
              autoRotateSpeed={1.6}
            />
          </Canvas>
          <span className="pointer-events-none absolute bottom-1 right-1.5 text-[9px] text-slate-300/75 bg-slate-950/60 px-1.5 py-0.5 rounded">
            Kéo xoay 3D
          </span>
        </div>
      </div>

      {/* 1-Tap Quick Controls */}
      <div className="space-y-2">
        <div>
          <span className="block text-[10px] text-slate-400 mb-1">Kiểu tóc</span>
          <div className="flex flex-wrap gap-1">
            {HAIR_STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFemaleDna({ hairStyle: opt.value })}
                className={`px-2 py-1 rounded-lg text-[10px] font-medium border transition ${
                  femaleDna.hairStyle === opt.value
                    ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                    : 'bg-slate-800/70 border-slate-700 text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] text-slate-400 mb-1">Phụ kiện</span>
            <div className="flex flex-wrap gap-1">
              {ACCESSORY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFemaleDna({ accessory: opt.value })}
                  className={`px-2 py-1 rounded-lg text-[10px] font-medium border transition ${
                    femaleDna.accessory === opt.value
                      ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                      : 'bg-slate-800/70 border-slate-700 text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFemaleDna({ hasGlasses: !femaleDna.hasGlasses })}
            className={`mt-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium border transition ${
              femaleDna.hasGlasses
                ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                : 'bg-slate-800/70 border-slate-700 text-slate-300'
            }`}
          >
            <Glasses className="w-3.5 h-3.5" />
            {femaleDna.hasGlasses ? 'Có kính' : 'Kính mắt'}
          </button>
        </div>

        {/* Hair & Outfit Color Swatches */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div>
            <span className="block text-[10px] text-slate-400 mb-1">Màu tóc</span>
            <div className="flex flex-wrap gap-1.5 items-center">
              {HAIR_COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setFemaleDna({ hairColor: hex })}
                  className={`w-4 h-4 rounded-full border ${
                    femaleDna.hairColor.toLowerCase() === hex.toLowerCase()
                      ? 'border-white scale-125'
                      : 'border-white/30'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Màu tóc ${hex}`}
                />
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[10px] text-slate-400 mb-1">Màu áo váy</span>
            <div className="flex flex-wrap gap-1.5 items-center">
              {OUTFIT_COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setFemaleDna({ outfitColor: hex })}
                  className={`w-4 h-4 rounded-full border ${
                    femaleDna.outfitColor.toLowerCase() === hex.toLowerCase()
                      ? 'border-white scale-125'
                      : 'border-white/30'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Màu áo ${hex}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Optional Gemini Key */}
      <div className="pt-1 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-200 transition"
        >
          <ChevronDown
            className={`w-3 h-3 transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
          />
          Tùy chọn nâng cao (Gemini Vision API Key - không bắt buộc)
        </button>
        {showAdvanced && (
          <input
            type="password"
            value={manualKey}
            onChange={(e) => setManualKey(e.target.value)}
            placeholder="Để trống để chạy 100% offline bằng trích xuất màu Canvas"
            className="mt-1.5 w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-amber-400"
          />
        )}
      </div>
    </div>
  );
}
