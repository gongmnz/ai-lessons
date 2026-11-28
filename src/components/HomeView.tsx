import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FlaskConical,
  Search,
  Sparkles,
} from 'lucide-react';
import type { LessonData } from '../types/course';
import { PRACTICE_BY_LESSON } from '../data/practiceData';

interface HomeViewProps {
  lessons: LessonData[];
  completedIds: string[];
  onOpenLesson: (id: string) => void;
  onOpenStudyGuide: () => void;
}

const MODULE_FILTERS: Array<{ id: 'all' | LessonData['moduleId']; label: string }> = [
  { id: 'all', label: 'Todas (19)' },
  { id: 'fundamentos', label: '1. Fundamentos' },
  { id: 'patrones', label: '2. Patrones Agénticos' },
  { id: 'arquitectura', label: '3. Protocolos y Memoria' },
  { id: 'produccion', label: '4. Escala y Seguridad' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  lessons,
  completedIds,
  onOpenLesson,
  onOpenStudyGuide,
}) => {
  const [selectedModule, setSelectedModule] = useState<'all' | LessonData['moduleId']>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const nextRecommended = useMemo(() => {
    const firstPending = lessons.find((l) => !completedIds.includes(l.id));
    return firstPending || lessons[0];
  }, [lessons, completedIds]);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lessons.filter((l) => {
      const matchesModule = selectedModule === 'all' || l.moduleId === selectedModule;
      const summary = PRACTICE_BY_LESSON[l.id]?.summary || '';
      const matchesSearch =
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.number.includes(q) ||
        summary.toLowerCase().includes(q);
      return matchesModule && matchesSearch;
    });
  }, [lessons, selectedModule, searchQuery]);

  const progressPct = Math.round((completedIds.length / lessons.length) * 100);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div>
          <div className="hero-eyebrow">
            <Sparkles size={15} /> Currículo Oficial Microsoft · En Español
          </div>
          <h1 className="hero-title">Agentes de IA para Principiantes</h1>
          <p className="hero-subtitle">
            Domina la construcción de agentes de Inteligencia Artificial desde cero hasta producción.
            19 lecciones interactivas con teoría estructurada, simuladores paso a paso, código real
            en Python y autoevaluaciones prácticas.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              id="hero-start-btn"
              className="btn-primary"
              onClick={() => onOpenLesson(nextRecommended.id)}
            >
              {completedIds.length > 0
                ? `Continuar: Lección ${nextRecommended.number}`
                : 'Comenzar el Curso'}
              <ArrowRight size={17} />
            </button>
            <button
              type="button"
              id="hero-guide-btn"
              className="btn-secondary"
              onClick={onOpenStudyGuide}
            >
              <BookOpen size={17} /> Guía de Estudio
            </button>
          </div>
        </div>

        <div className="hero-visual-card">
          <img
            src="/images/es/repo-thumbnailv3.917487e234b90100.webp"
            alt="Agentes de IA para Principiantes"
            className="hero-thumb"
          />
          <div className="hero-stats-row">
            <div className="stat-item">
              <span className="stat-value">19</span>
              <span className="stat-label">Lecciones</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">19</span>
              <span className="stat-label">Labs + Quiz</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{progressPct}%</span>
              <span className="stat-label">Completado</span>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Controls */}
      <section aria-label="Catálogo de lecciones">
        <div className="catalog-controls">
          <div className="module-tabs" role="tablist" aria-label="Filtrar por módulo">
            {MODULE_FILTERS.map((mod) => (
              <button
                key={mod.id}
                type="button"
                id={`filter-mod-${mod.id}`}
                className={`module-tab ${selectedModule === mod.id ? 'active' : ''}`}
                onClick={() => setSelectedModule(mod.id)}
              >
                {mod.label}
              </button>
            ))}
          </div>

          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              id="catalog-search"
              className="search-input"
              placeholder="Buscar lección, tema o patrón..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {filteredLessons.length === 0 ? (
          <div
            style={{
              padding: '3rem',
              textAlign: 'center',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            No se encontraron lecciones para "{searchQuery}". Prueba con otro término.
          </div>
        ) : (
          <div className="lessons-grid">
            {filteredLessons.map((lesson) => {
              const done = completedIds.includes(lesson.id);
              const practice = PRACTICE_BY_LESSON[lesson.id];
              return (
                <button
                  key={lesson.id}
                  type="button"
                  id={`card-lesson-${lesson.number}`}
                  className="lesson-card"
                  onClick={() => onOpenLesson(lesson.id)}
                >
                  <div>
                    <div className="lesson-card-top">
                      <span className="lesson-num-badge">LECCIÓN {lesson.number}</span>
                      {done && (
                        <span className="lesson-done-badge">
                          <CheckCircle2 size={13} /> Completada
                        </span>
                      )}
                    </div>
                    <h3 className="lesson-card-title" style={{ marginTop: '0.75rem' }}>
                      {lesson.title}
                    </h3>
                    <p className="lesson-card-desc">{practice?.summary}</p>
                  </div>

                  <div className="lesson-card-footer">
                    <div className="lesson-card-meta">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                        <Clock size={13} /> {lesson.estimatedMinutes} min
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                        <FlaskConical size={13} /> Lab + Quiz
                      </span>
                    </div>
                    <span className="lesson-card-cta">
                      Abrir <ArrowRight size={14} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
