import { MissionConfig, NafsQuestion, PuzzleSubject, RoomSpot, StageLevel } from '../types/game';
import { GRADE6_ENGLISH_QUESTIONS } from './nafsEnglishBank';
import { GRADE6_MATH_QUESTIONS } from './nafsMathBank';
import { GRADE6_SCIENCE_QUESTIONS } from './nafsScienceBank';

const GRADE3_QUESTIONS: NafsQuestion[] = [
  // Grade 3 Math (Stages 1-3)
  {
    id: 'g3-m-1',
    subject: 'math',
    grade: 'grade3',
    stage: 1,
    skill: 'Place Value to Thousands',
    skillAr: 'القيمة المنزلية حتى الآلاف',
    sourceRef: 'NAFS Grade 3 · Math Foundations',
    prompt: 'What is the value of the digit 6 in 4,629?',
    options: ['6', '60', '600', '6,000'],
    correctIndex: 2,
    hint: 'The 6 sits in the hundreds column.',
    explanation: 'In 4,629, the digit 6 is in the hundreds place, so its value is 600.',
  },
  {
    id: 'g3-m-2',
    subject: 'math',
    grade: 'grade3',
    stage: 1,
    skill: 'Equal Groups',
    skillAr: 'الضرب بالمجموعات المتساوية',
    sourceRef: 'NAFS Grade 3 · Multiplication',
    prompt: 'A drawer has 4 boxes with 7 keys in each box. How many keys are there in total?',
    options: ['11', '24', '28', '32'],
    correctIndex: 2,
    hint: 'Multiply 4 × 7.',
    explanation: '4 boxes × 7 keys = 28 keys.',
  },
  {
    id: 'g3-m-3',
    subject: 'math',
    grade: 'grade3',
    stage: 2,
    skill: 'Three-Digit Subtraction',
    skillAr: 'الطرح مع إعادة التجميع',
    sourceRef: 'NAFS Grade 3 · Operations',
    prompt: 'Subtract: 640 - 275 = ?',
    options: ['365', '375', '465', '435'],
    correctIndex: 0,
    hint: 'Regroup from the tens and hundreds places carefully.',
    explanation: '640 - 275 = 365.',
  },
  {
    id: 'g3-m-4',
    subject: 'math',
    grade: 'grade3',
    stage: 2,
    skill: 'Perimeter of a Rectangle',
    skillAr: 'محيط المستطيل',
    sourceRef: 'NAFS Grade 3 · Geometry',
    prompt: 'A rectangular rug is 5 meters long and 3 meters wide. What is its perimeter?',
    options: ['8 m', '15 m', '16 m', '18 m'],
    correctIndex: 2,
    hint: 'Add all four sides: 5 + 3 + 5 + 3.',
    explanation: 'Perimeter = 2 × (5 + 3) = 16 meters.',
  },
  {
    id: 'g3-m-5',
    subject: 'math',
    grade: 'grade3',
    stage: 3,
    skill: 'Two-Step Word Problems',
    skillAr: 'المسائل ذات الخطوتين',
    sourceRef: 'NAFS Grade 3 · Problem Solving',
    prompt: 'Lina had 50 stickers. She gave 14 to her friend and shared the rest equally among 4 albums. How many stickers went in each album?',
    options: ['8', '9', '12', '36'],
    correctIndex: 1,
    hint: 'First compute 50 - 14 = 36, then divide 36 by 4.',
    explanation: '(50 - 14) ÷ 4 = 36 ÷ 4 = 9 stickers per album.',
  },
  {
    id: 'g3-m-6',
    subject: 'math',
    grade: 'grade3',
    stage: 3,
    skill: 'Unit Fractions',
    skillAr: 'الكسور ومقارنتها',
    sourceRef: 'NAFS Grade 3 · Fractions',
    prompt: 'Which fraction is larger: 1/3 or 1/6?',
    options: ['1/3', '1/6', 'They are equal', 'Cannot compare'],
    correctIndex: 0,
    hint: 'Cutting a pizza into 3 equal slices gives bigger slices than cutting it into 6.',
    explanation: 'With the same numerator, a smaller denominator gives larger pieces, so 1/3 > 1/6.',
  },

  // Grade 3 Science
  {
    id: 'g3-s-1',
    subject: 'science',
    grade: 'grade3',
    stage: 1,
    skill: 'Plant Needs',
    skillAr: 'احتياجات النبات',
    sourceRef: 'NAFS Grade 3 · Life Science',
    prompt: 'Which part of a plant absorbs water and minerals from the soil?',
    options: ['Leaves', 'Roots', 'Flowers', 'Seeds'],
    correctIndex: 1,
    hint: 'This part grows underground.',
    explanation: 'Roots anchor the plant and absorb water and nutrients from soil.',
  },
  {
    id: 'g3-s-2',
    subject: 'science',
    grade: 'grade3',
    stage: 1,
    skill: 'States of Matter',
    skillAr: 'حالات المادة',
    sourceRef: 'NAFS Grade 3 · Physical Science',
    prompt: 'Which state of matter keeps its own shape and volume?',
    options: ['Solid', 'Liquid', 'Gas', 'Vapor'],
    correctIndex: 0,
    hint: 'Think of a wooden block or iron key.',
    explanation: 'A solid has a definite shape and a definite volume.',
  },
  {
    id: 'g3-s-3',
    subject: 'science',
    grade: 'grade3',
    stage: 2,
    skill: 'Magnetism',
    skillAr: 'المغناطيسية',
    sourceRef: 'NAFS Grade 3 · Forces',
    prompt: 'Which object will a magnet attract?',
    options: ['Plastic ruler', 'Wooden pencil', 'Iron nail', 'Glass marble'],
    correctIndex: 2,
    hint: 'Magnets attract metals like iron and steel.',
    explanation: 'Iron is a magnetic metal, so a magnet attracts an iron nail.',
  },
  {
    id: 'g3-s-4',
    subject: 'science',
    grade: 'grade3',
    stage: 2,
    skill: 'Weather Instruments',
    skillAr: 'أدوات قياس الطقس',
    sourceRef: 'NAFS Grade 3 · Earth Science',
    prompt: 'Which tool is used to measure air temperature?',
    options: ['Rain gauge', 'Thermometer', 'Wind vane', 'Balance scale'],
    correctIndex: 1,
    hint: '"Thermo-" relates to heat.',
    explanation: 'A thermometer measures temperature in degrees Celsius or Fahrenheit.',
  },
  {
    id: 'g3-s-5',
    subject: 'science',
    grade: 'grade3',
    stage: 3,
    skill: 'Light & Shadows',
    skillAr: 'الضوء والظلال',
    sourceRef: 'NAFS Grade 3 · Light Energy',
    prompt: 'How is a dark shadow formed behind a wooden door?',
    options: [
      'Light bends smoothly around the door',
      'The opaque door blocks light from passing through',
      'The door absorbs only blue light',
      'Light speeds up inside wood',
    ],
    correctIndex: 1,
    hint: 'Opaque materials stop light rays from passing through.',
    explanation: 'An opaque object blocks light rays, leaving a shadow behind it.',
  },
  {
    id: 'g3-s-6',
    subject: 'science',
    grade: 'grade3',
    stage: 3,
    skill: 'Soil & Rocks',
    skillAr: 'التربة والصخور',
    sourceRef: 'NAFS Grade 3 · Earth Resources',
    prompt: 'Which type of soil holds the most water tightly because its particles are tiny?',
    options: ['Sandy soil', 'Clay soil', 'Gravel', 'Pebbles'],
    correctIndex: 1,
    hint: 'Potter’s earth is smooth and sticky when wet.',
    explanation: 'Clay has tiny, tightly packed particles that trap water.',
  },

  // Grade 3 English
  {
    id: 'g3-e-1',
    subject: 'english',
    grade: 'grade3',
    stage: 1,
    skill: 'Subject-Verb Agreement',
    skillAr: 'تطابق الفاعل والفعل',
    sourceRef: 'NAFS Grade 3 · Grammar',
    prompt: 'Choose the correct verb: “The brass key ___ inside the wooden chest.”',
    options: ['are', 'is', 'were', 'have'],
    correctIndex: 1,
    hint: '"Key" is singular and present tense.',
    explanation: 'A singular subject ("the brass key") takes the singular verb "is".',
  },
  {
    id: 'g3-e-2',
    subject: 'english',
    grade: 'grade3',
    stage: 1,
    skill: 'Antonyms',
    skillAr: 'الأضداد اللغوية',
    sourceRef: 'NAFS Grade 3 · Vocabulary',
    prompt: 'Which word means the OPPOSITE of "locked"?',
    options: ['closed', 'unlocked', 'hidden', 'heavy'],
    correctIndex: 1,
    hint: 'The prefix "un-" means not.',
    explanation: '"Unlocked" is the opposite of "locked".',
  },
  {
    id: 'g3-e-3',
    subject: 'english',
    grade: 'grade3',
    stage: 2,
    skill: 'Prepositions of Place',
    skillAr: 'حروف الجر المكانية',
    sourceRef: 'NAFS Grade 3 · Grammar',
    prompt: '“Tariq placed the lantern ___ the table to read the map.”',
    options: ['on', 'between', 'into', 'during'],
    correctIndex: 0,
    hint: 'Where does a lantern sit on top of a table?',
    explanation: '"On" shows that the lantern rests on top of the table surface.',
  },
  {
    id: 'g3-e-4',
    subject: 'english',
    grade: 'grade3',
    stage: 2,
    skill: 'Context Clues',
    skillAr: 'فهم المفردات من السياق',
    sourceRef: 'NAFS Grade 3 · Reading',
    prompt: '“The hall was completely silent; not even a whisper could be heard.” What does "silent" mean?',
    options: ['noisy', 'quiet', 'bright', 'crowded'],
    correctIndex: 1,
    hint: 'Not even a whisper could be heard.',
    explanation: '"Silent" means completely quiet, with no sound.',
  },
  {
    id: 'g3-e-5',
    subject: 'english',
    grade: 'grade3',
    stage: 3,
    skill: 'Past Tense Verbs',
    skillAr: 'زمن الماضي البسيط',
    sourceRef: 'NAFS Grade 3 · Grammar',
    prompt: 'Choose the correct past tense sentence:',
    options: [
      'Yesterday, Sara finded the silver key.',
      'Yesterday, Sara finds the silver key.',
      'Yesterday, Sara found the silver key.',
      'Yesterday, Sara finding the silver key.',
    ],
    correctIndex: 2,
    hint: '"Find" is an irregular verb in the past tense.',
    explanation: 'The past tense of "find" is "found".',
  },
  {
    id: 'g3-e-6',
    subject: 'english',
    grade: 'grade3',
    stage: 3,
    skill: 'Main Idea',
    skillAr: 'الفكرة الرئيسية',
    sourceRef: 'NAFS Grade 3 · Comprehension',
    passageTitle: 'The School Observatory',
    contextPassage:
      'Every Thursday evening, students gather on the roof with telescopes to spot bright planets, craters on the Moon, and shining constellations.',
    prompt: 'What is this passage mainly about?',
    options: [
      'How to build a telescope from cardboard',
      'Students observing the night sky together',
      'Why the Moon changes color in summer',
      'Cooking dinner on the school roof',
    ],
    correctIndex: 1,
    hint: 'Focus on what the students do with the telescopes.',
    explanation: 'The paragraph describes students watching planets, the Moon, and stars through telescopes.',
  },
];

