import archiveImg from '../assets/images/room_math_archive_1796501463616.jpg';
import labImg from '../assets/images/room_science_lab_1796501463336.jpg';
import libraryImg from '../assets/images/room_english_library_1796501463197.jpg';
import atriumImg from '../assets/images/room_final_atrium_1796501464638.jpg';
import heroImg from '../assets/images/hero_mysterious_building_1796501461867.jpg';
import {
  LockSealChallenge,
  MissionConfig,
  RoomSpot,
  RoomTheme,
  RoomThemeId,
  SpotState,
  StageLevel,
} from '../types/game';
import { pickStageQuestions } from './nafsBank';

export const HERO_BUILDING_IMAGE = heroImg;

function makeSpot(
  id: string,
  title: string,
  titleAr: string,
  worldX: number,
  worldZ: number,
  rotY: number,
  kind: RoomSpot['kind'],
  preferredSubject: RoomSpot['preferredSubject'],
  isExit = false
): RoomSpot {
  const collisionRadius =
    kind === 'exit'
      ? 1.25
      : kind === 'desk'
        ? 1.15
        : kind === 'bookshelf' || kind === 'cabinet' || kind === 'clock' || kind === 'mirror'
          ? 0.92
          : kind === 'door' || kind === 'alcove'
            ? 0.85
            : 0.78;

  return {
    id,
    title,
    titleAr,
    x: Math.round(((worldX + 9) / 18) * 100),
    y: Math.round(((worldZ + 9) / 18) * 100),
    worldX,
    worldZ,
    rotY,
    collisionRadius,
    kind,
    isExit,
    preferredSubject,
  };
}

