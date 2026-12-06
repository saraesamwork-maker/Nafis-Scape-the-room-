import { UiLanguage } from '../types/game';

export const UI_COPY: Record<
  UiLanguage,
  {
    brand: string;
    tagline: string;
    slogan: string;
    startGame: string;
    gradeLabel: string;
    subjectLabel: string;
    stageLabel: string;
    roomLabel: string;
    timerLabel: string;
    grades: { grade3: string; grade6: string; grade9: string };
    subjects: {
      mixed: { title: string; subtitle: string };
      math: { title: string; subtitle: string };
      science: { title: string; subtitle: string };
      english: { title: string; subtitle: string };
    };
    stages: {
      1: { title: string; desc: string };
      2: { title: string; desc: string };
      3: { title: string; desc: string };
    };
    timerOptions: {
      off: string;
      on: string;
      m15: string;
      m30: string;
      m45: string;
      m60: string;
    };
    controlsHint: string;
    openSpotBtn: string;
    keyMissing: string;
    keyFound: string;
    spotsChecked: string;
    scoreWord: string;
    ptsWord: string;
    stageWord: string;
    useHint: string;
    submitAnswer: string;
    lockedExitTitle: string;
    lockedExitDesc: string;
    close: string;
    continueExploring: string;
    stageClearTitle: string;
    stageClearDesc: string;
    enterNextStage: string;
    escapeSuccess: string;
    timeoutTitle: string;
    playAgain: string;
    changeMission: string;
    soundOn: string;
    soundOff: string;
    exitToMenu: string;
  }
