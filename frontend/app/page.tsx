'use client';

import { useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { DashboardStats } from '../components/DashboardStats';
import { OrderTable } from '../components/OrderTable';
import { CreateOrderModal } from '../components/CreateOrderModal';

export default function Home() {
  const { stats, orders, search, setSearch, createOrder, advanceStage, loading } = useOrders();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <main className="p-6 md:p-12 max-w-7xl mx-auto font-sans antialiased min-h-screen bg-gray-50 text-gray-900">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">BizOPD Production Control Hub</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor pipeline operations and progress state metrics cleanly.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm px-5 py-3 rounded-xl shadow-sm transition-all self-start sm:self-center"
        >
          + Log New Order
        </button>
      </div>
      
      {/* Metrics Section */}
      <DashboardStats stats={stats} />

      {/* Control Actions Row */}
      <div className="mb-6 relative flex items-center">
        <input
          type="text"
          placeholder="Filter system records by client name or phone pattern..."
          className="w-full p-3.5 pl-4 pr-12 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white text-sm text-gray-800"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {loading && (
          <div className="absolute right-4 animate-spin h-5 w-5 border-2 border-indigo-500 border-t-transparent rounded-full" />
        )}
      </div>

      {/* Order Datagrid View */}
      <OrderTable orders={orders} onAdvance={advanceStage} />

      {/* Embedded Creation Form Shell overlay */}
      <CreateOrderModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={createOrder}
      />
    </main>
  );
}