// Base Stage 1 Spots for each Room Theme
export const ROOM_THEMES: RoomTheme[] = [
  {
    id: 'archive',
    name: 'The Number Archive',
    nameAr: 'قاعة الأرشيف والرموز',
    subtitle: 'Brass vaults, standing lamps, oak doors & cipher chests',
    subtitleAr: 'خزائن نحاسية ومصابيح قديمة وأبواب خشبية وصناديق شيفرة',
    imageUrl: archiveImg,
    accentHex: '#F59E0B',
    floorTint: 'rgba(245, 158, 11, 0.14)',
    spots: [
      makeSpot('arc-door-w', 'West Vault Door', 'باب الخزانة الغربي', -8.45, -0.4, Math.PI / 2, 'door', 'math'),
      makeSpot('arc-lamp-nw', 'Amber Standing Lamp', 'المصباح النحاسي القديم', -6.2, -5.8, Math.PI * 0.25, 'lamp', 'science'),
      makeSpot('arc-chest-sw', 'Iron Cipher Chest', 'صندوق الشيفرة الحديدي', -6.5, 3.9, Math.PI * 0.68, 'chest', 'math'),
      makeSpot('arc-desk-c', 'Archivist Desk', 'مكتب أمين الأرشيف', 0, -0.3, 0, 'desk', 'english'),
      makeSpot('arc-cab-ne', 'Ledger Cabinet', 'خزانة السجلات', 6.1, -6.1, -Math.PI * 0.25, 'cabinet', 'math'),
      makeSpot('arc-door-e', 'East Side Door', 'الباب الجانبي الشرقي', 8.45, -0.4, -Math.PI / 2, 'door', 'science'),
      makeSpot('arc-ped-se', 'Brass Wall Safe', 'الخزنة النحاسية', 6.6, 3.8, -Math.PI * 0.68, 'safe', 'english'),
      makeSpot('arc-exit', 'Main Exit Gate', 'بوابة الخروج الرئيسية', 0, -8.55, 0, 'exit', 'math', true),
    ],
  },
  {
    id: 'lab',
    name: 'The Mystery Laboratory',
    nameAr: 'المختبر الغامض',
    subtitle: 'Specimen doors, plasma lamps, consoles & alloy safes',
    subtitleAr: 'أبواب العينات ومصابيح المختبر وطاولات التجارب والخزائن',
    imageUrl: labImg,
    accentHex: '#10B981',
    floorTint: 'rgba(16, 185, 129, 0.14)',
    spots: [
      makeSpot('lab-door-w', 'Bio-Chamber Door', 'باب حجرة الأحياء', -8.45, -0.4, Math.PI / 2, 'door', 'science'),
      makeSpot('lab-lamp-nw', 'Emerald Signal Lamp', 'مصباح الإشارة الأخضر', -6.1, -5.8, Math.PI * 0.25, 'lamp', 'science'),
      makeSpot('lab-console-sw', 'Circuit Workbench', 'طاولة الدوائر الكهربائية', -6.6, 3.8, Math.PI * 0.68, 'console', 'math'),
      makeSpot('lab-desk-c', 'Microscope Station', 'منضدة المجهر', 0, -0.3, 0, 'desk', 'science'),
      makeSpot('lab-safe-ne', 'Alloy Sample Safe', 'خزنة العينات المعدنية', 6.1, -6.1, -Math.PI * 0.25, 'safe', 'english'),
      makeSpot('lab-door-e', 'Optics Wing Door', 'باب جناح البصريات', 8.45, -0.4, -Math.PI / 2, 'door', 'science'),
      makeSpot('lab-chest-se', 'Magnetism Case', 'صندوق المغناطيسية', 6.6, 3.8, -Math.PI * 0.68, 'chest', 'math'),
      makeSpot('lab-exit', 'Airlock Exit Door', 'بوابة الخروج المعملية', 0, -8.55, 0, 'exit', 'science', true),
    ],
  },
  {
    id: 'library',
    name: 'The Silent Library',
    nameAr: 'المكتبة الصامتة',
    subtitle: 'Tall bookshelves, reading lamps, secret doors & tables',
    subtitleAr: 'رفوف الكتب ومصابيح القراءة وأبواب المخطوطات والطاولات',
    imageUrl: libraryImg,
    accentHex: '#38BDF8',
    floorTint: 'rgba(56, 189, 248, 0.14)',
    spots: [
      makeSpot('lib-door-w', 'Manuscript Door', 'باب المخطوطات', -8.45, -0.4, Math.PI / 2, 'door', 'english'),
      makeSpot('lib-shelf-nw', 'Atlas Bookshelf', 'رف الأطالس', -6.1, -6.1, Math.PI * 0.25, 'bookshelf', 'english'),
      makeSpot('lib-lamp-sw', 'Scholar Reading Lamp', 'مصباح القراءة المضيء', -6.5, 3.9, Math.PI * 0.68, 'lamp', 'science'),
      makeSpot('lib-desk-c', 'Scholar Reading Table', 'طاولة القراءة', 0, -0.3, 0, 'desk', 'english'),
      makeSpot('lib-shelf-ne', 'Lexicon Bookshelf', 'رف المعاجم', 6.1, -6.1, -Math.PI * 0.25, 'bookshelf', 'english'),
      makeSpot('lib-door-e', 'Observatory Door', 'باب المرصد', 8.45, -0.4, -Math.PI / 2, 'door', 'math'),
      makeSpot('lib-chest-se', 'Scroll Cipher Chest', 'صندوق اللفائف', 6.6, 3.8, -Math.PI * 0.68, 'chest', 'english'),
      makeSpot('lib-exit', 'Grand Reading Portal', 'بوابة المكتبة الرئيسية', 0, -8.55, 0, 'exit', 'english', true),
    ],
  },
  {
    id: 'atrium',
    name: 'The Grand Atrium',
    nameAr: 'البهو الملكي الغامض',
    subtitle: 'Carved doors, marble lamps, pedestals & relic chests',
    subtitleAr: 'أبواب القاعة ومصابيح الرخام والمنصات وصناديق الآثار',
    imageUrl: atriumImg,
    accentHex: '#FBBF24',
    floorTint: 'rgba(251, 191, 36, 0.14)',
    spots: [
      makeSpot('atr-door-w', 'Emerald Hall Door', 'باب القاعة الزمردي', -8.45, -0.4, Math.PI / 2, 'door', 'science'),
      makeSpot('atr-safe-nw', 'Marble Wall Safe', 'خزنة الرخام الجدارية', -6.1, -6.1, Math.PI * 0.25, 'safe', 'math'),
      makeSpot('atr-lamp-sw', 'Torch Pedestal Lamp', 'مصباح البهو المضيء', -6.5, 3.9, Math.PI * 0.68, 'lamp', 'science'),
      makeSpot('atr-desk-c', 'Atrium Center Table', 'طاولة البهو الوسطى', 0, -0.3, 0, 'desk', 'math'),
      makeSpot('atr-cab-ne', 'Chronicle Cabinet', 'خزانة السجلات الملكية', 6.1, -6.1, -Math.PI * 0.25, 'cabinet', 'english'),
      makeSpot('atr-door-e', 'Sapphire Hall Door', 'باب القاعة الياقوتي', 8.45, -0.4, -Math.PI / 2, 'door', 'english'),
      makeSpot('atr-chest-se', 'Guardian Relic Chest', 'صندوق الحارس الأثري', 6.6, 3.8, -Math.PI * 0.68, 'chest', 'math'),
      makeSpot('atr-exit', 'Final Freedom Gate', 'بوابة الحرية النهائية', 0, -8.55, 0, 'exit', 'math', true),
    ],
  },
];

