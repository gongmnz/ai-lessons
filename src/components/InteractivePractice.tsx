import React, { useState, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  FastForward,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Terminal,
  Wrench,
  HelpCircle,
} from 'lucide-react';
import type { CodeSample, LessonPractice } from '../types/course';

interface InteractivePracticeProps {
  lessonId: string;
  practice: LessonPractice;
  codeSamples: CodeSample[];
  savedScore?: number;
  onQuizComplete: (lessonId: string, score: number, total: number) => void;
}

export const InteractivePractice: React.FC<InteractivePracticeProps> = ({
  lessonId,
  practice,
  codeSamples,
  savedScore,
  onQuizComplete,
}) => {
  // Trace simulator state
  const [scenario, setScenario] = useState<'A' | 'B'>('A');
  const [visibleSteps, setVisibleSteps] = useState<number>(1);

  // Builder state
  const [selectedOptions, setSelectedOptions] = useState<Record<string, boolean>>({});

  // Code samples state
  const [activeCodeIdx, setActiveCodeIdx] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [simOutputVisible, setSimOutputVisible] = useState(false);

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Reset local interactive state when switching lessons
  useEffect(() => {
    setScenario('A');
    setVisibleSteps(1);
    setActiveCodeIdx(0);
    setSimOutputVisible(false);
    setAnswers({});

    if (practice.lab.type === 'builder') {
      const defaults: Record<string, boolean> = {};
      practice.lab.options.forEach((opt) => {
        defaults[opt.id] = Boolean(opt.defaultSelected);
      });
      setSelectedOptions(defaults);
    }
  }, [lessonId, practice]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleSelectAnswer = (qId: string, optIdx: number) => {
    if (answers[qId] !== undefined) return;
    const updated = { ...answers, [qId]: optIdx };
    setAnswers(updated);

    if (Object.keys(updated).length === practice.quiz.length) {
      const correctCount = practice.quiz.reduce(
        (acc, q) => (updated[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      );
      onQuizComplete(lessonId, correctCount, practice.quiz.length);
    }
  };

  const activeLab = practice.lab;
  const activeScenario =
    activeLab.type === 'trace'
      ? scenario === 'B' && activeLab.scenarioB
        ? activeLab.scenarioB
        : activeLab.scenarioA
      : null;

  const builderOutput =
    activeLab.type === 'builder'
      ? activeLab.outputHeader +
        activeLab.options
          .filter((o) => selectedOptions[o.id])
          .map((o) => o.snippet)
          .join('\n\n')
      : '';

  const quizAnsweredCount = Object.keys(answers).length;
  const quizCorrectCount = practice.quiz.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="practice-stack">
      {/* 1. Interactive Lab */}
      <section className="lab-card" aria-label="Laboratorio interactivo">
        <div className="lab-card-header">
          <div>
            <span className="lab-tag">
              <Wrench size={13} /> Laboratorio Interactivo
            </span>
            <h2 style={{ fontSize: '1.25rem', margin: '0.25rem 0 0.2rem' }}>{activeLab.title}</h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              {activeLab.description}
            </p>
          </div>
        </div>

        <div className="lab-card-body">
          {activeLab.type === 'trace' && activeScenario && (
            <>
              <div className="sim-controls">
                {activeLab.scenarioB && (
                  <div className="mode-tabs" style={{ marginBottom: 0 }}>
                    <button
                      type="button"
                      id="sim-scenario-a"
                      className={`mode-tab-btn ${scenario === 'A' ? 'active' : ''}`}
                      onClick={() => {
                        setScenario('A');
                        setVisibleSteps(1);
                      }}
                    >
                      {activeLab.scenarioA.label}
                    </button>
                    <button
                      type="button"
                      id="sim-scenario-b"
                      className={`mode-tab-btn ${scenario === 'B' ? 'active' : ''}`}
                      onClick={() => {
                        setScenario('B');
                        setVisibleSteps(1);
                      }}
                    >
                      {activeLab.scenarioB.label}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  id="sim-next-step"
                  className="btn-primary"
                  disabled={visibleSteps >= activeScenario.steps.length}
                  onClick={() =>
                    setVisibleSteps((v) => Math.min(v + 1, activeScenario.steps.length))
                  }
                  style={{
                    opacity: visibleSteps >= activeScenario.steps.length ? 0.5 : 1,
                    padding: '0.5rem 0.95rem',
                    fontSize: '0.86rem',
                  }}
                >
                  <Play size={15} /> Siguiente paso ({visibleSteps}/{activeScenario.steps.length})
                </button>

                <button
                  type="button"
                  id="sim-run-all"
                  className="btn-secondary"
                  onClick={() => setVisibleSteps(activeScenario.steps.length)}
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.86rem' }}
                >
                  <FastForward size={15} /> Ejecutar todo
                </button>

                <button
                  type="button"
                  id="sim-reset"
                  className="icon-btn"
                  title="Reiniciar simulación"
                  onClick={() => setVisibleSteps(1)}
                >
                  <RotateCcw size={15} />
                </button>
              </div>

              <div className="sim-steps-list">
                {activeScenario.steps.map((step, idx) => {
                  const isVisible = idx < visibleSteps;
                  const isCurrent = idx === visibleSteps - 1;
                  return (
                    <div
                      key={idx}
                      className={`sim-step ${isCurrent ? 'active' : ''} ${
                        !isVisible ? 'pending' : ''
                      }`}
                    >
                      <div className="sim-step-head">
                        <strong style={{ fontSize: '0.96rem' }}>
                          {idx + 1}. {step.title}
                        </strong>
                        <span className="sim-role-badge">{step.role}</span>
                      </div>
                      {isVisible ? (
                        <>
                          <p
                            style={{
                              margin: '0.25rem 0 0',
                              fontSize: '0.9rem',
                              color: 'var(--ink-secondary)',
                            }}
                          >
                            {step.description}
                          </p>
                          {step.payload && <pre className="sim-payload">{step.payload}</pre>}
                        </>
                      ) : (
                        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                          Pulsa "Siguiente paso" para ejecutar esta fase...
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeLab.type === 'builder' && (
            <div className="builder-grid">
              <div className="builder-options">
                {activeLab.options.map((opt) => {
                  const checked = Boolean(selectedOptions[opt.id]);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      id={`builder-opt-${opt.id}`}
                      className={`builder-toggle ${checked ? 'selected' : ''}`}
                      onClick={() =>
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [opt.id]: !prev[opt.id],
                        }))
                      }
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        readOnly
                        style={{ marginTop: '3px', accentColor: 'var(--accent-primary)' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.93rem' }}>{opt.label}</div>
                        <div style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                          {opt.detail}
                        </div>
                      </div>
                    </button>
                  );
                })}
                <div
                  style={{
                    marginTop: '0.4rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-primary-soft)',
                    color: 'var(--ink-secondary)',
                    fontSize: '0.84rem',
                  }}
                >
                  <strong>Consejo práctico:</strong> {activeLab.evaluationHint}
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.5rem',
                  }}
                >
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                    Resultado generado en vivo
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                    onClick={() => handleCopy(builderOutput)}
                  >
                    {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                    {copiedCode ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <pre className="builder-output-box">{builderOutput}</pre>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Real Code Samples from Microsoft Repo */}
      {codeSamples.length > 0 && (
        <section className="lab-card" aria-label="Código real del repositorio">
          <div className="lab-card-header">
            <div>
              <span
                className="lab-tag"
                style={{
                  color: 'var(--accent-primary)',
                  background: 'var(--accent-primary-soft)',
                  borderColor: 'var(--accent-primary-border)',
                }}
              >
                <Terminal size={13} /> Código Fuente (Microsoft Agent Framework)
              </span>
              <h2 style={{ fontSize: '1.2rem', margin: '0.25rem 0 0' }}>
                Ejemplos Prácticos en Python
              </h2>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                id="code-copy-btn"
                className="btn-secondary"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.83rem' }}
                onClick={() => handleCopy(codeSamples[activeCodeIdx]?.code || '')}
              >
                {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                {copiedCode ? 'Copiado' : 'Copiar código'}
              </button>
              <button
                type="button"
                id="code-simulate-btn"
                className="btn-primary"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.83rem' }}
                onClick={() => setSimOutputVisible((v) => !v)}
              >
                <Play size={14} /> {simOutputVisible ? 'Ocultar salida' : 'Simular ejecución'}
              </button>
            </div>
          </div>

          <div className="lab-card-body">
            {codeSamples.length > 1 && (
              <div className="code-tabs">
                {codeSamples.map((sample, idx) => (
                  <button
                    key={sample.filename}
                    type="button"
                    className={`code-tab-btn ${idx === activeCodeIdx ? 'active' : ''}`}
                    onClick={() => {
                      setActiveCodeIdx(idx);
                      setSimOutputVisible(false);
                    }}
                  >
                    {sample.filename}
                  </button>
                ))}
              </div>
            )}

            <pre className="code-viewer">
              <code>{codeSamples[activeCodeIdx]?.code}</code>
            </pre>

            {simOutputVisible && (
              <div style={{ marginTop: '1rem' }}>
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--accent-success)',
                    marginBottom: '0.35rem',
                  }}
                >
                  Salida simulada en consola ({codeSamples[activeCodeIdx]?.filename}):
                </div>
                <pre className="sim-payload" style={{ marginTop: 0 }}>
{`[INFO] Inicializando cliente Microsoft Agent Framework...
[INFO] Conectado al modelo configurado en .env
[AGENT] Ejecutando instrucciones del sistema y herramientas registradas...
[OK] Respuesta generada y validada correctamente.`}
                </pre>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Quiz / Autoevaluación */}
      <section className="lab-card" aria-label="Autoevaluación">
        <div className="lab-card-header">
          <div>
            <span
              className="lab-tag"
              style={{
                color: 'var(--accent-success)',
                background: 'var(--accent-success-soft)',
                borderColor: 'var(--accent-success-border)',
              }}
            >
              <HelpCircle size={13} /> Autoevaluación
            </span>
            <h2 style={{ fontSize: '1.2rem', margin: '0.25rem 0 0' }}>
              Comprueba lo aprendido en esta lección
            </h2>
          </div>

          {(quizAnsweredCount === practice.quiz.length || savedScore !== undefined) && (
            <span className="lesson-done-badge">
              Puntuación:{' '}
              {quizAnsweredCount === practice.quiz.length ? quizCorrectCount : savedScore}/
              {practice.quiz.length}
            </span>
          )}
        </div>

        <div className="lab-card-body">
          {practice.quiz.map((q, qIdx) => {
            const chosen = answers[q.id];
            const isAnswered = chosen !== undefined;
            return (
              <div key={q.id} className="quiz-question">
                <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>
                  {qIdx + 1}. {q.question}
                </div>
                <div className="quiz-options">
                  {q.options.map((opt, optIdx) => {
                    let statusClass = '';
                    if (isAnswered) {
                      if (optIdx === q.correctIndex) statusClass = 'correct';
                      else if (optIdx === chosen) statusClass = 'incorrect';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        id={`quiz-${q.id}-opt-${optIdx}`}
                        disabled={isAnswered}
                        className={`quiz-option-btn ${statusClass}`}
                        onClick={() => handleSelectAnswer(q.id, optIdx)}
                      >
                        {isAnswered && optIdx === q.correctIndex && <CheckCircle2 size={17} />}
                        {isAnswered && optIdx === chosen && optIdx !== q.correctIndex && (
                          <XCircle size={17} />
                        )}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <div className="quiz-feedback">
                    <strong>
                      {chosen === q.correctIndex ? '¡Correcto!' : 'Respuesta incorrecta.'}
                    </strong>{' '}
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
