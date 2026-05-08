import React from 'react';
import { Sun, Moon, Satellite } from 'lucide-react';
import { useTheme } from '../../lib/ThemeContext';

interface HeaderProps {
  title: string;
  onRefresh: () => void;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  isLoading?: boolean;
}

export const ISSHeader: React.FC<HeaderProps> = ({
  title,
  onRefresh,
  autoRefresh,
  onToggleAutoRefresh,
  isLoading,
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div
      style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '10px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      {/* Left: title + live dot */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Satellite size={18} style={{ color: 'var(--accent)' }} />
        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
          {title}
        </span>
        <span className="live-dot" />
        {isLoading && (
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Updating...</span>
        )}
      </div>

      {/* Right: controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="btn" onClick={onRefresh} style={{ fontSize: 12 }}>
          Refresh Now
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
          <label className="toggle">
            <input type="checkbox" checked={autoRefresh} onChange={onToggleAutoRefresh} />
            <span className="toggle-slider" />
          </label>
          Auto-Refresh: {autoRefresh ? 'ON' : 'OFF'}
        </div>

        <button
          onClick={toggleTheme}
          className="btn"
          style={{ padding: '5px 10px' }}
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </div>
  );
};
