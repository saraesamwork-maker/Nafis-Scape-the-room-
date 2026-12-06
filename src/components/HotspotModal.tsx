import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  KeyRound,
  Lightbulb,
  Lock,
  ShieldAlert,
  Unlock,
  X,
} from 'lucide-react';
import { UI_COPY } from '../data/translations';
import {
  NafsQuestion,
  RoomSpot,
  SpotFurnitureKind,
  SpotState,
  UiLanguage,
  calculateQuestionPoints,
} from '../types/game';
import { soundEngine } from '../utils/sound';

interface HotspotModalProps {
  spot: RoomSpot;
  spotState: SpotState;
  hasKey: boolean;
  solvedCount: number;
  totalSearchable: number;
  lang: UiLanguage;
  onClose: () => void;
  onSealCracked: (spotId: string) => void;
  onSolvedSpot: (spot: RoomSpot, question: NafsQuestion, attempts: number, usedHint: boolean) => void;
  onAttemptFail: () => void;
}

function getEmergenceCopy(kind: SpotFurnitureKind, title: string, lang: UiLanguage): string {
  if (lang === 'ar') {
    switch (kind) {
      case 'safe':
        return `انفتحت الخزنة! خرج هذا التحدي من داخل: ${title}`;
      case 'door':
        return `انفتح الباب ببطء! ظهر هذا اللغز من خلف: ${title}`;
      case 'chest':
        return `ارتفع غطاء الصندوق! وجدت هذا السؤال داخل: ${title}`;
      case 'bookshelf':
        return `تحرك الرف السري! خرجت هذه المخطوطة من: ${title}`;
      case 'lamp':
        return `ازداد وهج المصباح! كشف الضوء هذا السؤال داخل: ${title}`;
      case 'clock':
        return `انفتح وجه الساعة! خلف التروس وجدت هذا اللغز في: ${title}`;
      case 'mirror':
        return `تلألأت النقوش على زجاج المرآة! ظهر التحدي في: ${title}`;
      case 'globe':
        return `انقسمت الكرة الأرضية النحاسية! خرج هذا اللغز من: ${title}`;
      case 'alcove':
        return `انكشف الحجر السري في الكوّة! وجدت هذا السؤال داخل: ${title}`;
      case 'desk':
        return `انفتح الدرج الخفي في الطاولة! ظهر التحدي على: ${title}`;
      case 'exit':
        return `توهجت البوابة الرئيسية! تحدي الهروب النهائي من: ${title}`;
      default:
        return `تم فتح القفل! ظهر هذا التحدي من داخل: ${title}`;
    }
  }

  switch (kind) {
    case 'safe':
      return `Vault open! This challenge emerged from inside: ${title}`;
    case 'door':
      return `Door swung ajar! Revealed behind: ${title}`;
    case 'chest':
      return `Chest lid lifted! Discovered inside: ${title}`;
    case 'bookshelf':
      return `Secret shelf slid open! Drawn from: ${title}`;
    case 'lamp':
      return `Lantern flared bright! Revealed in the glow of: ${title}`;
    case 'clock':
      return `Clock face swung open! Hidden inside the gears of: ${title}`;
    case 'mirror':
      return `Rune message shimmered across the mirror glass: ${title}`;
    case 'globe':
      return `Brass globe split apart! Uncovered inside: ${title}`;
    case 'alcove':
      return `Recessed stone panel shifted! Discovered inside: ${title}`;
    case 'desk':
      return `Hidden drawer unlatched! Found resting upon: ${title}`;
    case 'exit':
      return `Main Gate awakened! Final escape challenge: ${title}`;
    default:
      return `Mechanism unlocked! Emerged from: ${title}`;
  }
}

