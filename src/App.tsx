import { useState, useEffect, useCallback } from 'react';
import {
  Bot,
  BookOpen,
  Compass,
  Menu,
  Moon,
  Sun,
  X,
  GraduationCap,
} from 'lucide-react';
import rawLessons from './data/lessons.json';
import type { LessonData } from './types/course';
import { HomeView } from './components/HomeView';
import { LessonView } from './components/LessonView';
import { StudyGuideView } from './components/StudyGuideView';

const lessons = rawLessons as LessonData[];

type RouteState =
  | { view: 'home' }
  | { view: 'guide' }
  | { view: 'lesson'; lessonId: string };

function parseHash(): RouteState {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === '/guia') return { view: 'guide' };
  if (hash.startsWith('/leccion/')) {
    const id = hash.replace('/leccion/', '');
    if (lessons.some((l) => l.id === id)) {
      return { view: 'lesson', lessonId: id };
    }
  }
  return { view: 'home' };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(parseHash);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('ai-course-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ai-course-completed');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [quizScores, setQuizScores] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('ai-course-quiz-scores');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ai-course-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ai-course-completed', JSON.stringify(completedIds));
  }, [completedIds]);

  useEffect(() => {
    localStorage.setItem('ai-course-quiz-scores', JSON.stringify(quizScores));
  }, [quizScores]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHome = useCallback(() => {
    window.location.hash = '/';
    setSidebarOpen(false);
  }, []);

  const navigateGuide = useCallback(() => {
    window.location.hash = '/guia';
    setSidebarOpen(false);
  }, []);

  const navigateLesson = useCallback((id: string) => {
    window.location.hash = `/leccion/${id}`;
    setSidebarOpen(false);
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleQuizComplete = useCallback(
    (lessonId: string, score: number, total: number) => {
      setQuizScores((prev) => ({ ...prev, [lessonId]: score }));
      if (score === total) {
        setCompletedIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
      }
    },
    []
  );

  const progressPct = Math.round((completedIds.length / lessons.length) * 100);
  const currentLesson =
    route.view === 'lesson'
      ? lessons.find((l) => l.id === route.lessonId) || lessons[0]
      : lessons[0];

  return (
    <div>
      <header className="topbar">
        <div className="topbar-left">
          {route.view === 'lesson' && (
            <button
              type="button"
              id="mobile-sidebar-toggle"
              className="icon-btn mobile-menu-btn"
              aria-label="Abrir temario"
              onClick={() => setSidebarOpen((o) => !o)}
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}

          <button type="button" id="brand-home-btn" className="brand-btn" onClick={navigateHome}>
            <span className="brand-mark">
              <Bot size={18} />
            </span>
            <span>Agentes de IA</span>
          </button>

          <nav className="topbar-nav" aria-label="Navegación principal">
            <button
              type="button"
              id="nav-catalog-btn"
              className={`nav-link-btn ${route.view === 'home' ? 'active' : ''}`}
              onClick={navigateHome}
            >
              <Compass size={15} /> Catálogo
            </button>
            <button
              type="button"
              id="nav-lessons-btn"
              className={`nav-link-btn ${route.view === 'lesson' ? 'active' : ''}`}
              onClick={() => navigateLesson(currentLesson.id)}
            >
              <GraduationCap size={15} /> Lecciones
            </button>
            <button
              type="button"
              id="nav-guide-btn"
              className={`nav-link-btn ${route.view === 'guide' ? 'active' : ''}`}
              onClick={navigateGuide}
            >
              <BookOpen size={15} /> Guía de Estudio
            </button>
          </nav>
        </div>

        <div className="topbar-right">
          <div className="progress-pill" title="Progreso del curso">
            <span>
              {completedIds.length}/{lessons.length}
            </span>
            <div className="progress-bar-mini">
              <div className="progress-bar-mini-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <button
            type="button"
            id="theme-toggle-btn"
            className="icon-btn"
            aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      {route.view === 'home' && (
        <HomeView
          lessons={lessons}
          completedIds={completedIds}
          onOpenLesson={navigateLesson}
          onOpenStudyGuide={navigateGuide}
        />
      )}

      {route.view === 'guide' && <StudyGuideView onBackHome={navigateHome} />}

      {route.view === 'lesson' && (
        <LessonView
          lessons={lessons}
          currentLesson={currentLesson}
          completedIds={completedIds}
          quizScores={quizScores}
          sidebarOpen={sidebarOpen}
          onCloseSidebar={() => setSidebarOpen(false)}
          onSelectLesson={navigateLesson}
          onToggleComplete={toggleComplete}
          onQuizComplete={handleQuizComplete}
        />
      )}
    </div>
  );
}

export default App;
