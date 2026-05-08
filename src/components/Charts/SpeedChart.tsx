import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { ISSPosition } from '../../types/iss';
import { useTheme } from '../../lib/ThemeContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface SpeedChartProps {
  trajectory: ISSPosition[];
}

export const SpeedChart: React.FC<SpeedChartProps> = ({ trajectory }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const textColor = isDark ? '#9ca3af' : '#6b7280';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';

  const last30 = trajectory.slice(-30);

  const data = {
    labels: last30.map(p =>
      new Date(p.timestamp * 1000).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    ),
    datasets: [
      {
        label: 'ISS Speed (km/h)',
        data: last30.map(p => Math.round(p.speed || 27600)),
        borderColor: '#e05c5c',
        backgroundColor: 'rgba(224,92,92,0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
        pointHoverRadius: 4,
        borderWidth: 1.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: textColor,
          font: { size: 11 },
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
      title: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => ` ${ctx.raw.toLocaleString()} km/h`,
        },
      },
    },
    scales: {
      y: {
        grid: { color: gridColor },
        ticks: {
          color: textColor,
          font: { size: 10 },
          callback: (v: any) => v.toLocaleString(),
        },
        min: 24000,
        max: 30000,
      },
      x: {
        grid: { display: false },
        ticks: {
          color: textColor,
          font: { size: 9 },
          maxTicksLimit: 6,
          maxRotation: 0,
        },
      },
    },
  };

  if (last30.length === 0) {
    return (
      <div
        className="card"
        style={{ padding: 16, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Collecting speed data...</span>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: '12px 16px', height: 220 }}>
      <Line data={data} options={options} />
    </div>
  );
};