export const HotspotModal: React.FC<HotspotModalProps> = ({
  spot,
  spotState,
  hasKey,
  solvedCount,
  totalSearchable,
  lang,
  onClose,
  onSealCracked,
  onSolvedSpot,
  onAttemptFail,
}) => {
  const copy = UI_COPY[lang];
  const question = spotState.question;
  const seal = spotState.sealChallenge;
  const allSearchableSolved = solvedCount >= totalSearchable;
  const isExitLocked = Boolean(spot.isExit && (!hasKey || !allSearchableSolved));

  // Layer 1 (outer mechanism seal) -> Layer 2 (NAFS question emerging from inside)
  const [phase, setPhase] = useState<'seal' | 'question'>(
    spotState.sealCracked || spotState.searched ? 'question' : 'seal'
  );
  const [sealChoice, setSealChoice] = useState<number | null>(null);
  const [sealWrong, setSealWrong] = useState(false);
  const [showSealHint, setShowSealHint] = useState(false);

  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [earnedPoints, setEarnedPoints] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'wrong' | 'solved'>(
    spotState.searched ? 'solved' : 'idle'
  );

  useEffect(() => {
    setPhase(spotState.sealCracked || spotState.searched ? 'question' : 'seal');
    setSealChoice(null);
    setSealWrong(false);
    setShowSealHint(false);
    setSelectedChoice(spotState.searched ? question.correctIndex : null);
    setShowHint(false);
    setAttempts(0);
    setEarnedPoints(null);
    setFeedback(spotState.searched ? 'solved' : 'idle');
  }, [spot.id, spotState.sealCracked, spotState.searched, question.id, question.correctIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.click();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCrackSeal = () => {
    if (sealChoice === null) return;
    if (sealChoice === seal.correctIndex) {
      soundEngine.playPadlockSnap();
      soundEngine.playSpotOpenSound(spot.kind);
      setSealWrong(false);
      onSealCracked(spot.id);
      setPhase('question');
    } else {
      soundEngine.wrongAnswer();
      setSealWrong(true);
      onAttemptFail();
    }
  };

  const handleCheckAnswer = () => {
    if (feedback === 'solved' || selectedChoice === null) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (selectedChoice === question.correctIndex) {
      setEarnedPoints(calculateQuestionPoints(nextAttempts));
      setFeedback('solved');
      if (spot.isExit) {
        soundEngine.doorOpen();
      } else {
        soundEngine.unlockSuccess();
      }
      onSolvedSpot(spot, question, nextAttempts, showHint);
    } else {
      setFeedback('wrong');
      soundEngine.wrongAnswer();
      onAttemptFail();
    }
  };

  const subjectTitle = copy.subjects[question.subject].title;
  const spotDisplayTitle = lang === 'ar' ? spot.titleAr : spot.title;
  const nextPotentialPoints = calculateQuestionPoints(attempts + 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#060912]/88"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spot-modal-title"
    >
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-amber-500/35 bg-[#111827] p-6 sm:p-7 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="min-w-0">
            <p className="text-xs font-medium text-amber-400 mb-1">
              {isExitLocked
                ? lang === 'ar'
                  ? 'بوابة الخروج الرئيسية مقفلة'
                  : 'Main Exit Gate Sealed'
                : phase === 'seal'
                  ? lang === 'ar'
                    ? `المرحلة ١ من القفل · ${seal.titleAr}`
                    : `Lock Mechanism Step 1 · ${seal.title}`
                  : `${subjectTitle} · ${lang === 'ar' ? question.skillAr : question.skill} · ${question.sourceRef}`}
            </p>
            <h2 id="spot-modal-title" className="font-display text-2xl font-bold text-slate-50">
              {spotDisplayTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              onClose();
            }}
            aria-label={copy.close}
            className="w-10 h-10 rounded-xl border border-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Exit Door Locked Before Solving All 7 Spots */}
        {isExitLocked ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-xl border border-rose-500/45 bg-[#190e15] p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-rose-950/70 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-rose-100">{copy.lockedExitTitle}</h3>
              <p className="text-sm text-slate-200 max-w-md mx-auto leading-relaxed">
                {copy.lockedExitDesc}
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-amber-300">
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  {lang === 'ar'
                    ? `تم حل ${solvedCount} من أصل ${totalSearchable} — متبقي ${totalSearchable - solvedCount}`
                    : `${solvedCount} / ${totalSearchable} solved — ${totalSearchable - solvedCount} remaining`}
                </span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copy.close}
              </button>
            </div>
          </div>
        ) : phase === 'seal' ? (
          /* Layer 1: Crack the Safe/Door/Clock Mechanical Seal before NAFS Question emerges */
          <div className="mt-5 space-y-5">
            <div className="rounded-xl border border-amber-500/35 bg-[#0D1422] p-4 flex items-center gap-3 text-xs sm:text-sm text-amber-200">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                {lang === 'ar'
                  ? `لفتح ${spotDisplayTitle} وإخراج السؤال من داخله، فكّ القفل الآلي أولاً:`
                  : `Crack the outer lock on ${spotDisplayTitle} to release the challenge inside:`}
              </span>
            </div>

            <p className="text-base sm:text-lg font-semibold text-slate-100 leading-relaxed">
              {lang === 'ar' ? seal.promptAr : seal.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {seal.options.map((opt, idx) => {
                const picked = sealChoice === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEngine.playDialTick();
                      setSealWrong(false);
                      setSealChoice(idx);
                    }}
                    className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                      picked
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                        : 'border-slate-700 bg-[#0D1422] hover:border-slate-500 text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                        picked ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {showSealHint && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs sm:text-sm text-amber-100 flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{lang === 'ar' ? seal.hintAr : seal.hint}</span>
              </div>
            )}

            {sealWrong && (
              <div className="rounded-xl border border-rose-500/45 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  {lang === 'ar'
                    ? 'تركيبة القفل غير صحيحة! جرّب خياراً آخر أو استخدم التلميح.'
                    : 'Wrong lock combination — try another dial or use the hint.'}
                </span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={showSealHint}
                onClick={() => {
                  soundEngine.clueFound();
                  setShowSealHint(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 hover:border-amber-400/60 text-amber-300 text-sm font-medium cursor-pointer disabled:opacity-45"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{copy.useHint}</span>
              </button>

              <button
                type="button"
                disabled={sealChoice === null}
                onClick={handleCrackSeal}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>{lang === 'ar' ? 'افتح القفل الآلي' : 'Crack Lock Mechanism'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Layer 2: NAFS Question Emerging From Inside the Opened Object */
          <div className="mt-5 space-y-5">
            {/* Emergence & Points Value Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <Unlock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{getEmergenceCopy(spot.kind, spotDisplayTitle, lang)}</span>
              </div>
              {feedback !== 'solved' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/40 text-amber-200 font-mono text-xs font-bold shrink-0">
                  <Award className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    +{nextPotentialPoints} {copy.ptsWord}
                  </span>
                </span>
              )}
            </div>

            {/* Context Passage (English Practice Tests) */}
            {question.contextPassage && (
              <div dir="ltr" className="rounded-xl border border-sky-500/30 bg-[#0D1422] p-4 space-y-2">
                {question.passageTitle && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{question.passageTitle}</span>
                  </div>
                )}
                <p className="text-sm text-slate-200 leading-relaxed">{question.contextPassage}</p>
              </div>
            )}

            {/* Question Prompt */}
            <p dir="ltr" className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed">
              {question.prompt}
            </p>

            {/* 4 Options */}
            <div dir="ltr" className="grid gap-2.5">
              {question.options.map((opt, idx) => {
                const isPicked = selectedChoice === idx;
                const isCorrectOpt = feedback === 'solved' && idx === question.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={feedback === 'solved'}
                    onClick={() => {
                      soundEngine.click();
                      setFeedback('idle');
                      setSelectedChoice(idx);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer disabled:cursor-default ${
                      isCorrectOpt
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-100'
                        : isPicked
                          ? 'border-amber-400 bg-amber-500/15 text-amber-50'
                          : 'border-slate-700/80 bg-[#0D1422] hover:border-slate-500 text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                        isCorrectOpt
                          ? 'bg-emerald-500 text-slate-950'
                          : isPicked
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm sm:text-base">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Lantern Hint */}
            {showHint && (
              <div
                dir="ltr"
                className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-100 flex items-start gap-2.5"
              >
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-xs text-amber-300 mb-0.5">Lantern Hint</span>
                  <span>{question.hint}</span>
                </div>
              </div>
            )}

            {/* Wrong Feedback */}
            {feedback === 'wrong' && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  {lang === 'ar'
                    ? `إجابة غير صحيحة — المحاولة القادمة ستمنحك ${nextPotentialPoints} نقاط.`
                    : `Not quite — next try awards +${nextPotentialPoints} pts. Use the Lantern Hint if needed!`}
                </span>
              </div>
            )}

            {/* Solved Reveal */}
            {feedback === 'solved' && (
              <div
                className={`rounded-xl border p-4 space-y-2.5 ${
                  spotState.hasKey || spot.isExit
                    ? 'border-amber-400/60 bg-amber-500/15'
                    : 'border-emerald-500/45 bg-emerald-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className={`flex items-center gap-2 font-semibold text-sm ${
                      spotState.hasKey || spot.isExit ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {spotState.hasKey ? (
                      <KeyRound className="w-5 h-5 shrink-0" />
                    ) : spot.isExit ? (
                      <Unlock className="w-5 h-5 shrink-0" />
                    ) : (
                      <Compass className="w-5 h-5 shrink-0" />
                    )}
                    <span>{lang === 'ar' ? spotState.clueMessageAr : spotState.clueMessage}</span>
                  </div>

                  {earnedPoints !== null && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-mono text-xs font-bold shrink-0">
                      <Award className="w-3.5 h-3.5" />
                      <span>
                        +{earnedPoints} {copy.ptsWord}
                      </span>
                    </span>
                  )}
                </div>

                <p dir="ltr" className="text-xs sm:text-sm text-slate-200 leading-relaxed pt-1 border-t border-white/10">
                  {question.explanation}
                </p>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              {feedback !== 'solved' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.clueFound();
                      setShowHint(true);
                    }}
                    disabled={showHint}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 hover:border-amber-400/60 text-amber-300 text-sm font-medium transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>{copy.useHint}</span>
                  </button>

                  <button
                    type="button"
                    disabled={selectedChoice === null}
                    onClick={handleCheckAnswer}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{copy.submitAnswer}</span>
                  </button>
                </>
              ) : (
                <div className="w-full flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>
                      {spot.isExit
                        ? lang === 'ar'
                          ? 'اعبر البوابة'
                          : 'Step Through Exit'
                        : copy.continueExploring}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