export function getRoomTheme(id: RoomThemeId): RoomTheme {
  return ROOM_THEMES.find((r) => r.id === id) || ROOM_THEMES[0];
}

/**
 * Returns stage-distinct 3D objects & room hiding locations so Stage 1, Stage 2, and Stage 3
 * feel like completely different rooms inside the same chosen wing!
 */
export function getSpotsForStage(theme: RoomTheme, stage: StageLevel): RoomSpot[] {
  if (stage === 1) {
    return theme.spots;
  }

  const exitSpot = theme.spots.find((s) => s.isExit)!;

  if (stage === 2) {
    // Stage 2: Shadowed Wing — Grandfather Clock, Mirror, Globe, Oil Lamp, Hidden Table, etc.
    const prefix = theme.id;
    return [
      makeSpot(`${prefix}-s2-clock`, 'Grandfather Pendulum Clock', 'الساعة الخشبية العتيقة', -8.3, -4.6, Math.PI / 2, 'clock', 'math'),
      makeSpot(`${prefix}-s2-mirror`, 'Whispering Wall Mirror', 'المرآة الجدارية الغامضة', -8.35, 3.2, Math.PI / 2, 'mirror', 'english'),
      makeSpot(`${prefix}-s2-lamp`, 'Flickering Lantern Stand', 'مصباح الممر الخافت', -2.8, -4.2, Math.PI * 0.15, 'lamp', 'science'),
      makeSpot(`${prefix}-s2-globe`, 'Celestial Brass Globe', 'الكرة الفلكية النحاسية', 2.9, 0.8, -Math.PI * 0.25, 'globe', 'science'),
      makeSpot(`${prefix}-s2-desk`, 'Shadowed Study Table', 'طاولة المخطوطات المظلمة', -3.1, 2.2, Math.PI * 0.2, 'desk', 'math'),
      makeSpot(`${prefix}-s2-safe`, 'Hidden Corner Safe', 'الخزنة المتخفية بالزاوية', 7.3, -5.8, -Math.PI * 0.3, 'safe', 'english'),
      makeSpot(`${prefix}-s2-door`, 'Sealed Corridor Door', 'باب الجناح المغلق', 8.45, 2.6, -Math.PI / 2, 'door', 'science'),
      makeSpot(`${prefix}-s2-exit`, exitSpot.title, exitSpot.titleAr, 0, -8.55, 0, 'exit', exitSpot.preferredSubject, true),
    ];
  }

  // Stage 3: Deep Sanctum — Hidden wall alcoves, pillars, glowing relics & dark chambers
  const prefix = theme.id;
  return [
    makeSpot(`${prefix}-s3-alcove-w`, 'West Candle Alcove', 'التجويف الحجري الغربي', -8.35, -3.8, Math.PI / 2, 'alcove', 'science'),
    makeSpot(`${prefix}-s3-chest`, 'Sunken Shadow Chest', 'صندوق الظلال العميق', -7.2, 6.2, Math.PI * 0.75, 'chest', 'math'),
    makeSpot(`${prefix}-s3-lamp`, 'Sanctum Torch Lamp', 'مصباح القبو المضيء', -3.6, -6.0, Math.PI * 0.18, 'lamp', 'english'),
    makeSpot(`${prefix}-s3-globe`, 'Astral Astrolabe', 'الأسطرلاب السماوي', 0, -2.5, 0, 'globe', 'math'),
    makeSpot(`${prefix}-s3-clock`, 'Midnight Hour Clock', 'ساعة منتصف الليل', 8.35, -3.6, -Math.PI / 2, 'clock', 'science'),
    makeSpot(`${prefix}-s3-mirror`, 'Arcane Reflection Mirror', 'مرآة الأسرار المضيئة', 8.35, 3.8, -Math.PI / 2, 'mirror', 'english'),
    makeSpot(`${prefix}-s3-console`, 'Ancient Cipher Altar', 'منصة الشيفرة الأثرية', 4.6, 5.8, -Math.PI * 0.8, 'console', 'math'),
    makeSpot(`${prefix}-s3-exit`, exitSpot.title, exitSpot.titleAr, 0, -8.55, 0, 'exit', exitSpot.preferredSubject, true),
  ];
}

