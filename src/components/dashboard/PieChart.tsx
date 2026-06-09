'use client';

import React from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import Card from '@/components/ui/Card';
import { useTheme } from '@/context/ThemeContext';

ChartJS.register(ArcElement, Tooltip, Legend);

interface PieChartProps {
  totalAman: number;
  totalRusak: number;
  totalDismantle: number;
}

export default function StatusPieChart({ totalAman, totalRusak, totalDismantle }: PieChartProps) {
  const { isDark } = useTheme();

  const data = {
    labels: ['Aman', 'Rusak', 'Dismantle'],
    datasets: [
      {
        data: [totalAman, totalRusak, totalDismantle],
        backgroundColor: ['#10B981', '#EF4444', '#F59E0B'],
        borderColor: isDark ? '#1E293B' : '#FFFFFF',
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyleWidth: 10,
          color: isDark ? '#94A3B8' : '#64748B',
          font: { size: 13, family: 'Inter, sans-serif' },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        titleColor: isDark ? '#F1F5F9' : '#0F172A',
        bodyColor: isDark ? '#CBD5E1' : '#475569',
        borderColor: isDark ? '#334155' : '#E2E8F0',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        displayColors: true,
      },
    },
  };

  const total = totalAman + totalRusak + totalDismantle;

  return (
    <Card>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Distribusi Status Modem</h3>
      {total > 0 ? (
        <div className="h-64">
          <Pie data={data} options={options} />
        </div>
      ) : (
        <div className="h-64 flex items-center justify-center">
          <p className="text-sm text-slate-400">Belum ada data</p>
        </div>
      )}
    </Card>
  );
}
