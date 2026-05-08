import React from 'react';
import type { ISSPosition, Astronaut } from '../../types/iss';

interface ISSStatsProps {
  currentPosition: ISSPosition | null;
  trajectoryCount: number;
}

export const ISSStats: React.FC<ISSStatsProps> = ({ currentPosition, trajectoryCount }) => {
  const stats = [
    {
      label: 'Latitude / Longitude',
      value: currentPosition
        ? `${currentPosition.latitude.toFixed(3)}, ${currentPosition.longitude.toFixed(3)}`
        : '—',
    },
    {
      label: 'Speed',
      value: currentPosition
        ? `${Math.round(currentPosition.speed || 27600).toLocaleString()} km/h`
        : '— km/h',
    },
    {
      label: 'Nearest Place',
      value: currentPosition?.locationName || 'Locating...',
    },
    {
      label: 'Tracked Positions',
      value: String(trajectoryCount),
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 10,
        marginBottom: 12,
      }}
    >
      {stats.map(s => (
        <div className="stat-box" key={s.label}>
          <div className="stat-label">{s.label}</div>
          <div className="stat-value">{s.value}</div>
        </div>
      ))}
    </div>
  );
};

interface AstronautsListProps {
  astronauts: Astronaut[];
  peopleCount: number;
}

export const AstronautsList: React.FC<AstronautsListProps> = ({ astronauts, peopleCount }) => {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: 'var(--text-primary)' }}>
        People in Space: {peopleCount}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
        {astronauts.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Loading crew data...</div>
        ) : (
          astronauts.map((a, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                background: 'var(--surface-2)',
                borderRadius: 6,
                fontSize: 12,
              }}
            >
              <span style={{ fontWeight: 500 }}>{a.name}</span>
              <span
                style={{
                  fontSize: 10,
                  padding: '2px 8px',
                  background: 'var(--border)',
                  borderRadius: 20,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                }}
              >
                {a.craft}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
