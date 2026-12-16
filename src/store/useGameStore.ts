import { create } from 'zustand';
import {
  DEFAULT_CUSTOM_MESSAGE,
  DEFAULT_MEMORIES,
  MemoryQuestion,
  SHOOTING_STAR_WISHES,
} from '../data/defaultMemories';
import {
  DEFAULT_LOVE_COUPONS,
  PARTNER_WHISPERS,
  PLAYER_WHISPERS,
  RewardType,
  SPECIAL_GOLD_TILES,
  SpecialTileType,
  TILE_REWARDS,
} from '../data/tileRewards';
import { DEFAULT_FEMALE_DNA, FemaleChibiDNA } from '../utils/chibiDna';
import { STEP_POSITIONS, TOTAL_STEPS } from '../utils/mountainPath';
import { GiftPayload } from '../utils/shareLink';
import { musicBoxEngine, MusicTrack } from '../audio/musicBoxEngine';

export type Gender = 'male' | 'female';
export type GamePhase = 'welcome' | 'playing' | 'reunion';
export type CameraMode = 'free' | 'cinematic';
export type CoupleAction = 'idle' | 'hug' | 'cocoa';

export interface CameraFocusTrigger {
  type: 'step' | 'summit' | 'overview';
  step?: number;
  id: number;
}

export interface AnsweredMemory {
  step: number;
  question: string;
  answer: string;
  answeredAt: string;
}

export interface LanternItem {
  id: string;
  origin: [number, number, number];
  createdAt: number;
}

export interface ShootingStarItem {
  id: string;
  startPoint: [number, number, number];
  createdAt: number;
}

export interface CollectedReward {
  id: string;
  step: number;
  type: RewardType;
  name: string;
  emoji: string;
}

export interface ActiveRewardToast {
  id: string;
  type: RewardType;
  name: string;
  emoji: string;
  origin: [number, number, number];
  createdAt: number;
}

export interface DiceImpactEvent {
  id: number;
  value: number;
  position: [number, number, number];
  createdAt: number;
}

export interface SpeechBubbleState {
  role: 'player' | 'partner';
  text: string;
  id: number;
}

interface GameState {
  phase: GamePhase;
  playerName: string;
  playerGender: Gender;
  partnerName: string;
  partnerGender: Gender;
  femaleDna: FemaleChibiDNA;

  isGiftMode: boolean;
  customMessage: string;
  memories: MemoryQuestion[];
  anniversaryDate: string;
  treePhotos: string[];
  selectedTreePhoto: string | null;
  loveCoupons: string[];

  currentStep: number;
  visualStep: number;
  targetStep: number;
  visitedSteps: number[];

  isRollingDice: boolean;
  diceValue: number;
  diceRollId: number;
  isMoving: boolean;
  diceImpactEvent: DiceImpactEvent | null;

  activeMemoryStep: number | null;
  activeQuestionId: number;
  answeredMemories: Record<number, AnsweredMemory>;
  litStarCount: number;

  activeSpecialStep: number | null;
  completedSpecialSteps: number[];
  airKissBurstId: number;

  collectedRewards: CollectedReward[];
  activeRewardToast: ActiveRewardToast | null;
  rewardCursor: number;
  showBagDrawer: boolean;

  speechBubble: SpeechBubbleState | null;

  lanterns: LanternItem[];
  shootingStars: ShootingStarItem[];
  wishToast: string | null;

  isChestOpen: boolean;
  showTreasureModal: boolean;
  showGiftDrawer: boolean;

  coupleAction: CoupleAction;
  snowGlobeShakeUntil: number;
  wishingOrbText: string | null;

  isMuted: boolean;
  musicTrack: MusicTrack;
  asmrEnabled: boolean;
  cameraMode: CameraMode;
  cameraFocusTrigger: CameraFocusTrigger | null;

  setPlayerInfo: (info: {
    playerName?: string;
    playerGender?: Gender;
    partnerName?: string;
  }) => void;
  setFemaleDna: (partial: Partial<FemaleChibiDNA>) => void;
  setCustomMessage: (message: string) => void;
  setMemories: (memories: MemoryQuestion[]) => void;
  setAnniversaryDate: (date: string) => void;
  setTreePhotos: (urls: string[]) => void;
  setSelectedTreePhoto: (url: string | null) => void;
  setLoveCoupons: (coupons: string[]) => void;
  applyGiftPayload: (payload: GiftPayload) => void;

  startGame: () => void;
  rollDice: () => void;
  onDiceLanded: () => void;
  onStepLanded: (step: number) => void;
  onMoveComplete: () => void;

