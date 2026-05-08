import React, { useState } from 'react';
import { RefreshCw, ExternalLink, AlertCircle, ChevronDown } from 'lucide-react';
import type { Article, SortOption } from '../../hooks/useNews';

const BADGE_COLORS = [
  '#e05c5c', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
];

interface NewsListProps {
  articles: Article[];
  loading: boolean;
  error: string | null;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  onRefresh: () => void;
  category: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearch: () => void;
}

export const NewsList: React.FC<NewsListProps> = ({
  articles,
  loading,
  error,
  sortBy,
  onSortChange,
  onRefresh,
  category,
  searchQuery,
  onSearchChange,
  onSearch,
}) => {
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') onSearch();
  };

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {/* Header */}
      <div
        style={{
          padding: '10px 14px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
          Breaking News
        </span>
        <button
          className="btn"
          onClick={onRefresh}
          style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}
        >
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      {/* Search + Sort row */}
      <div
        style={{
          padding: '8px 14px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search title, source, author..."
          style={{
            flex: 1,
            padding: '6px 12px',
            border: '1px solid var(--border)',
            borderRadius: 6,
            background: 'var(--surface-2)',
            color: 'var(--text-primary)',
            fontSize: 12,
            outline: 'none',
          }}
        />

        {/* Sort dropdown */}
        <div style={{ position: 'relative' }}>
          <select
            value={sortBy}
            onChange={e => onSortChange(e.target.value as SortOption)}
            style={{
              padding: '6px 28px 6px 10px',
              border: '1px solid var(--border)',
              borderRadius: 6,
              background: 'var(--surface)',
              color: 'var(--text-primary)',
              fontSize: 12,
              cursor: 'pointer',
              appearance: 'none',
              outline: 'none',
            }}
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>
          <ChevronDown
            size={12}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              color: 'var(--text-muted)',
            }}
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ padding: 14 }}>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 10,
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
                alignItems: 'center',
              }}
            >
              <div className="skeleton" style={{ width: 22, height: 22, borderRadius: '50%', flexShrink: 0 }} />
              <div className="skeleton" style={{ width: 56, height: 42, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: 13, marginBottom: 6, width: '80%' }} />
                <div className="skeleton" style={{ height: 11, width: '40%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          style={{
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            color: 'var(--text-muted)',
          }}
        >
          <AlertCircle size={28} style={{ color: '#e05c5c' }} />
          <p style={{ fontSize: 13, color: '#e05c5c' }}>{error}</p>
          <button className="btn btn-primary" onClick={onRefresh} style={{ fontSize: 12 }}>
            Retry
          </button>
        </div>
      ) : articles.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
          No articles found for "{category}".
        </div>
      ) : (
        <div style={{ maxHeight: 420, overflowY: 'auto' }}>
          {articles.map((article, i) => (
            <div key={`${article.url}-${i}`}>
              <div className="news-item" onClick={() => setExpanded(expanded === i ? null : i)}>
                {/* Badge */}
                <div
                  className="news-badge"
                  style={{ background: BADGE_COLORS[i % BADGE_COLORS.length] }}
                >
                  {i + 1}
                </div>

                {/* Thumbnail */}
                <img
                  className="news-thumb"
                  src={article.urlToImage || `https://picsum.photos/seed/${article.source.name + i}/200/150`}
                  alt=""
                  onError={e => {
                    (e.target as HTMLImageElement).src =
                      `https://picsum.photos/seed/${i + 42}/200/150`;
                  }}
                />

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="news-title" style={{ textTransform: 'uppercase', fontSize: 12 }}>
                    {article.source.name}
                  </div>
                  <div className="news-meta">
                    {article.publishedAt
                      ? new Date(article.publishedAt).toLocaleString()
                      : 'Unknown date'}
                  </div>
                </div>

                {/* Expand icon */}
                <ChevronDown
                  size={14}
                  style={{
                    color: 'var(--text-muted)',
                    flexShrink: 0,
                    transform: expanded === i ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s',
                  }}
                />
              </div>

              {/* Expanded detail */}
              {expanded === i && (
                <div
                  style={{
                    padding: '10px 14px 14px 14px',
                    background: 'var(--surface-2)',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: 'var(--text-primary)' }}>
                    {article.title}
                  </p>
                  {article.description && (
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8, lineHeight: 1.5 }}>
                      {article.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {article.author && article.author !== 'Unknown' && (
                      <span>By {article.author}</span>
                    )}
                  </div>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      color: 'var(--accent-blue)',
                      textDecoration: 'none',
                      fontWeight: 500,
                    }}
                  >
                    Read Full Article <ExternalLink size={11} />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Keep NewsGrid export for backward compat (not used in new layout)
export const NewsGrid = NewsList;
