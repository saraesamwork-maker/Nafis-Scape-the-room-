import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Clock,
  FlaskConical,
  KeyRound,
  Layers,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HERO_BUILDING_IMAGE, ROOM_THEMES } from '../data/rooms';
import { UI_COPY } from '../data/translations';
import {
  GradeLevel,
  MissionConfig,
  StageLevel,
  SubjectChoice,
  TimerDurationMinutes,
  UiLanguage,
} from '../types/game';
import { soundEngine } from '../utils/sound';

interface MainMenuProps {
  config: MissionConfig;
  lang: UiLanguage;
  muted: boolean;
  onChangeConfig: (next: MissionConfig) => void;
  onChangeLang: (next: UiLanguage) => void;
  onToggleMute: () => void;
  onStartGame: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  config,
  lang,
  muted,
  onChangeConfig,
  onChangeLang,
  onToggleMute,
  onStartGame,
}) => {
  const copy = UI_COPY[lang];
  const grades: GradeLevel[] = ['grade3', 'grade6', 'grade9'];
  const stages: StageLevel[] = [1, 2, 3];
  const subjects: { id: SubjectChoice; icon: React.ReactNode }[] = [
    { id: 'mixed', icon: <Layers className="w-4 h-4 shrink-0" /> },
    { id: 'math', icon: <Calculator className="w-4 h-4 shrink-0" /> },
    { id: 'science', icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
    { id: 'english', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
  ];

  const timerDurations: { value: Exclude<TimerDurationMinutes, 0>; label: string }[] = [
    { value: 15, label: copy.timerOptions.m15 },
    { value: 30, label: copy.timerOptions.m30 },
    { value: 45, label: copy.timerOptions.m45 },
    { value: 60, label: copy.timerOptions.m60 },
  ];

  const isTimerOn = config.timerMinutes > 0;
  const selectedRoom = ROOM_THEMES.find((r) => r.id === config.roomTheme) || ROOM_THEMES[0];

  return (
    <div className="min-h-screen bg-[#0B101B] text-slate-100">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-slate-800/80 bg-[#0B101B]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#setup"
            className="font-display text-xl font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            Escape the Room
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#setup" className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              {lang === 'ar' ? 'الإعدادات' : 'Setup'}
            </a>
            <a href="#rooms" className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              {lang === 'ar' ? 'تصاميم القاعات' : 'Room Halls'}
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.doorOpen();
                onStartGame();
              }}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copy.startGame}
            </button>
          </div>
        </div>
      </header>

      {/* Main Direct Game Setup */}
      <main id="setup" className="max-w-7xl mx-auto px-6 py-8 lg:py-10 space-y-8">
        <div className="grid lg:grid-cols-[1.12fr_0.88fr] gap-8 items-stretch">
          {/* Left: Title + Crisp Game Chooser */}
          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-amber-400">
                  NAFS Escape Adventure · {copy.slogan}
                </p>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center p-0.5 rounded-lg border border-slate-800 bg-[#111827]">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.click();
                        onChangeLang('en');
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        lang === 'en' ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.click();
                        onChangeLang('ar');
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        lang === 'ar' ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      العربية
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onToggleMute}
                    aria-label={muted ? copy.soundOff : copy.soundOn}
                    className="w-8 h-8 rounded-lg border border-slate-800 bg-[#111827] hover:border-slate-600 flex items-center justify-center text-slate-300 cursor-pointer"
                  >
                    {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-50 leading-tight text-balance">
                ESCAPE THE ROOM
              </h1>
              <p className="text-base sm:text-lg text-slate-200 font-medium">{copy.tagline}</p>
            </div>

            {/* Direct Selection Panel */}
            <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
              {/* 1. Grade Level */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">{copy.gradeLabel}</label>
                <div className="grid grid-cols-3 gap-2">
                  {grades.map((g) => {
                    const active = config.grade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          onChangeConfig({ ...config, grade: g });
                        }}
                        className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer truncate ${
                          active
                            ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                            : 'border-slate-800 bg-[#0D1422] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {copy.grades[g]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Subject Choice */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">{copy.subjectLabel}</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {subjects.map((item) => {
                    const active = config.subject === item.id;
                    const text = copy.subjects[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          onChangeConfig({ ...config, subject: item.id });
                        }}
                        className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-3 ${
                          active
                            ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                            : 'border-slate-800 bg-[#0D1422] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span className={active ? 'text-amber-300' : 'text-slate-400'}>{item.icon}</span>
                        <span className="min-w-0">
                          <span className="block text-xs sm:text-sm font-semibold truncate">{text.title}</span>
                          <span className="block text-[11px] text-slate-400 truncate">{text.subtitle}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Starting Stage */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">{copy.stageLabel}</label>
                <div className="grid grid-cols-3 gap-2">
                  {stages.map((st) => {
                    const active = config.startStage === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          onChangeConfig({ ...config, startStage: st });
                        }}
                        className={`px-2.5 py-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                            : 'border-slate-800 bg-[#0D1422] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span className="block text-xs font-semibold">{copy.stages[st].title}</span>
                        <span className="block text-[10px] text-slate-400 truncate">{copy.stages[st].desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Configurable Timer (Off or 15m / 30m / 45m / 60m) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>{copy.timerLabel}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      onChangeConfig({
                        ...config,
                        timerMinutes: isTimerOn ? 0 : 30,
                      });
                    }}
                    className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      isTimerOn
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-slate-700 bg-[#0D1422] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {isTimerOn ? copy.timerOptions.on : copy.timerOptions.off}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {timerDurations.map((opt) => {
                    const active = config.timerMinutes === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          soundEngine.click();
                          onChangeConfig({ ...config, timerMinutes: opt.value });
                        }}
                        className={`px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer truncate ${
                          active
                            ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                            : isTimerOn
                              ? 'border-slate-800 bg-[#0D1422] text-slate-300 hover:border-slate-600'
                              : 'border-slate-800/70 bg-[#0D1422]/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Start Game CTA */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? `النقاط: ١٠ من أول محاولة · ٥ من الثانية · ٣ من الثالثة · القاعة: ${selectedRoom.nameAr}`
                      : `Scoring: 10 pts 1st try · 5 pts 2nd · 3 pts 3rd · Hall: ${selectedRoom.name}`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.doorOpen();
                    onStartGame();
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{copy.startGame}</span>
                  <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Atmospheric Dark Hall Visual */}
          <div className="relative min-h-[300px] lg:min-h-full rounded-2xl overflow-hidden border border-slate-800 bg-[#0D1422]">
            <img
              src={HERO_BUILDING_IMAGE}
              alt="Mysterious locked academy building lit by lanterns"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/40 to-transparent" />
            <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="absolute bottom-0 inset-x-0 p-6 sm:p-7 space-y-2.5">
              <p className="text-xs font-mono text-amber-300">
                {lang === 'ar'
                  ? 'قاعات مظلمة · مصابيح وساعات وألغاز · تنافس بالنقاط والوقت'
                  : 'Dark Mystery Halls · Lamps, Clocks & Mirrors · Points & Timer Race'}
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-50">
                {lang === 'ar' ? 'ابحث في الظلام عن مصادر الضوء' : 'Explore Dark Halls & Light Cues'}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {lang === 'ar'
                  ? 'كل مرحلة لها أجواء وأدوات مختلفة: من القاعة المضاءة إلى الأجنحة المظلمة والقبو العميق. وجّه كشافك نحو المصابيح والساعات والمرايا لتكشف أسئلة نافس وتجمع أعلى نقاط.'
                  : 'Every stage builds a distinct chamber with new props and deeper darkness. Sweep your flashlight across lanterns, grandfather clocks, mirrors, and globes to uncover NAFS locks and score maximum points.'}
              </p>
            </div>
          </div>
        </div>

        {/* Room Hall Selector */}
        <section id="rooms" dir={lang === 'ar' ? 'rtl' : 'ltr'} className="pt-4 border-t border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-50">{copy.roomLabel}</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                {lang === 'ar'
                  ? 'اختر الطابع العام للمبنى — كل مرحلة داخل القاعة تقدم تصميماً وأدوات مختلفة ومستوى ظلام وغموض متصاعد.'
                  : 'Pick the hall theme — each stage inside transforms the architecture, props, sightlines, and darkness.'}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROOM_THEMES.map((room) => {
              const active = config.roomTheme === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    onChangeConfig({ ...config, roomTheme: room.id });
                  }}
                  className={`text-left rounded-2xl border overflow-hidden transition-all cursor-pointer flex flex-col ${
                    active
                      ? 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400/40'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-600'
                  }`}
                >
                  <div className="relative aspect-video bg-[#0D1422] w-full">
                    <img
                      src={room.imageUrl}
                      alt={room.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span
                      className={`absolute bottom-2 left-2.5 right-2.5 text-xs font-semibold ${
                        active ? 'text-amber-300' : 'text-slate-200'
                      }`}
                    >
                      {active
                        ? lang === 'ar'
                          ? '✓ القاعة المختارة'
                          : '✓ Selected Hall'
                        : lang === 'ar'
                          ? 'انقر للاختيار'
                          : 'Select Hall'}
                    </span>
                  </div>
                  <div className="p-4 flex-1">
                    <h3 className="text-sm font-bold text-slate-100">{lang === 'ar' ? room.nameAr : room.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {lang === 'ar' ? room.subtitleAr : room.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