export function describe3DDirection(from: RoomSpot, to: RoomSpot): { en: string; ar: string } {
  const dx = to.worldX - from.worldX;
  const dz = to.worldZ - from.worldZ;
  const nsEn = dz < -2 ? 'north' : dz > 2 ? 'south' : '';
  const ewEn = dx < -2 ? 'west' : dx > 2 ? 'east' : '';
  const nsAr = dz < -2 ? 'الشمال' : dz > 2 ? 'الجنوب' : '';
  const ewAr = dx < -2 ? 'الغرب' : dx > 2 ? 'الشرق' : '';

  const enDir = [nsEn, ewEn].filter(Boolean).join('-') || 'center';
  const arDir =
    nsAr && ewAr
      ? `${nsAr} وال${ewAr}`
      : nsAr || ewAr || 'وسط الغرفة';

  return { en: enDir, ar: arDir };
}

function shuffleOrder<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const STAGE1_SEALS: LockSealChallenge[] = [
  {
    title: 'Simple Lantern Latch',
    titleAr: 'قفل المصباح البسيط',
    prompt: 'Complete the easy sequence to unlatch: 5 — 10 — 15 — [ ? ]',
    promptAr: 'أكمل النمط البسيط لفتح القفل: 5 — 10 — 15 — [ ؟ ]',
    options: ['18', '20', '25', '30'],
    correctIndex: 1,
    hint: 'Count up by 5s.',
    hintAr: 'أضف 5 في كل خطوة.',
  },
  {
    title: 'Wooden Door Bolt',
    titleAr: 'مزلاج الباب الخشبي',
    prompt: 'Match the door lock shape: Triangle (3), Square (4), Pentagon (5), [ ? ]',
    promptAr: 'أكمل شكل القفل: مثلث (3)، مربع (4)، خماسي (5)، [ ؟ ]',
    options: ['Hexagon (6) · سداسي', 'Circle (0) · دائرة', 'Octagon (8) · ثماني', 'Line (2) · خط'],
    correctIndex: 0,
    hint: '3, 4, 5, then 6 sides.',
    hintAr: 'الأضلاع تزيد بمقدار 1: 3، 4، 5، ثم 6.',
  },
  {
    title: 'Desk Drawer Key',
    titleAr: 'مفتاح درج المكتب',
    prompt: 'Which number balances the lock? 12 + [ ? ] = 20',
    promptAr: 'ما العدد الذي يفتح الدرج؟ 12 + [ ؟ ] = 20',
    options: ['6', '7', '8', '9'],
    correctIndex: 2,
    hint: '20 minus 12.',
    hintAr: 'اطرح 12 من 20.',
  },
  {
    title: 'Compass Latch',
    titleAr: 'قفل البوصلة',
    prompt: 'What is the opposite direction of North?',
    promptAr: 'ما الاتجاه المقابل للشمال على البوصلة؟',
    options: ['East · الشرق', 'West · الغرب', 'South · الجنوب', 'Center · الوسط'],
    correctIndex: 2,
    hint: 'Top vs bottom on a map.',
    hintAr: 'الجهة المقابلة للشمال تماماً.',
  },
  {
    title: 'Brass Chest Clasp',
    titleAr: 'مشبك الصندوق النحاسي',
    prompt: 'Even numbers open the clasp: 2 — 4 — 6 — [ ? ]',
    promptAr: 'الأعداد الزوجية تفتح الصندوق: 2 — 4 — 6 — [ ؟ ]',
    options: ['7', '8', '9', '10'],
    correctIndex: 1,
    hint: 'Next even number after 6.',
    hintAr: 'العدد الزوجي الذي يلي 6 مباشرة.',
  },
  {
    title: 'Shelf Lever Seal',
    titleAr: 'قفل الرف',
    prompt: 'Unlock the shelf: 6 × 4 = [ ? ]',
    promptAr: 'افتح الرف السري: 6 × 4 = [ ؟ ]',
    options: ['20', '24', '28', '32'],
    correctIndex: 1,
    hint: '6 groups of 4.',
    hintAr: 'جدول ضرب العدد 6.',
  },
  {
    title: 'Safe Pin Check',
    titleAr: 'رمز الخزنة الأولي',
    prompt: 'Half of 50 unlocks the outer pin:',
    promptAr: 'نصف العدد 50 يفتح القفل الخارجي:',
    options: ['20', '25', '30', '15'],
    correctIndex: 1,
    hint: 'Divide 50 by 2.',
    hintAr: 'اقسم 50 على 2.',
  },
];

