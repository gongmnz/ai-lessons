import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, BookOpen } from 'lucide-react';
import studyGuideData from '../data/studyGuide.json';

interface StudyGuideViewProps {
  onBackHome: () => void;
}

export const StudyGuideView: React.FC<StudyGuideViewProps> = ({ onBackHome }) => {
  return (
    <div className="home-container" style={{ maxWidth: '880px' }}>
      <button
        type="button"
        id="guide-back-btn"
        className="btn-secondary"
        style={{ marginBottom: '1.5rem', padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
        onClick={onBackHome}
      >
        <ArrowLeft size={16} /> Volver al catálogo
      </button>

      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xl)',
          padding: '2.25rem',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div className="hero-eyebrow">
          <BookOpen size={15} /> Ruta Recomendada
        </div>
        <h1 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>{studyGuideData.title}</h1>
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
            {studyGuideData.markdown}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  );
};