  swapActiveQuestion: () => void;
  submitMemoryAnswer: (answer: string) => void;
  closeMemoryModal: () => void;

  completeSpecialTile: (type: SpecialTileType) => void;
  triggerSpeechBubble: (role: 'player' | 'partner', text?: string) => void;
  setShowBagDrawer: (show: boolean) => void;

  spawnShootingStar: (point: [number, number, number]) => void;
  openChest: () => void;
  setShowTreasureModal: (show: boolean) => void;
  setShowGiftDrawer: (show: boolean) => void;

  triggerCoupleAction: (action: 'hug' | 'cocoa') => void;
  shakeSnowGlobe: () => void;
  submitWishingOrb: (wish: string) => void;

  toggleMute: () => void;
  cycleMusicTrack: () => void;
  toggleAsmr: () => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCinematicMode: () => void;
  requestCameraFocus: (
    type: 'step' | 'summit' | 'overview',
    step?: number
  ) => void;
}

let wishTimer: number | null = null;
let rewardTimer: number | null = null;
let bubbleTimer: number | null = null;
let chestModalTimer: number | null = null;
let coupleActionTimer: number | null = null;
let focusIdCounter = 1;
let impactIdCounter = 1;
let bubbleIdCounter = 1;

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'welcome',
  playerName: 'Minh',
  playerGender: 'male',
  partnerName: 'Linh',
  partnerGender: 'female',
  femaleDna: { ...DEFAULT_FEMALE_DNA },

  isGiftMode: false,
  customMessage: DEFAULT_CUSTOM_MESSAGE,
  memories: DEFAULT_MEMORIES,
  anniversaryDate: '',
  treePhotos: [],
  selectedTreePhoto: null,
  loveCoupons: [...DEFAULT_LOVE_COUPONS],

  currentStep: 0,
  visualStep: 0,
  targetStep: 0,
  visitedSteps: [0],

  isRollingDice: false,
  diceValue: 1,
  diceRollId: 0,
  isMoving: false,
  diceImpactEvent: null,

  activeMemoryStep: null,
  activeQuestionId: 1,
  answeredMemories: {},
  litStarCount: 0,

  activeSpecialStep: null,
  completedSpecialSteps: [],
  airKissBurstId: 0,

  collectedRewards: [],
  activeRewardToast: null,
  rewardCursor: 0,
  showBagDrawer: false,

  speechBubble: null,

  lanterns: [],
  shootingStars: [],
  wishToast: null,

  isChestOpen: false,
  showTreasureModal: false,
  showGiftDrawer: false,

  coupleAction: 'idle',
  snowGlobeShakeUntil: 0,
  wishingOrbText: null,

  isMuted: false,
  musicTrack: 'jingle',
  asmrEnabled: false,
  cameraMode: 'free',
  cameraFocusTrigger: null,

  setPlayerInfo: ({ playerName, playerGender, partnerName }) =>
    set((state) => {
      const nextGender = playerGender ?? state.playerGender;
      return {
        playerName: playerName !== undefined ? playerName : state.playerName,
        playerGender: nextGender,
        partnerGender: nextGender === 'male' ? 'female' : 'male',
        partnerName: partnerName !== undefined ? partnerName : state.partnerName,
      };
    }),

  setFemaleDna: (partial) =>
    set((state) => ({
      femaleDna: { ...state.femaleDna, ...partial },
    })),

  setCustomMessage: (message) => set({ customMessage: message }),
  setMemories: (memories) => set({ memories }),
  setAnniversaryDate: (date) => set({ anniversaryDate: date }),
  setTreePhotos: (urls) => set({ treePhotos: urls }),
  setSelectedTreePhoto: (url) => set({ selectedTreePhoto: url }),
  setLoveCoupons: (coupons) => set({ loveCoupons: coupons }),

  applyGiftPayload: (payload) =>
    set(() => {
      const playerGender: Gender = payload.g === 'female' ? 'female' : 'male';
      const partnerGender: Gender = playerGender === 'male' ? 'female' : 'male';
      const mergedMemories = DEFAULT_MEMORIES.map((item, idx) => {
        const customQ = payload.q?.[idx]?.trim();
        return customQ ? { ...item, question: customQ } : item;
      });
      const mergedCoupons = DEFAULT_LOVE_COUPONS.map((def, idx) => {
        const customC = payload.cp?.[idx]?.trim();
        return customC || def;
      });
      return {
        playerName: payload.p,
        playerGender,
        partnerName: payload.r,
        partnerGender,
        femaleDna: payload.d ? { ...DEFAULT_FEMALE_DNA, ...payload.d } : { ...DEFAULT_FEMALE_DNA },
        customMessage: payload.m.trim() ? payload.m : DEFAULT_CUSTOM_MESSAGE,
        memories: mergedMemories,
        anniversaryDate: payload.ad ?? '',
        treePhotos: payload.ph ?? [],
        loveCoupons: mergedCoupons,
        isGiftMode: true,
        showGiftDrawer: false,
      };
    }),

  startGame: () => {
    const { isMuted, musicTrack } = get();
    musicBoxEngine.unlock();
    musicBoxEngine.setMuted(isMuted);
    musicBoxEngine.start(musicTrack);
    set({
      phase: 'playing',
      cameraMode: 'free',
      cameraFocusTrigger: { type: 'step', step: 0, id: focusIdCounter++ },
    });
  },

  rollDice: () => {
    const {
      phase,
      isRollingDice,
      isMoving,
      activeMemoryStep,
      activeSpecialStep,
      currentStep,
    } = get();
    if (
      phase !== 'playing' ||
      isRollingDice ||
      isMoving ||
      activeMemoryStep !== null ||
      activeSpecialStep !== null ||
      currentStep >= TOTAL_STEPS
    ) {
      return;
    }
    const nextValue = Math.floor(Math.random() * 6) + 1;
    musicBoxEngine.unlock();
    musicBoxEngine.playDiceRoll();
    set((state) => ({
      isRollingDice: true,
      diceValue: nextValue,
      diceRollId: state.diceRollId + 1,
    }));
  },

  onDiceLanded: () => {
    const { currentStep, diceValue, isRollingDice } = get();
    if (!isRollingDice) return;
    const nextTarget = Math.min(TOTAL_STEPS, currentStep + diceValue);
    const pos = STEP_POSITIONS[Math.min(TOTAL_STEPS, currentStep)];
    musicBoxEngine.playDiceImpact(diceValue);

    set({
      isRollingDice: false,
      targetStep: nextTarget,
      isMoving: true,
      diceImpactEvent: {
        id: impactIdCounter++,
        value: diceValue,
        position: pos,
        createdAt: Date.now(),
      },
    });
  },

  onStepLanded: (step) =>
    set((state) => ({
      visualStep: step,
      visitedSteps: state.visitedSteps.includes(step)
        ? state.visitedSteps
        : [...state.visitedSteps, step],
    })),

  onMoveComplete: () => {
    const {
      targetStep,
      memories,
      answeredMemories,
      litStarCount,
      rewardCursor,
      completedSpecialSteps,
      musicTrack,
    } = get();

    // Grant next non-repeating mini reward
    const rewardDef = TILE_REWARDS[rewardCursor % TILE_REWARDS.length];
    const now = Date.now();
    const rewardOrigin = STEP_POSITIONS[Math.min(TOTAL_STEPS, targetStep)];
    const newReward: CollectedReward = {
      id: `reward-${targetStep}-${now}`,
      step: targetStep,
      type: rewardDef.type,
      name: rewardDef.name,
      emoji: rewardDef.emoji,
    };

    musicBoxEngine.playRewardChime();

    let nextTrack = musicTrack;
    if (rewardDef.type === 'music') {
      nextTrack = musicBoxEngine.cycleTrack();
    }

    if (rewardTimer !== null) window.clearTimeout(rewardTimer);
    rewardTimer = window.setTimeout(() => {
      set({ activeRewardToast: null });
    }, 3200);

    // Occasional whisper bubble along the climb
    if (targetStep < TOTAL_STEPS) {
      const role: 'player' | 'partner' = targetStep % 2 === 0 ? 'partner' : 'player';
      const pool = role === 'player' ? PLAYER_WHISPERS : PARTNER_WHISPERS;
      const text = pool[targetStep % pool.length];
      get().triggerSpeechBubble(role, text);
    }

    if (targetStep >= TOTAL_STEPS) {
      musicBoxEngine.setTrack('silent');
      musicBoxEngine.playLanternLaunch();
      const summitOrigin = STEP_POSITIONS[TOTAL_STEPS];
      set((state) => ({
        currentStep: TOTAL_STEPS,
        visualStep: TOTAL_STEPS,
        isMoving: false,
        phase: 'reunion',
        cameraMode: 'free',
        cameraFocusTrigger: { type: 'summit', id: focusIdCounter++ },
        musicTrack: 'silent',
        litStarCount: Math.min(TOTAL_STEPS, Math.max(litStarCount + 1, TOTAL_STEPS)),
        rewardCursor: state.rewardCursor + 1,
        collectedRewards: [...state.collectedRewards, newReward],
        activeRewardToast: {
          id: newReward.id,
          type: newReward.type,
          name: newReward.name,
          emoji: newReward.emoji,
          origin: rewardOrigin,
          createdAt: now,
        },
        lanterns: [
          ...state.lanterns.slice(-16),
          {
            id: `lantern-summit-${now}`,
            origin: summitOrigin,
            createdAt: now,
          },
        ],
      }));
      return;
    }

    // Check if landed on Special Gold Tile
    const isSpecial =
      Boolean(SPECIAL_GOLD_TILES[targetStep]) &&
      !completedSpecialSteps.includes(targetStep);

    const preferred =
      memories.find((m) => m.id === targetStep) ??
      memories.find((m) => !answeredMemories[m.id]) ??
      memories[0];

    set((state) => ({
      currentStep: targetStep,
      visualStep: targetStep,
      isMoving: false,
      cameraFocusTrigger: {
        type: 'step',
        step: targetStep,
        id: focusIdCounter++,
      },
      musicTrack: nextTrack,
      rewardCursor: state.rewardCursor + 1,
      collectedRewards: [...state.collectedRewards, newReward],
      activeRewardToast: {
        id: newReward.id,
        type: newReward.type,
        name: newReward.name,
        emoji: newReward.emoji,
        origin: rewardOrigin,
        createdAt: now,
      },
      activeSpecialStep: isSpecial ? targetStep : null,
      activeMemoryStep: isSpecial ? null : targetStep,
      activeQuestionId: preferred ? preferred.id : 1,
    }));
  },

  swapActiveQuestion: () =>
    set((state) => {
      const idx = state.memories.findIndex((m) => m.id === state.activeQuestionId);
      const nextIdx = (idx + 1) % state.memories.length;
      return { activeQuestionId: state.memories[nextIdx].id };
    }),

  submitMemoryAnswer: (answer) => {
    const { activeMemoryStep, activeQuestionId, memories, currentStep } = get();
    if (activeMemoryStep === null) return;
    const qObj = memories.find((m) => m.id === activeQuestionId) ?? memories[0];
    const trimmed = answer.trim() || qObj.chips[0] || 'Kỷ niệm thật đẹp ♥';
    const origin = STEP_POSITIONS[currentStep] ?? STEP_POSITIONS[0];
    const now = Date.now();

    musicBoxEngine.playLanternLaunch();

    set((state) => ({
      activeMemoryStep: null,
      litStarCount: Math.min(TOTAL_STEPS, state.litStarCount + 1),
      answeredMemories: {
        ...state.answeredMemories,
        [activeMemoryStep]: {
          step: activeMemoryStep,
          question: qObj.question,
          answer: trimmed,
          answeredAt: new Date().toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      },
      lanterns: [
        ...state.lanterns.slice(-16),
        {
          id: `lantern-${activeMemoryStep}-${now}`,
          origin,
          createdAt: now,
        },
      ],
    }));
  },

  closeMemoryModal: () => set({ activeMemoryStep: null }),

  completeSpecialTile: (type) => {
    const { activeSpecialStep, currentStep } = get();
    if (activeSpecialStep === null) return;
    const stepDone = activeSpecialStep;
    const now = Date.now();
    const origin = STEP_POSITIONS[Math.min(TOTAL_STEPS, currentStep)];

    if (type === 'hold_heart') {
      musicBoxEngine.playLanternLaunch();
      set((state) => ({
        activeSpecialStep: null,
        completedSpecialSteps: [...state.completedSpecialSteps, stepDone],
        litStarCount: Math.min(TOTAL_STEPS, state.litStarCount + 1),
        lanterns: [
          ...state.lanterns.slice(-16),
          { id: `lantern-warm-${now}`, origin, createdAt: now },
        ],
      }));
      get().triggerSpeechBubble('partner', 'Cảm nhận được hơi ấm từ bạn rồi nè 💖');
      return;
    }

    if (type === 'magic_wind') {
      const nextStep = Math.min(TOTAL_STEPS, currentStep + 1);
      musicBoxEngine.playRewardChime();
      set((state) => ({
        activeSpecialStep: null,
        completedSpecialSteps: [...state.completedSpecialSteps, stepDone],
        litStarCount: Math.min(TOTAL_STEPS, state.litStarCount + 1),
        targetStep: nextStep,
        isMoving: nextStep > currentStep,
      }));
      get().triggerSpeechBubble('player', 'Gió thần kỳ đẩy mình lên thêm 1 bậc! 🌬️');
      return;
    }

    // air_kiss
    musicBoxEngine.playShootingStar();
    set((state) => ({
      activeSpecialStep: null,
      completedSpecialSteps: [...state.completedSpecialSteps, stepDone],
      litStarCount: Math.min(TOTAL_STEPS, state.litStarCount + 1),
      airKissBurstId: state.airKissBurstId + 1,
    }));
    get().triggerSpeechBubble('partner', 'Nhận trọn cơn mưa trái tim từ bạn rồi 💋');
  },

  triggerSpeechBubble: (role, text) => {
    const pool = role === 'player' ? PLAYER_WHISPERS : PARTNER_WHISPERS;
    const chosen = text ?? pool[Math.floor(Math.random() * pool.length)];
    if (bubbleTimer !== null) window.clearTimeout(bubbleTimer);
    bubbleTimer = window.setTimeout(() => {
      set({ speechBubble: null });
    }, 3400);
    set({
      speechBubble: {
        role,
        text: chosen,
        id: bubbleIdCounter++,
      },
    });
  },

  setShowBagDrawer: (show) => set({ showBagDrawer: show }),

  spawnShootingStar: (point) => {
    const now = Date.now();
    const wish =
      SHOOTING_STAR_WISHES[
        Math.floor(Math.random() * SHOOTING_STAR_WISHES.length)
      ];
    musicBoxEngine.playShootingStar();

    if (wishTimer !== null) window.clearTimeout(wishTimer);
    wishTimer = window.setTimeout(() => {
      set({ wishToast: null });
    }, 3600);

    set((state) => ({
      wishToast: wish,
      shootingStars: [
        ...state.shootingStars.filter((s) => now - s.createdAt < 4000),
        {
          id: `star-${now}-${Math.random().toString(36).slice(2, 6)}`,
          startPoint: point,
          createdAt: now,
        },
      ],
    }));
  },

  openChest: () => {
    const { phase, isChestOpen } = get();
    if (phase !== 'reunion') return;

    if (!isChestOpen) {
      musicBoxEngine.playChestOpen();
      set({ isChestOpen: true });
      if (chestModalTimer !== null) window.clearTimeout(chestModalTimer);
      chestModalTimer = window.setTimeout(() => {
        set({ showTreasureModal: true });
      }, 950);
    } else {
      set({ showTreasureModal: true });
    }
  },

  setShowTreasureModal: (show) => set({ showTreasureModal: show }),
  setShowGiftDrawer: (show) => set({ showGiftDrawer: show }),

  triggerCoupleAction: (action) => {
    musicBoxEngine.playRewardChime();
    if (coupleActionTimer !== null) window.clearTimeout(coupleActionTimer);
    coupleActionTimer = window.setTimeout(() => {
      set({ coupleAction: 'idle' });
    }, 5500);
    set({ coupleAction: action });
    get().triggerSpeechBubble(
      'partner',
      action === 'hug'
        ? 'Ôm thật chặt sưởi ấm cả mùa đông ♥'
        : 'Cheers! Ly cacao nóng ấm áp quá ☕'
    );
  },

  shakeSnowGlobe: () => {
    musicBoxEngine.playShootingStar();
    set({ snowGlobeShakeUntil: Date.now() + 5500 });
  },

  submitWishingOrb: (wish) => {
    const trimmed = wish.trim();
    if (!trimmed) return;
    musicBoxEngine.playLanternLaunch();
    set({ wishingOrbText: trimmed });
  },

  toggleMute: () =>
    set((state) => {
      const nextMuted = !state.isMuted;
      musicBoxEngine.unlock();
      musicBoxEngine.setMuted(nextMuted);
      return { isMuted: nextMuted };
    }),

  cycleMusicTrack: () => {
    musicBoxEngine.unlock();
    const next = musicBoxEngine.cycleTrack();
    set({ musicTrack: next });
  },

  toggleAsmr: () =>
    set((state) => {
      const next = !state.asmrEnabled;
      musicBoxEngine.unlock();
      musicBoxEngine.setAsmrEnabled(next);
      return { asmrEnabled: next };
    }),

  setCameraMode: (mode) => set({ cameraMode: mode }),

  toggleCinematicMode: () =>
    set((state) => {
      const next: CameraMode =
        state.cameraMode === 'cinematic' ? 'free' : 'cinematic';
      return {
        cameraMode: next,
        cameraFocusTrigger:
          next === 'cinematic'
            ? {
                type: state.phase === 'reunion' ? 'summit' : 'overview',
                id: focusIdCounter++,
              }
            : state.cameraFocusTrigger,
      };
    }),

  requestCameraFocus: (type, step) =>
    set({
      cameraMode: 'free',
      cameraFocusTrigger: {
        type,
        step,
        id: focusIdCounter++,
      },
    }),
}));
