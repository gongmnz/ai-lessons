export interface CodeSample {
  filename: string;
  language: string;
  code: string;
}

export interface LessonData {
  id: string;
  number: string;
  title: string;
  moduleId: 'fundamentos' | 'patrones' | 'arquitectura' | 'produccion';
  moduleTitle: string;
  estimatedMinutes: number;
  videoUrl: string | null;
  thumbnail: string;
  markdown: string;
  codeSamples: CodeSample[];
  githubUrl: string;
}

export interface SimStep {
  role: string;
  title: string;
  description: string;
  payload?: string;
}

export interface TraceLab {
  type: 'trace';
  title: string;
  description: string;
  scenarioA: {
    label: string;
    steps: SimStep[];
  };
  scenarioB?: {
    label: string;
    steps: SimStep[];
  };
}

export interface BuilderOption {
  id: string;
  label: string;
  detail: string;
  snippet: string;
  defaultSelected?: boolean;
}

export interface BuilderLab {
  type: 'builder';
  title: string;
  description: string;
  outputHeader: string;
  options: BuilderOption[];
  evaluationHint: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonPractice {
  summary: string;
  lab: TraceLab | BuilderLab;
  quiz: QuizQuestion[];
}
