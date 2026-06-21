import React from 'react';
import { Stats } from '../hooks/useOrders';

interface DashboardStatsProps {
  stats: Stats;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg shadow-sm">
        <p className="text-sm text-blue-600 font-semibold uppercase tracking-wider">Total Run Volume</p>
        <p className="text-3xl font-bold text-blue-900 mt-1">{stats.totalOrders}</p>
      </div>
      <div className="p-6 bg-amber-50 border border-amber-200 rounded-lg shadow-sm">
        <p className="text-sm text-amber-600 font-semibold uppercase tracking-wider">In Active Production</p>
        <p className="text-3xl font-bold text-amber-900 mt-1">{stats.inProduction}</p>
      </div>
      <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-lg shadow-sm">
        <p className="text-sm text-emerald-600 font-semibold uppercase tracking-wider">Dispatched / Delivered</p>
        <p className="text-3xl font-bold text-emerald-900 mt-1">{stats.delivered}</p>
      </div>
    </div>
  );
};