const STAGE2_SEALS: LockSealChallenge[] = [
  {
    title: 'Shadow Clock Gear',
    titleAr: 'ترس الساعة الغامض',
    prompt: 'Doubling gears open the clock case: 3 — 6 — 12 — 24 — [ ? ]',
    promptAr: 'الأرقام المتضاعفة تفتح الساعة: 3 — 6 — 12 — 24 — [ ؟ ]',
    options: ['36', '42', '48', '54'],
    correctIndex: 2,
    hint: 'Double 24.',
    hintAr: 'اضرب 24 × 2.',
  },
  {
    title: 'Mirror Cipher Seal',
    titleAr: 'ختم المرآة المشفّر',
    prompt: 'Letter code (A=1, B=2, C=3, D=4): What digits unlock "D - B - A"?',
    promptAr: 'شيفرة الحروف (A=1, B=2, C=3, D=4): ما الرمز الصحيح لـ "D - B - A"؟',
    options: ['4 - 2 - 1', '4 - 3 - 1', '2 - 4 - 1', '1 - 2 - 4'],
    correctIndex: 0,
    hint: 'D is 4, B is 2, A is 1.',
    hintAr: 'D=4 ثم B=2 ثم A=1.',
  },
  {
    title: 'Celestial Globe Ring',
    titleAr: 'حلقة الكرة الفلكية',
    prompt: 'Rotate 90° clockwise from East twice. Which direction do you face?',
    promptAr: 'إذا درت مع عقارب الساعة 90° مرتين بدءاً من الشرق، فأين تتجه؟',
    options: ['North · شمال', 'South · جنوب', 'West · غرب', 'East · شرق'],
    correctIndex: 2,
    hint: 'Two 90° turns make 180° (opposite direction).',
    hintAr: 'دوران 180° يعكس الاتجاه تماماً.',
  },
  {
    title: 'Hidden Drawer Relay',
    titleAr: 'قفل الدرج المتخفي',
    prompt: 'Solve the missing factor: 9 × [ ? ] - 5 = 58',
    promptAr: 'أكمل المعادلة لفتح القفل: 9 × [ ؟ ] - 5 = 58',
    options: ['6', '7', '8', '9'],
    correctIndex: 1,
    hint: 'Add 5 to 58 first to get 63.',
    hintAr: 'أولاً 58 + 5 = 63، ثم ما العدد الذي ضربه في 9 يساوي 63؟',
  },
  {
    title: 'Lantern Wick Valve',
    titleAr: 'صمام المصباح الخافت',
    prompt: 'Countdown code: 100 — 85 — 70 — [ ? ]',
    promptAr: 'العد التنازلي لصمام المصباح: 100 — 85 — 70 — [ ؟ ]',
    options: ['60', '55', '50', '45'],
    correctIndex: 1,
    hint: 'Subtract 15 each step.',
    hintAr: 'اطرح 15 في كل خطوة.',
  },
  {
    title: 'Corridor Bolt Lock',
    titleAr: 'مزلاج الممر المظلم',
    prompt: 'If 2 hours and 35 minutes pass after 1:40 PM, what time opens the lock?',
    promptAr: 'إذا مرت ساعتان و35 دقيقة بعد الساعة 1:40، فمتى يُفتح القفل؟',
    options: ['3:55', '4:05', '4:15', '4:25'],
    correctIndex: 2,
    hint: '1:40 + 2h = 3:40; add 35 minutes -> 4:15.',
    hintAr: '1:40 + ساعتان = 3:40، أضف 35 دقيقة لتصبح 4:15.',
  },
  {
    title: 'Vault Tumbler Pin',
    titleAr: 'ترس الخزنة المتخفي',
    prompt: 'Find the odd-square lock key: 1, 9, 25, [ ? ]',
    promptAr: 'أكمل سلسلة مربعات الأعداد الفردية: 1، 9، 25، [ ؟ ]',
    options: ['36', '45', '49', '64'],
    correctIndex: 2,
    hint: '1², 3², 5², next is 7².',
    hintAr: 'مربع 1 ثم مربع 3 ثم مربع 5 ثم مربع 7.',
  },
];

