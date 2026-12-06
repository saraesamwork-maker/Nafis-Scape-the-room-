import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Award,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Crosshair,
  Globe,
  KeyRound,
  LogOut,
  Map as MapIcon,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { UI_COPY } from '../data/translations';
import { Room3DEngine } from '../three/Room3DEngine';
import {
  MissionConfig,
  NafsQuestion,
  RoomSpot,
  RoomTheme,
  SpotState,
  StageLevel,
  UiLanguage,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { HotspotModal } from './HotspotModal';

interface GamePlayViewProps {
  config: MissionConfig;
  lang: UiLanguage;
  onChangeLang: (lang: UiLanguage) => void;
  theme: RoomTheme;
  stageSpots: RoomSpot[];
  currentStage: StageLevel;
  spotStates: Record<string, SpotState>;
  guidedTargetSpotId: string | null;
  activeClue: { en: string; ar: string };
  hasKey: boolean;
  totalScore: number;
  remainingSeconds: number | null;
  muted: boolean;
  onToggleMute: () => void;
  onSealCracked: (spotId: string) => void;
  onSolvedSpot: (spot: RoomSpot, question: NafsQuestion, attempts: number, usedHint: boolean) => void;
  onAttemptFail: () => void;
  onStageEscaped: () => void;
  onExitToMenu: () => void;
}

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const GamePlayView: React.FC<GamePlayViewProps> = ({
  config,
  lang,
  onChangeLang,
  theme,
  stageSpots,
  currentStage,
  spotStates,
  guidedTargetSpotId,
  activeClue,
  hasKey,
  totalScore,
  remainingSeconds,
  muted,
  onToggleMute,
  onSealCracked,
  onSolvedSpot,
  onAttemptFail,
  onStageEscaped,
  onExitToMenu,
}) => {
  const copy = UI_COPY[lang];
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Room3DEngine | null>(null);
  const radarArrowRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const warningTimerRef = useRef<number | null>(null);

  const [nearbySpotId, setNearbySpotId] = useState<string | null>(null);
  const [activeSpot, setActiveSpot] = useState<RoomSpot | null>(null);
  const [openingSpot, setOpeningSpot] = useState<RoomSpot | null>(null);
  const [gateBlockedAlert, setGateBlockedAlert] = useState<string | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [spotsDrawerOpen, setSpotsDrawerOpen] = useState(false);

  const spotsById = useMemo(() => {
    const map = new Map<string, RoomSpot>();
    stageSpots.forEach((s) => map.set(s.id, s));
    return map;
  }, [stageSpots]);

  const searchableSpots = useMemo(() => stageSpots.filter((s) => !s.isExit), [stageSpots]);
  const solvedCount = useMemo(
    () => searchableSpots.filter((s) => spotStates[s.id]?.searched).length,
    [searchableSpots, spotStates]
  );

  // Start eerie/thrilling background ambience & ensure it unlocks on first interaction
  useEffect(() => {
    soundEngine.startAmbience();
    const wakeAudio = () => {
      soundEngine.startAmbience();
    };
    window.addEventListener('pointerdown', wakeAudio, { once: true });
    window.addEventListener('keydown', wakeAudio, { once: true });

    return () => {
      window.removeEventListener('pointerdown', wakeAudio);
      window.removeEventListener('keydown', wakeAudio);
      soundEngine.stopAmbience();
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      if (warningTimerRef.current !== null) window.clearTimeout(warningTimerRef.current);
    };
  }, []);

  const spotStatesRef = useRef(spotStates);
  spotStatesRef.current = spotStates;
  const hasKeyRef = useRef(hasKey);
  hasKeyRef.current = hasKey;
  const solvedCountRef = useRef(solvedCount);
  solvedCountRef.current = solvedCount;
  const langRef = useRef(lang);
  langRef.current = lang;

  const openSpotById = useCallback(
    (spotId: string) => {
      const spot = spotsById.get(spotId);
      if (!spot) return;
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      soundEngine.startAmbience();

      const total = searchableSpots.length;
      const done = solvedCountRef.current;

      // Locked Main Exit Gate clicked before all 7 spots are solved
      if (spot.isExit && (!hasKeyRef.current || done < total)) {
        const remaining = total - done;
        soundEngine.playLockedGateRattle();
        setGateBlockedAlert(
          langRef.current === 'ar'
            ? `البوابة الرئيسية مقفلة! لا يمكنك فتحها حتى تحل جميع الأسئلة السبعة (متبقي ${remaining}).`
            : `Main Exit Gate Sealed! Solve all 7 challenges first (${remaining} remaining).`
        );
        if (warningTimerRef.current !== null) window.clearTimeout(warningTimerRef.current);
        warningTimerRef.current = window.setTimeout(() => setGateBlockedAlert(null), 4200);
        setActiveSpot(spot);
        return;
      }

      const st = spotStatesRef.current[spot.id];
      if (st?.searched) {
        soundEngine.click();
        setActiveSpot(spot);
        return;
      }

      // Play authentic opening SFX + 3D prop opening animation before question emerges
      soundEngine.playSpotOpenSound(spot.kind);
      engineRef.current?.triggerSpotOpenEffect(spot.id);
      setOpeningSpot(spot);

      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      openTimerRef.current = window.setTimeout(() => {
        setOpeningSpot(null);
        setActiveSpot(spot);
      }, 340);
    },
    [searchableSpots.length, spotsById]
  );

  // Mount Three.js 3D Room Engine cleanly whenever theme OR stage OR stageSpots changes
  // so Stage 1 -> Stage 2 -> Stage 3 builds completely distinct architecture, props, pillars, & darkness
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new Room3DEngine(container, theme, stageSpots, currentStage, lang, {
      onNearbySpotChange: (spotId) => {
        setNearbySpotId(spotId);
      },
      onActivateSpot: (spotId) => {
        openSpotById(spotId);
      },
      onPoseUpdate: (worldX, worldZ, yaw) => {
        const el = radarArrowRef.current;
        if (!el) return;
        const px = ((worldX + 9) / 18) * 100;
        const py = ((worldZ + 9) / 18) * 100;
        const deg = (-yaw * 180) / Math.PI;
        el.style.left = `${px}%`;
        el.style.top = `${py}%`;
        el.style.transform = `translate(-50%, -50%) rotate(${deg}deg)`;
      },
    });

    engineRef.current = engine;
    engine.syncState(spotStatesRef.current, guidedTargetSpotId, hasKeyRef.current, langRef.current);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Intentionally rebuild scene only on room/stage change; live state sync runs below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, currentStage, stageSpots]);

  // Reset UI modal state whenever stage or theme changes
  useEffect(() => {
    setActiveSpot(null);
    setOpeningSpot(null);
    setNearbySpotId(null);
    setGateBlockedAlert(null);
    setSpotsDrawerOpen(false);
    engineRef.current?.resetPose();
  }, [currentStage, theme.id]);

  // Pause 3D movement while a question modal or opening sequence is active
  useEffect(() => {
    engineRef.current?.setPaused(Boolean(activeSpot || openingSpot));
  }, [activeSpot, openingSpot]);

  // Sync spot lock states, guided clue target, Golden Key, and language to 3D scene
  useEffect(() => {
    engineRef.current?.syncState(spotStates, guidedTargetSpotId, hasKey, lang);
  }, [spotStates, guidedTargetSpotId, hasKey, lang]);

  const handleCloseModal = useCallback(() => {
    const exitSpot = stageSpots.find((s) => s.isExit);
    const justClearedExit = Boolean(
      activeSpot?.isExit && exitSpot && spotStates[exitSpot.id]?.searched
    );
    setActiveSpot(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (justClearedExit) {
      onStageEscaped();
    }
  }, [activeSpot, onStageEscaped, spotStates, stageSpots]);

  const nearbySpot = nearbySpotId ? spotsById.get(nearbySpotId) ?? null : null;

  const setDpad = (turn: number, move: number) => {
    soundEngine.startAmbience();
    engineRef.current?.setDpadInput({ turn, move });
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b101b] text-slate-100 select-none">
      {/* Isolated Full-Viewport Three.js WebGL Mount */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* Minimal Top Bar HUD (no backdrop-blur over WebGL) */}
      <header className="pointer-events-none absolute top-0 inset-x-0 z-20 p-3 sm:p-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0D1422]/92 px-2.5 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                soundEngine.stopAmbience();
                onExitToMenu();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-amber-300 px-2 py-1 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{copy.exitToMenu}</span>
            </button>

            <span className="h-4 w-px bg-slate-700" aria-hidden="true" />

            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300 px-1">
              <span className="font-semibold text-white">
                {lang === 'ar' ? theme.nameAr : theme.name}
              </span>
              <span className="text-slate-500">·</span>
              <span>{copy.subjects[config.subject].title}</span>
            </div>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0D1422]/92 px-2.5 py-1.5 shadow-lg">
            <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-semibold tabular-nums text-slate-100 whitespace-nowrap">
              {copy.stageWord} {currentStage}/3
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/50 text-xs font-mono font-bold tabular-nums text-amber-200 whitespace-nowrap">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {totalScore} {copy.ptsWord}
              </span>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-semibold tabular-nums text-emerald-300 whitespace-nowrap">
              {copy.spotsChecked}: {solvedCount}/{searchableSpots.length}
            </div>

            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                hasKey
                  ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-300'
              }`}
            >
              <KeyRound className={`w-3.5 h-3.5 ${hasKey ? 'text-amber-300' : 'text-slate-500'}`} />
              <span className="hidden md:inline">{hasKey ? copy.keyFound : copy.keyMissing}</span>
            </div>

            {remainingSeconds !== null && (
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                  remainingSeconds <= 90
                    ? 'border-rose-500/70 bg-rose-500/15 text-rose-300'
                    : 'border-slate-700 bg-slate-900 text-amber-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatClock(remainingSeconds)}</span>
              </div>
            )}

            {/* Sound Mute / Unmute Toggle */}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? copy.soundOff : copy.soundOn}
              title={muted ? copy.soundOff : copy.soundOn}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                muted
                  ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                  : 'border-amber-400/50 bg-amber-500/15 text-amber-200'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden lg:inline">{muted ? copy.soundOff : copy.soundOn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                onChangeLang(lang === 'en' ? 'ar' : 'en');
              }}
              aria-label="Switch Language"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-700 hover:border-amber-400/70 text-xs font-semibold text-slate-200 hover:text-amber-200 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Locked Exit Gate Alert Banner */}
      {gateBlockedAlert && !activeSpot && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 z-30 max-w-md w-[92%]"
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/70 bg-[#1c0d14]/95 px-4 py-2.5 text-xs sm:text-sm font-semibold text-rose-100 shadow-2xl">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{gateBlockedAlert}</span>
          </div>
        </div>
      )}

      {/* Brief Prop Opening Transition Banner while 3D Safe/Door/Clock swings open */}
      {openingSpot && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          <div className="rounded-xl border border-amber-400/80 bg-[#0D1422]/94 px-5 py-3 text-sm font-bold text-amber-200 shadow-2xl">
            {lang === 'ar'
              ? `جارٍ فتح ${openingSpot.titleAr}...`
              : `Unsealing ${openingSpot.title}...`}
          </div>
        </div>
      )}

      {/* Subtle First-Person Crosshair Reticle in Center */}
      {!activeSpot && !openingSpot && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <Crosshair className="w-5 h-5 text-amber-300/55" />
        </div>
      )}

      {/* Nearby Object Interaction Prompt */}
      {nearbySpot && !activeSpot && !openingSpot && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="absolute bottom-36 sm:bottom-32 left-1/2 -translate-x-1/2 z-20"
        >
          <button
            type="button"
            onClick={() => openSpotById(nearbySpot.id)}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm shadow-2xl border-2 border-amber-200 cursor-pointer whitespace-nowrap"
          >
            <kbd className="px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-mono text-[11px]">
              SPACE
            </kbd>
            <span>
              {copy.openSpotBtn}: {lang === 'ar' ? nearbySpot.titleAr : nearbySpot.title}
            </span>
          </button>
        </div>
      )}

      {/* Unified Collapsible Bottom Control & Clue Dock */}
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="pointer-events-none absolute bottom-3 inset-x-0 z-20 px-3 flex flex-col items-center gap-2"
      >
        {spotsDrawerOpen && dockExpanded && (
          <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#0D1422]/95 p-3 shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-amber-300">
                {lang === 'ar'
                  ? 'اختر أي مكان بحرية للتحرك إليه أو ابحث عنه في الظلام بالكشاف'
                  : 'Tap any spot to walk toward it, or sweep your flashlight in the dark room'}
              </span>
              <button
                type="button"
                onClick={() => setSpotsDrawerOpen(false)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                {copy.close}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {stageSpots.map((spot) => {
                const st = spotStates[spot.id];
                const solved = Boolean(st?.searched);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      setSpotsDrawerOpen(false);
                      engineRef.current?.walkToSpot(spot.id, true);
                    }}
                    className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-medium transition-colors cursor-pointer truncate ${
                      solved
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                        : spot.isExit && hasKey
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                          : 'border-slate-700 bg-slate-900 hover:border-slate-500 text-slate-200'
                    }`}
                  >
                    <span className="block truncate">
                      {lang === 'ar' ? spot.titleAr : spot.title}
                    </span>
                    <span className="text-[10px] font-mono opacity-80">
                      {solved
                        ? lang === 'ar'
                          ? 'تم الحل ✓'
                          : 'Solved ✓'
                        : spot.isExit
                          ? hasKey
                            ? lang === 'ar'
                              ? 'جاهز!'
                              : 'Ready!'
                            : lang === 'ar'
                              ? 'مقفل'
                              : 'Sealed'
                          : lang === 'ar'
                            ? 'مغلق'
                            : 'Locked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pointer-events-auto w-full max-w-3xl rounded-2xl border border-slate-700/90 bg-[#0D1422]/94 px-3 py-2 shadow-2xl">
          {!dockExpanded ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0 text-xs text-amber-200">
                <Compass className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="truncate font-medium">
                  {lang === 'ar' ? activeClue.ar : activeClue.en}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDockExpanded(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-700 text-xs text-slate-200 hover:border-amber-400 cursor-pointer shrink-0"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'إظهار التحكم' : 'Controls'}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div
                  title={lang === 'ar' ? 'خريطة الغرفة المصغرة' : 'Mini Room Radar'}
                  className="relative w-14 h-14 rounded-xl border border-slate-700 bg-slate-950 shrink-0 overflow-hidden"
                >
                  {stageSpots.map((sp) => {
                    const solved = Boolean(spotStates[sp.id]?.searched);
                    return (
                      <span
                        key={sp.id}
                        style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                          sp.isExit ? 'w-2.5 h-2.5' : 'w-2 h-2'
                        } ${
                          solved
                            ? 'bg-emerald-400'
                            : sp.isExit
                              ? hasKey
                                ? 'bg-amber-300'
                                : 'bg-rose-400/75'
                              : currentStage === 1
                                ? 'bg-sky-400/85'
                                : 'bg-amber-300/60'
                        }`}
                      />
                    );
                  })}
                  <div
                    ref={radarArrowRef}
                    style={{ left: '50%', top: '80%', transform: 'translate(-50%, -50%)' }}
                    className="absolute w-3.5 h-3.5 flex items-center justify-center pointer-events-none"
                  >
                    <div
                      className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[10px] border-b-amber-400"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? `موقف المغامرة (${copy.stageWord} ${currentStage}):`
                        : `Mission Status (${copy.stageWord} ${currentStage}):`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-100 leading-snug line-clamp-2">
                    {lang === 'ar' ? activeClue.ar : activeClue.en}
                  </p>
                </div>
              </div>

              <div dir="ltr" className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Turn Camera Left"
                  title={lang === 'ar' ? 'لف الكاميرا يسار (←)' : 'Turn Left (← / A)'}
                  onPointerDown={() => setDpad(1, 0)}
                  onPointerUp={() => setDpad(0, 0)}
                  onPointerLeave={() => setDpad(0, 0)}
                  onPointerCancel={() => setDpad(0, 0)}
                  className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 hover:border-amber-400 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Walk Forward"
                  title={lang === 'ar' ? 'تحرك للأمام (↑)' : 'Walk Forward (↑ / W)'}
                  onPointerDown={() => setDpad(0, 1)}
                  onPointerUp={() => setDpad(0, 0)}
                  onPointerLeave={() => setDpad(0, 0)}
                  onPointerCancel={() => setDpad(0, 0)}
                  className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 hover:border-amber-400 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-100 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Walk Backward"
                  title={lang === 'ar' ? 'تراجع للخلف (↓)' : 'Walk Backward (↓ / S)'}
                  onPointerDown={() => setDpad(0, -1)}
                  onPointerUp={() => setDpad(0, 0)}
                  onPointerLeave={() => setDpad(0, 0)}
                  onPointerCancel={() => setDpad(0, 0)}
                  className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 hover:border-amber-400 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-100 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Turn Camera Right"
                  title={lang === 'ar' ? 'لف الكاميرا يمين (→)' : 'Turn Right (→ / D)'}
                  onPointerDown={() => setDpad(-1, 0)}
                  onPointerUp={() => setDpad(0, 0)}
                  onPointerLeave={() => setDpad(0, 0)}
                  onPointerCancel={() => setDpad(0, 0)}
                  className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 hover:border-amber-400 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-100 cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                </button>

                <span className="h-5 w-px bg-slate-700 mx-0.5" aria-hidden="true" />

                <button
                  type="button"
                  onClick={() => setSpotsDrawerOpen((v) => !v)}
                  aria-label="Toggle Room Spots List"
                  title={lang === 'ar' ? 'قائمة الأماكن والأبواب' : 'Room Spots List'}
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer ${
                    spotsDrawerOpen
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                      : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <MapIcon className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSpotsDrawerOpen(false);
                    setDockExpanded(false);
                  }}
                  aria-label="Collapse Control Bar"
                  className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 hover:border-slate-500 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Door / Spot 2-Layer Escape Lock Modal */}
      {activeSpot && spotStates[activeSpot.id] && (
        <HotspotModal
          spot={activeSpot}
          spotState={spotStates[activeSpot.id]}
          hasKey={hasKey}
          solvedCount={solvedCount}
          totalSearchable={searchableSpots.length}
          lang={lang}
          onClose={handleCloseModal}
          onSealCracked={onSealCracked}
          onSolvedSpot={onSolvedSpot}
          onAttemptFail={onAttemptFail}
        />
      )}
    </div>
  );
};