const GRADE9_QUESTIONS: NafsQuestion[] = [
  // Grade 9 Math
  {
    id: 'g9-m-1',
    subject: 'math',
    grade: 'grade9',
    stage: 1,
    skill: 'Linear Equations',
    skillAr: 'المعادلات الخطية',
    sourceRef: 'NAFS Grade 9 · Algebra',
    prompt: 'Solve for x: 4x - 9 = 2x + 15',
    options: ['x = 3', 'x = 6', 'x = 12', 'x = 24'],
    correctIndex: 2,
    hint: 'Subtract 2x from both sides and add 9 to both sides.',
    explanation: '2x = 24, so x = 12.',
  },
  {
    id: 'g9-m-2',
    subject: 'math',
    grade: 'grade9',
    stage: 1,
    skill: 'Slope of a Line',
    skillAr: 'ميل المستقيم',
    sourceRef: 'NAFS Grade 9 · Coordinate Geometry',
    prompt: 'Find the slope of the line passing through (2, 3) and (6, 15).',
    options: ['2', '3', '4', '1/3'],
    correctIndex: 1,
    hint: 'Use m = (y₂ - y₁) / (x₂ - x₁).',
    explanation: 'm = (15 - 3) / (6 - 2) = 12 / 4 = 3.',
  },
  {
    id: 'g9-m-3',
    subject: 'math',
    grade: 'grade9',
    stage: 2,
    skill: 'Pythagorean Theorem',
    skillAr: 'نظرية فيثاغورس',
    sourceRef: 'NAFS Grade 9 · Geometry',
    prompt: 'A right triangle has legs of 9 cm and 12 cm. What is the length of its hypotenuse?',
    options: ['14 cm', '15 cm', '18 cm', '21 cm'],
    correctIndex: 1,
    hint: 'Compute √(9² + 12²).',
    explanation: '9² + 12² = 81 + 144 = 225, and √225 = 15 cm.',
  },
  {
    id: 'g9-m-4',
    subject: 'math',
    grade: 'grade9',
    stage: 2,
    skill: 'Exponent Rules',
    skillAr: 'قوانين الأسس',
    sourceRef: 'NAFS Grade 9 · Algebraic Powers',
    prompt: 'Simplify: (3⁴ × 3⁵) ÷ 3²',
    options: ['3⁶', '3⁷', '3¹⁰', '3¹¹'],
    correctIndex: 1,
    hint: 'Add exponents when multiplying and subtract when dividing.',
    explanation: '3^(4 + 5 - 2) = 3⁷.',
  },
  {
    id: 'g9-m-5',
    subject: 'math',
    grade: 'grade9',
    stage: 3,
    skill: 'Systems of Equations',
    skillAr: 'نظام معادلتين خطيتين',
    sourceRef: 'NAFS Grade 9 · Linear Systems',
    prompt: 'If x + y = 14 and x - y = 4, what is the product x · y?',
    options: ['36', '40', '45', '48'],
    correctIndex: 2,
    hint: 'Add the two equations to find 2x = 18.',
    explanation: 'x = 9 and y = 5, so x · y = 9 × 5 = 45.',
  },
  {
    id: 'g9-m-6',
    subject: 'math',
    grade: 'grade9',
    stage: 3,
    skill: 'Factoring Quadratics',
    skillAr: 'تحليل العبارات التربيعية',
    sourceRef: 'NAFS Grade 9 · Polynomials',
    prompt: 'Which expression is equivalent to x² - 9x + 20?',
    options: ['(x - 4)(x - 5)', '(x + 4)(x + 5)', '(x - 2)(x - 10)', '(x - 4)(x + 5)'],
    correctIndex: 0,
    hint: 'Find two numbers that multiply to +20 and add to -9.',
    explanation: '(-4) × (-5) = 20 and (-4) + (-5) = -9, giving (x - 4)(x - 5).',
  },

  // Grade 9 Science
  {
    id: 'g9-s-1',
    subject: 'science',
    grade: 'grade9',
    stage: 1,
    skill: "Ohm's Law",
    skillAr: 'قانون أوم',
    sourceRef: 'NAFS Grade 9 · Electricity',
    prompt: 'A circuit has a voltage of 24 V and a resistance of 6 Ω. What is the electric current?',
    options: ['2 A', '4 A', '18 A', '144 A'],
    correctIndex: 1,
    hint: 'Use I = V / R.',
    explanation: 'I = 24 V ÷ 6 Ω = 4 A.',
  },
  {
    id: 'g9-s-2',
    subject: 'science',
    grade: 'grade9',
    stage: 1,
    skill: 'Atomic Structure',
    skillAr: 'بنية الذرة',
    sourceRef: 'NAFS Grade 9 · Chemistry',
    prompt: 'Which subatomic particle carries a negative electric charge?',
    options: ['Proton', 'Neutron', 'Electron', 'Nucleus'],
    correctIndex: 2,
    hint: 'Protons are positive and neutrons are neutral.',
    explanation: 'Electrons orbit the nucleus and carry a negative charge.',
  },
  {
    id: 'g9-s-3',
    subject: 'science',
    grade: 'grade9',
    stage: 2,
    skill: 'Cellular Respiration',
    skillAr: 'التنفس الخلوي',
    sourceRef: 'NAFS Grade 9 · Cell Biology',
    prompt: 'Which organelle releases usable energy (ATP) from glucose during cellular respiration?',
    options: ['Ribosome', 'Golgi apparatus', 'Mitochondrion', 'Cell wall'],
    correctIndex: 2,
    hint: 'Known as the powerhouse of the cell.',
    explanation: 'Mitochondria convert glucose and oxygen into cellular energy (ATP).',
  },
  {
    id: 'g9-s-4',
    subject: 'science',
    grade: 'grade9',
    stage: 2,
    skill: "Newton's Second Law",
    skillAr: 'قانون نيوتن الثاني',
    sourceRef: 'NAFS Grade 9 · Dynamics',
    prompt: 'What net force is needed to accelerate a 12 kg cart at 3 m/s²?',
    options: ['4 N', '15 N', '36 N', '48 N'],
    correctIndex: 2,
    hint: 'Use F = m × a.',
    explanation: 'F = 12 kg × 3 m/s² = 36 N.',
  },
  {
    id: 'g9-s-5',
    subject: 'science',
    grade: 'grade9',
    stage: 3,
    skill: 'Conservation of Mass',
    skillAr: 'حفظ الكتلة في التفاعلات',
    sourceRef: 'NAFS Grade 9 · Chemical Equations',
    prompt: 'When 16 g of methane reacts completely with 64 g of oxygen, how many grams of products form?',
    options: ['48 g', '64 g', '80 g', '100 g'],
    correctIndex: 2,
    hint: 'Total mass of reactants equals total mass of products.',
    explanation: '16 g + 64 g = 80 g of products.',
  },
  {
    id: 'g9-s-6',
    subject: 'science',
    grade: 'grade9',
    stage: 3,
    skill: 'Genetics & Punnett Squares',
    skillAr: 'الوراثة والصفات السائدة',
    sourceRef: 'NAFS Grade 9 · Genetics',
    prompt: 'Two heterozygous tall pea plants (Tt × Tt) are crossed. What percentage of offspring are expected to be short (tt)?',
    options: ['0%', '25%', '50%', '75%'],
    correctIndex: 1,
    hint: 'The four combinations are TT, Tt, Tt, and tt.',
    explanation: 'Only 1 out of 4 combinations (tt) is homozygous recessive, or 25%.',
  },

  // Grade 9 English
  {
    id: 'g9-e-1',
    subject: 'english',
    grade: 'grade9',
    stage: 1,
    skill: 'Context & Academic Vocab',
    skillAr: 'المفردات الأكاديمية',
    sourceRef: 'NAFS Grade 9 · Vocabulary',
    prompt: '“Because the clues were ambiguous, the detectives tested two different theories.” What does "ambiguous" mean?',
    options: ['unclear or open to more than one meaning', 'written in bright ink', 'completely false', 'solved right away'],
    correctIndex: 0,
    hint: 'If they needed two theories, the clues were not clear.',
    explanation: '"Ambiguous" means having more than one possible interpretation or being unclear.',
  },
  {
    id: 'g9-e-2',
    subject: 'english',
    grade: 'grade9',
    stage: 1,
    skill: 'Conditional Clauses',
    skillAr: 'الجمل الشرطية',
    sourceRef: 'NAFS Grade 9 · Grammar',
    prompt: 'Complete the sentence: “If the team ___ the code in time, the vault will open automatically.”',
    options: ['enters', 'entered', 'will enter', 'had entered'],
    correctIndex: 0,
    hint: 'First conditional uses Present Simple in the "if" clause.',
    explanation: 'First conditional follows "If + present simple, ... will + base verb".',
  },
  {
    id: 'g9-e-3',
    subject: 'english',
    grade: 'grade9',
    stage: 2,
    skill: 'Passive Voice',
    skillAr: 'المبني للمجهول',
    sourceRef: 'NAFS Grade 9 · Grammar',
    prompt: 'Choose the passive voice form: “The ancient engineers designed this hidden lock.”',
    options: [
      'This hidden lock is designing by the ancient engineers.',
      'This hidden lock was designed by the ancient engineers.',
      'This hidden lock designed the ancient engineers.',
      'This hidden lock has designing by ancient engineers.',
    ],
    correctIndex: 1,
    hint: 'Use past tense "was + past participle".',
    explanation: '"Was designed" properly places the completed past action in passive voice.',
  },
  {
    id: 'g9-e-4',
    subject: 'english',
    grade: 'grade9',
    stage: 2,
    skill: 'Cohesive Transitions',
    skillAr: 'أدوات الربط النصي',
    sourceRef: 'NAFS Grade 9 · Cohesion',
    prompt: '“The outer gate looked rusted; ___, its internal brass gears moved silently.”',
    options: ['therefore', 'moreover', 'nevertheless', 'for example'],
    correctIndex: 2,
    hint: 'The two ideas contrast with each other.',
    explanation: '"Nevertheless" signals contrast between the rusted exterior and smooth gears.',
  },
  {
    id: 'g9-e-5',
    subject: 'english',
    grade: 'grade9',
    stage: 3,
    skill: 'Inference & Tone',
    skillAr: 'الاستنتاج ونبرة الكاتب',
    sourceRef: 'NAFS Grade 9 · Critical Reading',
    passageTitle: 'Green Deserts',
    contextPassage:
      'Solar farms stretching across sunlit plains turn harsh glare into clean electricity, proving that barren landscapes can power bustling cities without burning a single drop of fuel.',
    prompt: 'What is the author’s attitude toward solar energy in deserts?',
    options: ['skeptical and worried', 'optimistic and appreciative', 'indifferent', 'sarcastic'],
    correctIndex: 1,
    hint: 'Look at positive phrases like "clean electricity" and "proving that barren landscapes can power bustling cities".',
    explanation: 'The author expresses an optimistic, appreciative tone about solar innovation.',
  },
  {
    id: 'g9-e-6',
    subject: 'english',
    grade: 'grade6',
    stage: 3,
    skill: 'Word Formation',
    skillAr: 'اشتقاق الكلمات',
    sourceRef: 'NAFS Grade 9 · Morphology',
    prompt: 'Choose the correct noun form: “Accurate ___ of the clues led the explorer to the golden key.”',
    options: ['interpret', 'interpreting', 'interpretation', 'interpretive'],
    correctIndex: 2,
    hint: 'After the adjective "Accurate", we need a noun naming the act.',
    explanation: '"Interpretation" is the noun meaning the act of explaining meaning.',
  },
];

