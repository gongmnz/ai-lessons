import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  BookOpen,
  FlaskConical,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  PlayCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { LessonData } from '../types/course';
import { PRACTICE_BY_LESSON } from '../data/practiceData';
import { InteractivePractice } from './InteractivePractice';

interface LessonViewProps {
  lessons: LessonData[];
  currentLesson: LessonData;
  completedIds: string[];
  quizScores: Record<string, number>;
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onSelectLesson: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onQuizComplete: (lessonId: string, score: number, total: number) => void;
}

const MODULE_ORDER: Array<{ id: LessonData['moduleId']; title: string }> = [
  { id: 'fundamentos', title: 'Módulo 1 · Fundamentos' },
  { id: 'patrones', title: 'Módulo 2 · Patrones Agénticos' },
  { id: 'arquitectura', title: 'Módulo 3 · Protocolos y Memoria' },
  { id: 'produccion', title: 'Módulo 4 · Escalabilidad y Seguridad' },
];

export const LessonView: React.FC<LessonViewProps> = ({
  lessons,
  currentLesson,
  completedIds,
  quizScores,
  sidebarOpen,
  onCloseSidebar,
  onSelectLesson,
  onToggleComplete,
  onQuizComplete,
}) => {
  const [activeTab, setActiveTab] = useState<'teoria' | 'practica'>('teoria');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveTab('teoria');
  }, [currentLesson.id]);

  const currentIdx = lessons.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = currentIdx > 0 ? lessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < lessons.length - 1 ? lessons[currentIdx + 1] : null;
  const isCompleted = completedIds.includes(currentLesson.id);
  const practice = PRACTICE_BY_LESSON[currentLesson.id];

  return (
    <div className="workspace-layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Temario del curso">
        {MODULE_ORDER.map((mod) => {
          const modLessons = lessons.filter((l) => l.moduleId === mod.id);
          return (
            <div key={mod.id} className="sidebar-module">
              <div className="sidebar-module-title">{mod.title}</div>
              {modLessons.map((lesson) => {
                const done = completedIds.includes(lesson.id);
                const active = lesson.id === currentLesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    id={`sidebar-lesson-${lesson.number}`}
                    className={`sidebar-item ${active ? 'active' : ''}`}
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      onCloseSidebar();
                    }}
                  >
                    <span className="sidebar-num">{lesson.number}</span>
                    <span>{lesson.title}</span>
                    {done && <CheckCircle2 size={15} className="sidebar-check" />}
                  </button>
                );
              })}
            </div>
          );
        })}
      </aside>

      <main className="lesson-main">
        <div className="lesson-inner">
          <header className="lesson-header">
            <div className="lesson-breadcrumbs">
              <span>{currentLesson.moduleTitle}</span>
              <span>·</span>
              <span>Lección {currentLesson.number}</span>
            </div>

            <h1 className="lesson-title">{currentLesson.title}</h1>

            <div className="lesson-toolbar">
              <div className="lesson-meta-pills">
                <span className="meta-pill">
                  <Clock size={14} /> {currentLesson.estimatedMinutes} min
                </span>
                <a
                  href={currentLesson.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="meta-pill"
                >
                  <ExternalLink size={14} /> Ver en GitHub
                </a>
              </div>

              <button
                type="button"
                id="toggle-complete-btn"
                className={`complete-toggle-btn ${isCompleted ? 'completed' : ''}`}
                onClick={() => onToggleComplete(currentLesson.id)}
              >
                {isCompleted ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                {isCompleted ? 'Lección completada' : 'Marcar como completada'}
              </button>
            </div>
          </header>

          {/* Segmented Tabs: Teoría vs Práctica */}
          <div className="mode-tabs" role="tablist" aria-label="Modo de estudio">
            <button
              type="button"
              role="tab"
              id="tab-teoria"
              aria-selected={activeTab === 'teoria'}
              className={`mode-tab-btn ${activeTab === 'teoria' ? 'active' : ''}`}
              onClick={() => setActiveTab('teoria')}
            >
              <BookOpen size={16} /> Teoría y Arquitectura
            </button>
            <button
              type="button"
              role="tab"
              id="tab-practica"
              aria-selected={activeTab === 'practica'}
              className={`mode-tab-btn ${activeTab === 'practica' ? 'active' : ''}`}
              onClick={() => setActiveTab('practica')}
            >
              <FlaskConical size={16} /> Práctica Interactiva y Quiz
            </button>
          </div>

          {activeTab === 'teoria' ? (
            <>
              {currentLesson.videoUrl && (
                <div className="video-banner">
                  <div className="video-banner-info">
                    <div className="video-icon-box">
                      <PlayCircle size={22} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                        Video oficial de la lección (Microsoft)
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        Complementa la lectura con la explicación en video de esta unidad.
                      </div>
                    </div>
                  </div>
                  <a
                    href={currentLesson.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    style={{ padding: '0.5rem 0.95rem', fontSize: '0.86rem' }}
                  >
                    Ver en YouTube <ExternalLink size={14} />
                  </a>
                </div>
              )}

              <article className="markdown-body">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ href, children, ...props }) => (
                      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                        {children}
                      </a>
                    ),
                  }}
                >
                  {currentLesson.markdown}
                </ReactMarkdown>
              </article>

              {practice && (
                <div
                  style={{
                    marginTop: '2.5rem',
                    padding: '1.35rem 1.5rem',
                    borderRadius: 'var(--radius-lg)',
                    background: 'var(--accent-primary-soft)',
                    border: '1px solid var(--accent-primary-border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '1.02rem', display: 'block' }}>
                      ¿Listo para pasar a la práctica?
                    </strong>
                    <span style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                      Pon a prueba lo aprendido en el laboratorio interactivo y el quiz de esta lección.
                    </span>
                  </div>
                  <button
                    type="button"
                    id="cta-go-practice"
                    className="btn-primary"
                    onClick={() => {
                      setActiveTab('practica');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <FlaskConical size={16} /> Ir a Práctica Interactiva
                  </button>
                </div>
              )}
            </>
          ) : (
            practice && (
              <InteractivePractice
                lessonId={currentLesson.id}
                practice={practice}
                codeSamples={currentLesson.codeSamples}
                savedScore={quizScores[currentLesson.id]}
                onQuizComplete={onQuizComplete}
              />
            )
          )}

          {/* Previous / Next Navigation */}
          <nav className="lesson-footer-nav" aria-label="Navegación entre lecciones">
            {prevLesson ? (
              <button
                type="button"
                id="nav-prev-lesson"
                className="nav-card-btn"
                onClick={() => onSelectLesson(prevLesson.id)}
              >
                <span
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--ink-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  <ChevronLeft size={14} /> Lección anterior
                </span>
                <strong style={{ fontSize: '0.95rem' }}>
                  {prevLesson.number}. {prevLesson.title}
                </strong>
              </button>
            ) : (
              <div />
            )}

            {nextLesson && (
              <button
                type="button"
                id="nav-next-lesson"
                className="nav-card-btn next"
                onClick={() => onSelectLesson(nextLesson.id)}
              >
                <span
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--ink-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '0.25rem',
                  }}
                >
                  Siguiente lección <ChevronRight size={14} />
                </span>
                <strong style={{ fontSize: '0.95rem' }}>
                  {nextLesson.number}. {nextLesson.title}
                </strong>
              </button>
            )}
          </nav>
        </div>
      </main>
    </div>
  );
};
