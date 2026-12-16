import { useEffect, useState } from 'react';
import { RefreshCw, Send, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { TOTAL_STEPS } from '../../utils/mountainPath';

export function MemoryModal() {
  const activeMemoryStep = useGameStore((s) => s.activeMemoryStep);
  const activeQuestionId = useGameStore((s) => s.activeQuestionId);
  const memories = useGameStore((s) => s.memories);
  const playerName = useGameStore((s) => s.playerName);
  const partnerName = useGameStore((s) => s.partnerName);

  const swapActiveQuestion = useGameStore((s) => s.swapActiveQuestion);
  const submitMemoryAnswer = useGameStore((s) => s.submitMemoryAnswer);

  const [answer, setAnswer] = useState('');

  useEffect(() => {
    setAnswer('');
  }, [activeMemoryStep, activeQuestionId]);

  if (activeMemoryStep === null) return null;

  const questionObj =
    memories.find((m) => m.id === activeQuestionId) ?? memories[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMemoryAnswer(answer);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-3xl border border-amber-300/30 bg-slate-900/85 backdrop-blur-xl p-5 sm:p-6 shadow-2xl text-slate-100"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/15 border border-amber-300/30 text-amber-200">
            <Sparkles className="w-3.5 h-3.5" />
            Chặng {activeMemoryStep} / {TOTAL_STEPS} • {questionObj.category}
          </span>

          <button
            type="button"
            onClick={swapActiveQuestion}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Đổi câu hỏi
          </button>
        </div>

        <h2 className="mt-4 font-display text-lg sm:text-xl font-bold text-amber-100 leading-snug">
          {questionObj.question}
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Kỷ niệm giữa {playerName} &amp; {partnerName} — trả lời để thắp sáng ngôi sao trên bầu trời.
        </p>

        {/* Quick Reply Chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {questionObj.chips.map((chip) => {
            const selected = answer === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setAnswer(chip)}
                className={`text-left text-xs px-3 py-1.5 rounded-xl border transition ${
                  selected
                    ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:border-amber-300/50 hover:text-white'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <textarea
          rows={3}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Hoặc viết cảm xúc chân thành của bạn tại đây..."
          className="mt-4 w-full rounded-2xl bg-slate-800/85 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-400/70"
        />

        <button
          type="submit"
          className="mt-4 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500 text-slate-950 font-bold text-sm sm:text-base shadow-lg hover:brightness-110 active:scale-[0.98] transition flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          Gửi kỷ niệm &amp; Thả đèn lồng 🏮
        </button>
      </form>
    </div>
  );
}