// Normalize Grade 9 fallback tag for g9-e-6
GRADE9_QUESTIONS[GRADE9_QUESTIONS.length - 1].grade = 'grade9';

const ALL_BANK: NafsQuestion[] = [
  ...GRADE6_MATH_QUESTIONS,
  ...GRADE6_SCIENCE_QUESTIONS,
  ...GRADE6_ENGLISH_QUESTIONS,
  ...GRADE3_QUESTIONS,
  ...GRADE9_QUESTIONS,
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Assigns unique, non-repeating NAFS questions to every searchable spot and the Exit Door
 * for the active stage, respecting selected Grade, Subject (or Mixed), and Stage difficulty.
 */
export function pickStageQuestions(
  config: MissionConfig,
  spots: RoomSpot[],
  stage: StageLevel,
  usedQuestionIds: Set<string>
): Record<string, NafsQuestion> {
  const result: Record<string, NafsQuestion> = {};
  const stagePicked = new Set<string>(usedQuestionIds);

  const pickOne = (preferredSubject: PuzzleSubject): NafsQuestion => {
    const targetSubject: PuzzleSubject | null =
      config.subject === 'mixed' ? null : config.subject;

    // Build fallback tiers from strictest match (grade + subject + stage) down to any unseen
    const tiers: NafsQuestion[][] = [
      ALL_BANK.filter(
        (q) =>
          q.grade === config.grade &&
          q.subject === (targetSubject ?? preferredSubject) &&
          q.stage === stage &&
          !stagePicked.has(q.id)
      ),
      ALL_BANK.filter(
        (q) =>
          q.grade === config.grade &&
          (targetSubject ? q.subject === targetSubject : true) &&
          q.stage === stage &&
          !stagePicked.has(q.id)
      ),
      ALL_BANK.filter(
        (q) =>
          q.grade === config.grade &&
          q.subject === (targetSubject ?? preferredSubject) &&
          !stagePicked.has(q.id)
      ),
      ALL_BANK.filter(
        (q) =>
          q.grade === config.grade &&
          (targetSubject ? q.subject === targetSubject : true) &&
          !stagePicked.has(q.id)
      ),
      ALL_BANK.filter(
        (q) =>
          q.subject === (targetSubject ?? preferredSubject) &&
          q.stage === stage &&
          !stagePicked.has(q.id)
      ),
      ALL_BANK.filter(
        (q) =>
          (targetSubject ? q.subject === targetSubject : true) &&
          !stagePicked.has(q.id)
      ),
      ALL_BANK.filter((q) => !stagePicked.has(q.id)),
      ALL_BANK,
    ];

    const pool = tiers.find((t) => t.length > 0) || ALL_BANK;
    const chosen = shuffle(pool)[0];
    stagePicked.add(chosen.id);
    return chosen;
  };

  for (const spot of spots) {
    result[spot.id] = pickOne(spot.preferredSubject);
  }

  return result;
}
