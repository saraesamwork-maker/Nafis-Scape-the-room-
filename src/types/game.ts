export type GradeLevel = 'grade3' | 'grade6' | 'grade9';

export type SubjectChoice = 'mixed' | 'math' | 'science' | 'english';

export type PuzzleSubject = 'math' | 'science' | 'english';

export type StageLevel = 1 | 2 | 3;

export type RoomThemeId = 'archive' | 'lab' | 'library' | 'atrium';

export type UiLanguage = 'en' | 'ar';

export type GameScreen = 'menu' | 'playing' | 'stage_clear' | 'victory' | 'timeout';

export type TimerDurationMinutes = 0 | 15 | 30 | 45 | 60;

export interface NafsQuestion {
  id: string;
  subject: PuzzleSubject;
  grade: GradeLevel;
  stage: StageLevel;
  skill: string;
  skillAr: string;
  sourceRef: string;
  passageTitle?: string;
  contextPassage?: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export type SpotFurnitureKind =
  | 'door'
  | 'safe'
  | 'chest'
  | 'desk'
  | 'cabinet'
  | 'bookshelf'
  | 'console'
  | 'pedestal'
  | 'lamp'
  | 'clock'
  | 'mirror'
  | 'globe'
  | 'alcove'
  | 'exit';

export interface RoomSpot {
  id: string;
  title: string;
  titleAr: string;
  x: number; // percentage 0-100 top-down radar X
  y: number; // percentage 0-100 top-down radar Y
  worldX: number; // 3D world X in meters (-9..+9)
  worldZ: number; // 3D world Z in meters (-9..+9)
  rotY: number; // 3D facing rotation in radians
  collisionRadius: number; // physical collision radius in meters
  kind: SpotFurnitureKind;
  isExit?: boolean;
  preferredSubject: PuzzleSubject;
  glowTint?: number;
}

export interface RoomTheme {
  id: RoomThemeId;
  name: string;
  nameAr: string;
  subtitle: string;
  subtitleAr: string;
  imageUrl: string;
  accentHex: string;
  floorTint: string;
  spots: RoomSpot[];
}

export interface MissionConfig {
  grade: GradeLevel;
  subject: SubjectChoice;
  startStage: StageLevel;
  roomTheme: RoomThemeId;
  timerMinutes: TimerDurationMinutes;
}

export interface LockSealChallenge {
  title: string;
  titleAr: string;
  prompt: string;
  promptAr: string;
  options: string[];
  correctIndex: number;
  hint: string;
  hintAr: string;
}

export interface SpotState {
  spotId: string;
  searched: boolean;
  sealCracked: boolean;
  sealChallenge: LockSealChallenge;
  hasKey: boolean;
  clueMessage: string;
  clueMessageAr: string;
  nextTargetSpotId?: string;
  question: NafsQuestion;
}

export interface AnsweredRecord {
  questionId: string;
  subject: PuzzleSubject;
  skill: string;
  stage: StageLevel;
  correctOnFirstTry: boolean;
  attempts: number;
  usedHint: boolean;
  pointsEarned: number;
}

export function calculateQuestionPoints(attempts: number): number {
  if (attempts <= 1) return 10;
  if (attempts === 2) return 5;
  if (attempts === 3) return 3;
  return 1;
}
