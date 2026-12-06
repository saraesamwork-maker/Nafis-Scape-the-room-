import { useCallback, useEffect, useMemo, useState } from 'react';
import { GamePlayView } from './components/GamePlayView';
import { MainMenu } from './components/MainMenu';
import { OutcomeView } from './components/OutcomeView';
import {
  buildStageSpotStates,
  describe3DDirection,
  getRoomTheme,
  getSpotsForStage,
} from './data/rooms';
import {
  AnsweredRecord,
  GameScreen,
  MissionConfig,
  NafsQuestion,
  RoomSpot,
  SpotState,
  StageLevel,
  UiLanguage,
  calculateQuestionPoints,
} from './types/game';
import { soundEngine } from './utils/sound';

const INITIAL_CONFIG: MissionConfig = {
  grade: 'grade6',
  subject: 'mixed',
  startStage: 1,
  roomTheme: 'archive',
  timerMinutes: 0,
};

function getInitialStageBriefing(stage: StageLevel): { en: string; ar: string } {
  if (stage === 1) {
    return {
      en: 'Stage 1 (Dim Hall): Spot the lit objects and crack all 7 locks in any order to forge the Golden Key!',
      ar: 'المرحلة ١ (القاعة المضاءة): اتجه نحو الأجسام المضيئة وافتح الأماكن السبعة بأي ترتيب لتجميع المفتاح الذهبي!',
    };
  }
  if (stage === 2) {
    return {
      en: 'Stage 2 (Shadowed Wing): Darkness hides the labels! Sweep your camera flashlight over clocks, mirrors, lamps & globes to uncover all 7 locks.',
      ar: 'المرحلة ٢ (الجناح المظلم): الظلام يخفي الأسماء! وجّه كشاف الكاميرا نحو الساعة والمرآة والمصباح والكرة الأرضية لاكتشاف الألغاز السبعة.',
    };
  }
  return {
    en: 'Stage 3 (Deep Sanctum): Navigate the stone pillars in deep darkness! Follow faint embers with your flashlight to unlock all 7 ancient challenges.',
    ar: 'المرحلة ٣ (القبو العميق): تحرك بحذر بين الأعمدة في الظلام الدامس! اتبع ومضات الضوء الخافتة بكشافك لفتح التحديات السبعة الأصعب.',
  };
}

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [config, setConfig] = useState<MissionConfig>(INITIAL_CONFIG);
  const [lang, setLang] = useState<UiLanguage>('en');
  const [muted, setMuted] = useState(false);

  const [currentStage, setCurrentStage] = useState<StageLevel>(1);
  const [stageSpots, setStageSpots] = useState<RoomSpot[]>(() =>
    getSpotsForStage(getRoomTheme(INITIAL_CONFIG.roomTheme), INITIAL_CONFIG.startStage)
  );
  const [spotStates, setSpotStates] = useState<Record<string, SpotState>>({});
  const [trailOrder, setTrailOrder] = useState<string[]>([]);
  const [guidedTargetSpotId, setGuidedTargetSpotId] = useState<string | null>(null);
  const [activeClue, setActiveClue] = useState<{ en: string; ar: string }>(() =>
    getInitialStageBriefing(1)
  );
  const [hasKey, setHasKey] = useState(false);
  const [usedQuestionIds, setUsedQuestionIds] = useState<Set<string>>(new Set());
  const [previousTrailStarts, setPreviousTrailStarts] = useState<string[]>([]);
  const [records, setRecords] = useState<AnsweredRecord[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const totalScore = useMemo(
    () => records.reduce((sum, rec) => sum + rec.pointsEarned, 0),
    [records]
  );

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const setupStage = useCallback(
    (
      targetConfig: MissionConfig,
      stage: StageLevel,
      existingUsedIds: Set<string>,
      priorStarts: string[]
    ) => {
      const theme = getRoomTheme(targetConfig.roomTheme);
      const built = buildStageSpotStates(theme, targetConfig, stage, existingUsedIds, priorStarts);
      const nextUsed = new Set(existingUsedIds);
      built.assignedQuestionsIds.forEach((id) => nextUsed.add(id));

      const firstId = built.trailOrder[0] || null;

      setCurrentStage(stage);
      setStageSpots(built.spots);
      setSpotStates(built.spotStates);
      setTrailOrder(built.trailOrder);
      setGuidedTargetSpotId(null);
      setActiveClue(getInitialStageBriefing(stage));
      setHasKey(false);
      setUsedQuestionIds(nextUsed);
      setPreviousTrailStarts(firstId ? [...priorStarts, firstId] : priorStarts);
      setScreen('playing');
    },
    []
  );

  const startNewRun = useCallback(
    (targetConfig: MissionConfig) => {
      setRecords([]);
      setElapsedSeconds(0);
      setRemainingSeconds(
        targetConfig.timerMinutes > 0 ? targetConfig.timerMinutes * 60 : null
      );
      setupStage(targetConfig, targetConfig.startStage, new Set<string>(), []);
    },
    [setupStage]
  );

  useEffect(() => {
    if (screen !== 'playing') return;

    const timerId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setRemainingSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          setScreen('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [screen]);

  const handleSealCracked = useCallback((spotId: string) => {
    setSpotStates((prev) => {
      const current = prev[spotId];
      if (!current || current.sealCracked) return prev;
      return {
        ...prev,
        [spotId]: {
          ...current,
          sealCracked: true,
        },
      };
    });
  }, []);

  const handleSolvedSpot = useCallback(
    (spot: RoomSpot, question: NafsQuestion, attempts: number, usedHint: boolean) => {
      const current = spotStates[spot.id];
      if (!current || current.searched) return;

      const pointsEarned = calculateQuestionPoints(attempts);

      if (spot.isExit) {
        const nextStates: Record<string, SpotState> = {
          ...spotStates,
          [spot.id]: {
            ...current,
            sealCracked: true,
            searched: true,
            clueMessage: 'Exit Gate Unlocked! You escaped this stage!',
            clueMessageAr: 'تم فتح البوابة الرئيسية بنجاح! لقد هربت من هذه المرحلة!',
          },
        };
        setSpotStates(nextStates);
      } else {
        const searchableSpots = stageSpots.filter((s) => !s.isExit);
        const alreadySolvedOtherCount = searchableSpots.filter(
          (s) => s.id !== spot.id && spotStates[s.id]?.searched
        ).length;
        const solvedAfterThis = alreadySolvedOtherCount + 1;
        const totalSearchable = searchableSpots.length;

        const remainingIds = trailOrder.filter(
          (id) => id !== spot.id && !spotStates[id]?.searched
        );
        const remainingSpotIds =
          remainingIds.length > 0
            ? remainingIds
            : searchableSpots
                .filter((s) => s.id !== spot.id && !spotStates[s.id]?.searched)
                .map((s) => s.id);

        if (remainingSpotIds.length === 0) {
          const exitSpot = stageSpots.find((s) => s.isExit);
          const dir = exitSpot ? describe3DDirection(spot, exitSpot) : { en: 'north', ar: 'الشمال' };
          const enMsg = exitSpot
            ? `All ${totalSearchable} challenges solved! Golden Key forged — go to ${exitSpot.title} (${dir.en}) to escape!`
            : `All ${totalSearchable} challenges solved! Golden Key forged — go to the Main Exit Gate!`;
          const arMsg = exitSpot
            ? `أحسنت! أنهيت جميع الأسئلة الـ ${totalSearchable} واكتمل المفتاح الذهبي — توجّه الآن إلى ${exitSpot.titleAr} (باتجاه ${dir.ar})!`
            : `أحسنت! أنهيت جميع الأسئلة السبعة واكتمل المفتاح الذهبي — توجّه الآن إلى البوابة الرئيسية!`;

          soundEngine.victoryFanfare();
          setHasKey(true);
          setGuidedTargetSpotId(exitSpot?.id ?? null);
          setActiveClue({ en: enMsg, ar: arMsg });
          setSpotStates({
            ...spotStates,
            [spot.id]: {
              ...current,
              sealCracked: true,
              searched: true,
              hasKey: true,
              nextTargetSpotId: exitSpot?.id,
              clueMessage: enMsg,
              clueMessageAr: arMsg,
            },
          });
        } else {
          const remainingCount = remainingSpotIds.length;
          const suggestion = stageSpots.find((s) => s.id === remainingSpotIds[0]);
          const enMsg = suggestion
            ? `Key Shard ${solvedAfterThis}/${totalSearchable} (+${pointsEarned} pts)! ${remainingCount} left — follow light cues (e.g. ${suggestion.title}).`
            : `Key Shard ${solvedAfterThis}/${totalSearchable} (+${pointsEarned} pts)! Pick any remaining light source.`;
          const arMsg = suggestion
            ? `الجزء ${solvedAfterThis} من ${totalSearchable} (+${pointsEarned} نقطة)! متبقي ${remainingCount} — ابحث عن الأضواء مثل ${suggestion.titleAr}.`
            : `الجزء ${solvedAfterThis} من ${totalSearchable} (+${pointsEarned} نقطة)! واصل البحث في القاعة.`;

          setGuidedTargetSpotId(null);
          setActiveClue({ en: enMsg, ar: arMsg });
          setSpotStates({
            ...spotStates,
            [spot.id]: {
              ...current,
              sealCracked: true,
              searched: true,
              hasKey: false,
              clueMessage: enMsg,
              clueMessageAr: arMsg,
            },
          });
        }
      }

      setRecords((prev) => {
        if (prev.some((r) => r.questionId === question.id && r.stage === currentStage)) {
          return prev;
        }
        return [
          ...prev,
          {
            questionId: question.id,
            subject: question.subject,
            skill: question.skill,
            stage: currentStage,
            correctOnFirstTry: attempts === 1,
            attempts,
            usedHint,
            pointsEarned,
          },
        ];
      });
    },
    [currentStage, spotStates, stageSpots, trailOrder]
  );

  const handleAttemptFail = useCallback(() => {
    if (config.timerMinutes > 0) {
      setRemainingSeconds((prev) => (prev === null ? null : Math.max(1, prev - 10)));
    }
  }, [config.timerMinutes]);

  const handleStageEscaped = useCallback(() => {
    if (currentStage < 3) {
      soundEngine.unlockSuccess();
      setScreen('stage_clear');
    } else {
      soundEngine.victoryFanfare();
      setScreen('victory');
    }
  }, [currentStage]);

  const handleContinueNextStage = useCallback(() => {
    const nextStage = Math.min(3, currentStage + 1) as StageLevel;
    setupStage(config, nextStage, usedQuestionIds, previousTrailStarts);
  }, [config, currentStage, previousTrailStarts, setupStage, usedQuestionIds]);

  if (screen === 'menu') {
    return (
      <MainMenu
        config={config}
        lang={lang}
        muted={muted}
        onChangeConfig={setConfig}
        onChangeLang={setLang}
        onToggleMute={toggleMute}
        onStartGame={() => startNewRun(config)}
      />
    );
  }

  if (screen === 'stage_clear' || screen === 'victory' || screen === 'timeout') {
    return (
      <OutcomeView
        outcome={screen}
        config={config}
        lang={lang}
        currentStage={currentStage}
        elapsedSeconds={elapsedSeconds}
        remainingSeconds={remainingSeconds}
        totalScore={totalScore}
        records={records}
        onContinueNextStage={handleContinueNextStage}
        onPlayAgain={() => startNewRun(config)}
        onBackToMenu={() => setScreen('menu')}
      />
    );
  }

  const activeTheme = getRoomTheme(config.roomTheme);

  return (
    <GamePlayView
      config={config}
      lang={lang}
      onChangeLang={setLang}
      theme={activeTheme}
      stageSpots={stageSpots}
      currentStage={currentStage}
      spotStates={spotStates}
      guidedTargetSpotId={guidedTargetSpotId}
      activeClue={activeClue}
      hasKey={hasKey}
      totalScore={totalScore}
      remainingSeconds={remainingSeconds}
      muted={muted}
      onToggleMute={toggleMute}
      onSealCracked={handleSealCracked}
      onSolvedSpot={handleSolvedSpot}
      onAttemptFail={handleAttemptFail}
      onStageEscaped={handleStageEscaped}
      onExitToMenu={() => setScreen('menu')}
    />
  );
}