const STAGE3_SEALS: LockSealChallenge[] = [
  {
    title: 'Sanctum Alcove Seal',
    titleAr: 'ختم التجويف العميق',
    prompt: 'Crack the Fibonacci lock: 2 — 3 — 5 — 8 — 13 — [ ? ]',
    promptAr: 'فك شيفرة القفل المتسلسل: 2 — 3 — 5 — 8 — 13 — [ ؟ ]',
    options: ['18', '20', '21', '24'],
    correctIndex: 2,
    hint: 'Add the last two numbers: 8 + 13.',
    hintAr: 'اجمع آخر عددين: 8 + 13.',
  },
  {
    title: 'Astrolabe Prime Dial',
    titleAr: 'قرص الأسطرلاب الأولي',
    prompt: 'Which prime number completes the dial? 11 — 13 — 17 — 19 — [ ? ]',
    promptAr: 'ما العدد الأولي التالي في القرص؟ 11 — 13 — 17 — 19 — [ ؟ ]',
    options: ['21', '23', '25', '27'],
    correctIndex: 1,
    hint: '21 = 3×7 is not prime; check 23.',
    hintAr: 'العدد 21 يقبل القسمة على 3؛ اختر العدد الأولي التالي.',
  },
  {
    title: 'Midnight Pendulum Cipher',
    titleAr: 'شيفرة منتصف الليل',
    prompt: 'If (3 ▲ 4) = 19 and (5 ▲ 2) = 17, what is (4 ▲ 5)? [Hint: a×b + (a+b)]',
    promptAr: 'إذا كان (3 ▲ 4) = 19 و (5 ▲ 2) = 17، فما قيمة (4 ▲ 5)؟ [تلميح: اضرب العددين ثم أضف مجموعهما]',
    options: ['24', '27', '29', '31'],
    correctIndex: 2,
    hint: '4 × 5 + (4 + 5) = 20 + 9.',
    hintAr: '4 × 5 = 20، ثم أضف 4 + 5 = 9.',
  },
  {
    title: 'Obsidian Chest Ratio',
    titleAr: 'نسبة الصندوق الأسود',
    prompt: 'A lock needs 3 parts silver to 5 parts gold. With 24g silver, how many grams of gold?',
    promptAr: 'يحتاج القفل نسبة 3 فضة إلى 5 ذهب. إذا كان لدينا 24 جم فضة، فكم جرام ذهب نحتاج؟',
    options: ['32 g', '36 g', '40 g', '45 g'],
    correctIndex: 2,
    hint: '24 ÷ 3 = 8, so multiply 5 by 8.',
    hintAr: '24 ÷ 3 = 8، إذاً اضرب 5 × 8.',
  },
  {
    title: 'Arcane Mirror Balance',
    titleAr: 'ميزان المرآة السري',
    prompt: 'Solve for x to unseal the mirror: 3x + 7 = 2x + 19',
    promptAr: 'أوجد قيمة x لفتح قفل المرآة: 3x + 7 = 2x + 19',
    options: ['10', '12', '14', '26'],
    correctIndex: 1,
    hint: 'Subtract 2x and 7 from both sides.',
    hintAr: 'اطرح 2x واطرح 7 من الطرفين.',
  },
  {
    title: 'Torch Relay Matrix',
    titleAr: 'مصفوفة المصباح السري',
    prompt: 'Complete the increasing difference code: 2 — 5 — 10 — 17 — 26 — [ ? ]',
    promptAr: 'أكمل الرمز بزيادة الفرق الفردي: 2 — 5 — 10 — 17 — 26 — [ ؟ ]',
    options: ['35', '37', '39', '41'],
    correctIndex: 1,
    hint: 'Differences are +3, +5, +7, +9, so next is +11.',
    hintAr: 'الزيادات هي +3، +5، +7، +9، والزيادة التالية +11.',
  },
  {
    title: 'Ancient Altar Angle',
    titleAr: 'زاوية المنصة الأثرية',
    prompt: 'What is the third angle in a triangle with angles 48° and 67°?',
    promptAr: 'ما قياس الزاوية الثالثة في مثلث زواياه 48° و 67°؟',
    options: ['55°', '65°', '75°', '85°'],
    correctIndex: 1,
    hint: 'Triangle angles sum to 180°.',
    hintAr: 'مجموع زوايا المثلث 180°.',
  },
];

