import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, Clock, Compass, KeyRound, RotateCcw, Sparkles } from 'lucide-react';
import { getRoomTheme } from '../data/rooms';
import { UI_COPY } from '../data/translations';
import { AnsweredRecord, MissionConfig, PuzzleSubject, StageLevel, UiLanguage } from '../types/game';
import { soundEngine } from '../utils/sound';

interface OutcomeViewProps {
  outcome: 'stage_clear' | 'victory' | 'timeout';
  config: MissionConfig;
  lang: UiLanguage;
  currentStage: StageLevel;
  elapsedSeconds: number;
  remainingSeconds: number | null;
  totalScore: number;
  records: AnsweredRecord[];
  onContinueNextStage: () => void;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const OutcomeView: React.FC<OutcomeViewProps> = ({
  outcome,
  config,
  lang,
  currentStage,
  elapsedSeconds,
  remainingSeconds,
  totalScore,
  records,
  onContinueNextStage,
  onPlayAgain,
  onBackToMenu,
}) => {
  const copy = UI_COPY[lang];
  const theme = getRoomTheme(config.roomTheme);
  const [countdown, setCountdown] = useState(4);

  // Automatic transition to the next harder stage
  useEffect(() => {
    if (outcome !== 'stage_clear') return;
    setCountdown(4);
    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          onContinueNextStage();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [outcome, currentStage, onContinueNextStage]);

  const firstTryCount = records.filter((r) => r.correctOnFirstTry).length;
  const secondTryCount = records.filter((r) => r.attempts === 2).length;
  const thirdPlusCount = records.filter((r) => r.attempts >= 3).length;
  const hintsUsed = records.filter((r) => r.usedHint).length;
  const accuracy = records.length > 0 ? Math.round((firstTryCount / records.length) * 100) : 0;

  const subjectSummary: {
    subject: PuzzleSubject;
    label: string;
    solved: number;
    firstTry: number;
    pts: number;
  }[] = (['math', 'science', 'english'] as PuzzleSubject[])
    .map((subj) => {
      const subRecords = records.filter((r) => r.subject === subj);
      return {
        subject: subj,
        label: copy.subjects[subj].title,
        solved: subRecords.length,
        firstTry: subRecords.filter((r) => r.correctOnFirstTry).length,
        pts: subRecords.reduce((sum, r) => sum + r.pointsEarned, 0),
      };
    })
    .filter((entry) => entry.solved > 0);

  if (outcome === 'stage_clear') {
    const nextStage = (currentStage + 1) as StageLevel;
    return (
      <div className="relative min-h-screen flex items-center justify-center px-6 py-12 bg-[#0B101B] overflow-hidden">
        <img
          src={theme.imageUrl}
          alt={theme.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/85 to-[#0B101B]/75" />

        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="relative z-10 w-full max-w-xl rounded-2xl border border-amber-400/50 bg-[#111827]/95 p-8 shadow-2xl space-y-6 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center mx-auto text-amber-300">
            <KeyRound className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-mono text-amber-300">
              {lang === 'ar' ? theme.nameAr : theme.name} · {copy.stageWord} {currentStage} → {copy.stageWord}{' '}
              {nextStage}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">{copy.stageClearTitle}</h1>
            <p className="text-sm text-slate-300 leading-relaxed">{copy.stageClearDesc}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3">
              <span className="block text-[11px] text-amber-300">{copy.scoreWord}</span>
              <span className="font-mono text-xl font-bold tabular-nums text-amber-200">
                {totalScore} {copy.ptsWord}
              </span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1422] px-4 py-3">
              <span className="block text-[11px] text-slate-400">
                {remainingSeconds !== null
                  ? lang === 'ar'
                    ? 'الوقت المتبقي'
                    : 'Remaining Time'
                  : lang === 'ar'
                    ? 'الوقت المستغرق'
                    : 'Elapsed Time'}
              </span>
              <span className="font-mono text-xl font-bold tabular-nums text-slate-100">
                {formatDuration(remainingSeconds !== null ? remainingSeconds : elapsedSeconds)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D1422] px-4 py-3 text-xs font-mono tabular-nums text-slate-300">
            {lang === 'ar'
              ? `الانتقال التلقائي إلى المرحلة ${nextStage} خلال ${countdown} ثوانٍ...`
              : `Entering Stage ${nextStage} automatically in ${countdown}s...`}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.doorOpen();
              onContinueNextStage();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{copy.enterNextStage}</span>
            <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    );
  }

  const isVictory = outcome === 'victory';

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 py-12 bg-[#0B101B] overflow-hidden">
      <img
        src={theme.imageUrl}
        alt={theme.name}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/85 to-[#0B101B]/75" />

      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="relative z-10 w-full max-w-3xl rounded-2xl border border-slate-700/70 bg-[#111827]/95 p-8 md:p-10 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <p className="text-xs font-medium text-amber-400 mb-1">
              {copy.grades[config.grade]} · {copy.subjects[config.subject].title} ·{' '}
              {lang === 'ar' ? theme.nameAr : theme.name}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-50 tracking-tight text-balance">
              {isVictory ? copy.escapeSuccess : copy.timeoutTitle}
            </h1>
          </div>

          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold ${
              isVictory
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            {isVictory ? <Award className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
            <span>
              {isVictory ? (lang === 'ar' ? 'مهمة مكتملة' : 'Escaped') : lang === 'ar' ? 'نفاد الوقت' : 'Timed Out'}
            </span>
          </div>
        </div>

        <p className="mt-5 text-slate-300 leading-relaxed">
          {isVictory
            ? lang === 'ar'
              ? 'عمل رائع! استكشفت القاعات المظلمة، وفككت الأقفال وحصلت على نقاطك. قارن مجموع النقاط والوقت مع الفريق المنافس!'
              : 'Great job! You navigated the dark halls, cracked the locks, and scored points. Compare your final score and time with the competing team!'
            : lang === 'ar'
              ? 'انتهى الوقت! راجع مجموع نقاطك ودقتك أدناه وقارنها مع الفريق الآخر أو جرب جولة جديدة.'
              : 'Time ran out! Review your final score and stats below to compare with competing players or launch another run.'}
        </p>

        {/* Competitive Scoreboard Banner */}
        <div className="mt-6 rounded-2xl border border-amber-400/50 bg-amber-500/10 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-amber-300 block">
                {lang === 'ar' ? 'مجموع النقاط النهائي (للمقارنة بين الفرق)' : 'Final Competitive Score'}
              </span>
              <span className="font-mono text-3xl font-extrabold tabular-nums text-amber-100">
                {totalScore} {copy.ptsWord}
              </span>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-200 space-y-1">
            <div>
              {lang === 'ar'
                ? `١٠ نقاط (أول محاولة): ${firstTryCount} · ٥ نقاط (ثانية): ${secondTryCount} · ٣+ (أخرى): ${thirdPlusCount}`
                : `1st try (+10): ${firstTryCount} · 2nd (+5): ${secondTryCount} · 3rd+ (+3/1): ${thirdPlusCount}`}
            </div>
            {config.timerMinutes > 0 && remainingSeconds !== null && (
              <div className="text-amber-300">
                {lang === 'ar'
                  ? `المؤقت: ${config.timerMinutes} دقيقة · الوقت المتبقي: ${formatDuration(remainingSeconds)}`
                  : `Timer: ${config.timerMinutes}m · Time Remaining: ${formatDuration(remainingSeconds)}`}
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-800 bg-[#0D1422] p-4">
            <span className="text-xs text-slate-400 block mb-1">
              {lang === 'ar' ? 'الوقت المستغرق' : 'Elapsed Time'}
            </span>
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-50">
              {formatDuration(elapsedSeconds)}
            </span>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0D1422] p-4">
            <span className="text-xs text-slate-400 block mb-1">
              {lang === 'ar' ? 'دقة أول محاولة' : 'First-Try Accuracy'}
            </span>
            <span className="font-mono text-2xl font-bold tabular-nums text-emerald-400">{accuracy}%</span>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0D1422] p-4">
            <span className="text-xs text-slate-400 block mb-1">
              {lang === 'ar' ? 'الأسئلة المحلولة' : 'Questions Solved'}
            </span>
            <span className="font-mono text-2xl font-bold tabular-nums text-amber-400">{records.length}</span>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0D1422] p-4">
            <span className="text-xs text-slate-400 block mb-1">{lang === 'ar' ? 'التلميحات' : 'Hints Used'}</span>
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-100">{hintsUsed}</span>
          </div>
        </div>

        {subjectSummary.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{lang === 'ar' ? 'ملخص الأداء والنقاط في المواد' : 'NAFS Subject & Points Breakdown'}</span>
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {subjectSummary.map((item) => {
                const pct = Math.round((item.firstTry / item.solved) * 100);
                return (
                  <div key={item.subject} className="rounded-xl border border-slate-800 bg-[#0D1422] p-3.5">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-slate-100">{item.label}</span>
                      <span className="font-mono tabular-nums text-amber-300">
                        {item.pts} {copy.ptsWord} ({item.firstTry}/{item.solved})
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              onBackToMenu();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4" />
            <span>{copy.changeMission}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.doorOpen();
              onPlayAgain();
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isVictory ? <KeyRound className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
            <span>{copy.playAgain}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
