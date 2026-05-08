import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useTheme } from '../../lib/ThemeContext';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#e05c5c', '#8b5cf6', '#ec4899', '#06b6d4'];

interface NewsChartProps {
  categories: { name: string; count: number }[];
  activeCategory: string;
  onSelectCategory: (name: string) => void;
}

export const NewsChart: React.FC<NewsChartProps> = ({ categories, activeCategory, onSelectCategory }) => {
  const { theme } = useTheme();
  const textColor = theme === 'dark' ? '#9ca3af' : '#6b7280';

  const data = {
    labels: categories.map(c => c.name.charAt(0).toUpperCase() + c.name.slice(1)),
    datasets: [{
      data: categories.map(c => c.count),
      backgroundColor: COLORS,
      borderWidth: 2,
      borderColor: theme === 'dark' ? '#1a1d27' : '#ffffff',
      hoverOffset: 6,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: textColor,
          usePointStyle: true,
          pointStyleWidth: 7,
          padding: 10,
          font: { size: 11 },
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx: any) => ` ${ctx.label}: ${ctx.raw} articles`,
        },
      },
    },
    onClick: (_: any, elements: any[]) => {
      if (elements.length > 0) {
        onSelectCategory(categories[elements[0].index].name);
      }
    },
  };

  return (
    <div className="card" style={{ padding: '12px 16px' }}>
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4, color: 'var(--text-primary)' }}>
        News Distribution
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>
        Click slice to filter · Active: <strong style={{ color: 'var(--accent-blue)' }}>{activeCategory}</strong>
      </div>
      <div style={{ height: 200 }}>
        <Doughnut data={data} options={options} />
      </div>
    </div>
  );
};