const EXIT_SEAL_CHALLENGE: LockSealChallenge = {
  title: 'Master Golden Key Ignition',
  titleAr: 'ختم المفتاح الذهبي الرئيسي',
  prompt: 'You forged the Golden Key from all 7 challenges! Confirm the master sequence (2, 6, 12, 20, [ ? ]) to swing open the Main Gate:',
  promptAr: 'لقد جمّعت المفتاح الذهبي من التحديات السبعة! أكّد تسلسل الختم النهائي (2، 6، 12، 20، [ ؟ ]) لفتح البوابة:',
  options: ['28', '30', '32', '36'],
  correctIndex: 1,
  hint: 'Differences increase by +2 each step: +4, +6, +8, +10.',
  hintAr: 'الفرق يزيد بمقدار 2 في كل مرة: +4، +6، +8، ثم +10.',
};

/**
 * Generates stage-distinct interactive state for all 7 searchable spots + 1 Exit Gate.
 * Every stage uses its own 3D objects, positions, lighting mood, and difficulty tier!
 */
export function buildStageSpotStates(
  theme: RoomTheme,
  config: MissionConfig,
  stage: StageLevel,
  usedQuestionIds: Set<string>,
  previousTrailFirstIds: string[]
): {
  spots: RoomSpot[];
  spotStates: Record<string, SpotState>;
  trailOrder: string[];
  assignedQuestionsIds: string[];
} {
  const stageSpots = getSpotsForStage(theme, stage);
  const searchableSpots = stageSpots.filter((s) => !s.isExit);
  const shuffled = shuffleOrder(searchableSpots);

  const sealPool = stage === 1 ? STAGE1_SEALS : stage === 2 ? STAGE2_SEALS : STAGE3_SEALS;
  const shuffledSeals = shuffleOrder(sealPool);

  const freshStartIdx = shuffled.findIndex((s) => !previousTrailFirstIds.includes(s.id));
  if (freshStartIdx > 0) {
    const [first] = shuffled.splice(freshStartIdx, 1);
    shuffled.unshift(first);
  }
  const trailOrder = shuffled.map((s) => s.id);

  const questionMap = pickStageQuestions(config, stageSpots, stage, usedQuestionIds);
  const spotStates: Record<string, SpotState> = {};

  let sealIdx = 0;
  for (const spot of stageSpots) {
    const sealChallenge = spot.isExit
      ? EXIT_SEAL_CHALLENGE
      : shuffledSeals[sealIdx++ % shuffledSeals.length];

    spotStates[spot.id] = {
      spotId: spot.id,
      searched: false,
      sealCracked: false,
      sealChallenge,
      hasKey: false,
      clueMessage: spot.isExit
        ? 'Main Exit Gate Sealed! Solve all 7 challenges in the room to forge the Golden Key.'
        : 'Locked mechanism — crack the outer seal to release the NAFS challenge inside!',
      clueMessageAr: spot.isExit
        ? 'البوابة الرئيسية مقفلة! حل جميع الأسئلة السبعة داخل الغرفة أولاً لتجميع المفتاح الذهبي.'
        : 'قفل آلي غامض — فك القفل الخارجي أولاً ليخرج لك سؤال نافس من الداخل!',
      question: questionMap[spot.id],
    };
  }

  return {
    spots: stageSpots,
    spotStates,
    trailOrder,
    assignedQuestionsIds: Object.values(questionMap).map((q) => q.id),
  };
}
