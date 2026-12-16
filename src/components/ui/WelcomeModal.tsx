import { useState } from 'react';
import { ArrowRight, Camera, ChevronDown, Gift, Heart, MountainSnow, Snowflake, User } from 'lucide-react';
import { Gender, useGameStore } from '../../store/useGameStore';
import { TOTAL_STEPS } from '../../utils/mountainPath';
import { PhotoToChibiStudio } from './PhotoToChibiStudio';

const chibiOptions = [
  { value: 'male', label: 'Chibi Nam' },
  { value: 'female', label: 'Chibi Nữ' },
] as const;

export function WelcomeModal() {
  const phase = useGameStore((s) => s.phase);
  const playerName = useGameStore((s) => s.playerName);
  const playerGender = useGameStore((s) => s.playerGender);
  const partnerName = useGameStore((s) => s.partnerName);
  const isGiftMode = useGameStore((s) => s.isGiftMode);
  const showGiftDrawer = useGameStore((s) => s.showGiftDrawer);
  const setPlayerInfo = useGameStore((s) => s.setPlayerInfo);
  const startGame = useGameStore((s) => s.startGame);
  const setShowGiftDrawer = useGameStore((s) => s.setShowGiftDrawer);
  const [showStudio, setShowStudio] = useState(false);

  if (phase !== 'welcome') return null;

  const selectChibi = (playerGender: Gender) => setPlayerInfo({ playerGender });

  return (
    <main ref={(element) => { if (element) element.inert = showGiftDrawer; }} className="quest-welcome custom-scrollbar" aria-labelledby="quest-title" aria-hidden={showGiftDrawer || undefined}>
      <header className="quest-header">
        <div className="quest-brand">
          <Snowflake size={21} aria-hidden="true" />
          <span>Christmas Mountain Quest</span>
        </div>
        {!isGiftMode && (
          <button type="button" className="quest-gift" onClick={() => setShowGiftDrawer(true)}>
            <Gift size={17} aria-hidden="true" />
            Tạo quà
          </button>
        )}
      </header>

      <div className="quest-content">
        <div className="quest-story">
          <h1 id="quest-title" className="font-display">Đêm tuyết<br /><em>trên đỉnh núi</em></h1>
          <p>Cùng người thương vượt {TOTAL_STEPS} bậc tuyết, thắp chòm sao trái tim và mở món quà trên đỉnh núi.</p>
        </div>

        <form className="quest-card" onSubmit={(event) => {
          event.preventDefault();
          startGame();
        }}>
          {isGiftMode && (
            <p className="quest-gift-note">
              <Gift size={18} aria-hidden="true" />
              <span>Một món quà Giáng Sinh đang chờ <strong>{playerName}</strong> trên đỉnh núi.</span>
            </p>
          )}
          <div className="quest-names">
            <label>
              Tên bạn
              <span className="quest-input">
                <User size={16} aria-hidden="true" />
                <input value={playerName} onChange={(event) => setPlayerInfo({ playerName: event.target.value })} placeholder="Tên của bạn" maxLength={24} />
              </span>
            </label>
            <label>
              Tên người ấy
              <span className="quest-input">
                <Heart size={16} aria-hidden="true" />
                <input value={partnerName} onChange={(event) => setPlayerInfo({ partnerName: event.target.value })} placeholder="Tên người thương" maxLength={24} />
              </span>
            </label>
          </div>

          <fieldset>
            <legend>Nhân vật của bạn</legend>
            <div className="quest-characters">
              {chibiOptions.map(({ value, label }) => (
                <label key={value}>
                  <input type="radio" name="player-chibi" value={value} checked={playerGender === value} onChange={() => selectChibi(value)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" className="quest-primary">
            <MountainSnow size={19} aria-hidden="true" />
            Bắt đầu hành trình
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          {!isGiftMode && (
            <>
              <button type="button" className="quest-studio" aria-expanded={showStudio} onClick={() => setShowStudio((open) => !open)}>
                <Camera size={16} aria-hidden="true" />
                Tạo Chibi Nữ từ ảnh
                <ChevronDown size={15} aria-hidden="true" />
              </button>
              {showStudio && <PhotoToChibiStudio />}
            </>
          )}
        </form>
      </div>
    </main>
  );
}