> = {
  en: {
    brand: 'Escape the Room',
    tagline: 'Your Knowledge Is the Only Way Out!',
    slogan: 'Think. Solve. Unlock. Escape!',
    startGame: 'Start Game Now',
    gradeLabel: '1. Grade Level',
    subjectLabel: '2. Subject',
    stageLabel: '3. Starting Stage',
    roomLabel: '4. Choose Room Hall',
    timerLabel: 'Timer Settings',
    grades: {
      grade3: 'Grade 3',
      grade6: 'Grade 6 (Booklets)',
      grade9: 'Grade 9',
    },
    subjects: {
      mixed: { title: 'Mixed', subtitle: 'Math + Science + English' },
      math: { title: 'MATH', subtitle: 'NAFS Booklet Questions' },
      science: { title: 'SCIENCE', subtitle: 'NAFS Booklet Questions' },
      english: { title: 'ENGLISH', subtitle: 'NAFS Practice Tests' },
    },
    stages: {
      1: { title: 'Stage 1', desc: 'Dim hall · Visible clues' },
      2: { title: 'Stage 2', desc: 'Dark wing · Hidden lights' },
      3: { title: 'Stage 3', desc: 'Deep sanctum · Hardest' },
    },
    timerOptions: {
      off: 'Timer Off',
      on: 'Timer On',
      m15: '15 Min',
      m30: '30 Min',
      m45: '45 Min',
      m60: '1 Hour',
    },
    controlsHint: 'Arrow Keys / WASD or Drag to look & sweep flashlight · SPACE or Click to open',
    openSpotBtn: 'Inspect',
    keyMissing: 'Key Shards: Locked',
    keyFound: 'Golden Key Forged!',
    spotsChecked: 'Solved',
    scoreWord: 'Score',
    ptsWord: 'pts',
    stageWord: 'Stage',
    useHint: 'Lantern Hint',
    submitAnswer: 'Check & Unlock',
    lockedExitTitle: 'Main Exit Gate Sealed — Solve All 7 Questions First!',
    lockedExitDesc: 'You cannot open the Main Exit Gate yet! Explore the room freely in any order and solve all 7 spots first.',
    close: 'Close',
    continueExploring: 'Keep Exploring',
    stageClearTitle: 'Stage Cleared — Entering Darker Chamber!',
    stageClearDesc: 'You escaped! Ahead lies a darker, more mysterious chamber with brand-new objects, hidden light cues, and harder NAFS locks.',
    enterNextStage: 'Enter Next Stage',
    escapeSuccess: 'All Stages Cleared — You Escaped!',
    timeoutTitle: 'Time Ran Out — Room Remains Locked',
    playAgain: 'Play Again',
    changeMission: 'Change Options',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    exitToMenu: 'Menu',
  },
  ar: {
    brand: 'Escape the Room',
    tagline: 'معرفتك هي طريقك الوحيد للخروج!',
    slogan: 'فكّر، حلّ، افتح، اهرب!',
    startGame: 'ابدأ اللعبة الآن',
    gradeLabel: '١. الصف الدراسي',
    subjectLabel: '٢. المادة الدراسية',
    stageLabel: '٣. مرحلة البداية',
    roomLabel: '٤. اختر تصميم القاعة',
    timerLabel: 'إعدادات المؤقت (التايمر)',
    grades: {
      grade3: 'الصف الثالث',
      grade6: 'الصف السادس (ملفات نافس)',
      grade9: 'الصف الثالث متوسط',
    },
    subjects: {
      mixed: { title: 'مختلط (Mixed)', subtitle: 'رياضيات + علوم + إنجليزي' },
      math: { title: 'الرياضيات', subtitle: 'أسئلة كتاب نافس' },
      science: { title: 'العلوم', subtitle: 'أسئلة كتاب نافس' },
      english: { title: 'اللغة الإنجليزية', subtitle: 'اختبارات نافس التدريبية' },
    },
    stages: {
      1: { title: 'المرحلة ١', desc: 'أضواء واضحة وبداية أسهل' },
      2: { title: 'المرحلة ٢', desc: 'قاعة مظلمة وألغاز متخفية' },
      3: { title: 'المرحلة ٣', desc: 'قبو عميق وأصعب التحديات' },
    },
    timerOptions: {
      off: 'إيقاف المؤقت',
      on: 'تفعيل المؤقت',
      m15: 'ربع ساعة (١٥ د)',
      m30: 'نصف ساعة (٣٠ د)',
      m45: '٤٥ دقيقة',
      m60: 'ساعة كاملة (٦٠ د)',
    },
    controlsHint: 'الأسهم أو WASD للدوران وتوجيه الكشاف · افتح أي مكان تجده مضيئاً بأي ترتيب',
    openSpotBtn: 'افحص',
    keyMissing: 'المفتاح: غير مكتمل',
    keyFound: 'تم تجميع المفتاح الذهبي!',
    spotsChecked: 'تم حل',
    scoreWord: 'النقاط',
    ptsWord: 'نقطة',
    stageWord: 'المرحلة',
    useHint: 'تلميح المصباح',
    submitAnswer: 'تحقق وافتح',
    lockedExitTitle: 'البوابة الرئيسية مقفلة — لا يمكنك فتحها الآن!',
    lockedExitDesc: 'لا يمكنك فتح البوابة الرئيسية حتى تحل جميع الأسئلة السبعة داخل الغرفة. ابحث في الظلام عن مصادر الضوء وحل أي مكان بأي ترتيب!',
    close: 'إغلاق',
    continueExploring: 'تابع البحث',
    stageClearTitle: 'أحسنت! تنتقل الآن إلى قاعة أعمق وأصعب',
    stageClearDesc: 'فتحت البوابة! تدخل الآن قاعة مختلفة بأدوات وأماكن جديدة، وأضواء متخفية تحتاج تركيزاً وأسئلة نافس أصعب.',
    enterNextStage: 'ادخل المرحلة التالية',
    escapeSuccess: 'أنهيت جميع المراحل — هروب كامل!',
    timeoutTitle: 'انتهى الوقت — الغرفة ما زالت مغلقة',
    playAgain: 'العب مجدداً',
    changeMission: 'تغيير الإعدادات',
    soundOn: 'الصوت مفعل',
    soundOff: 'صامت',
    exitToMenu: 'القائمة',
  },
};
