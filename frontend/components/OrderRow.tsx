import React from 'react';
import { Order } from '../hooks/useOrders';

interface OrderRowProps {
  order: Order;
  onAdvance: (id: string, stage: string) => void;
}

export const OrderRow: React.FC<OrderRowProps> = ({ order, onAdvance }) => {
  return (
    <tr className="border-b last:border-0 hover:bg-gray-50 transition-colors">
      {/* Name Column Truncation wrapper */}
      <td className="p-4 font-medium text-gray-900 max-w-[180px] truncate whitespace-nowrap" title={order.customerName}>
        {order.customerName}
      </td>
      
      {/* Phone Column wrapper */}
      <td className="p-4 text-gray-600 max-w-[140px] truncate whitespace-nowrap" title={order.phone}>
        {order.phone}
      </td>
      
      {/* Product Column Truncation wrapper */}
      <td className="p-4 text-gray-600 max-w-[220px] truncate whitespace-nowrap" title={order.product}>
        {order.product}
      </td>
      
      <td className="p-4 whitespace-nowrap">
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
          {order.stage}
        </span>
      </td>
      
      <td className="p-4 whitespace-nowrap">
        {order.stage !== 'Delivered' ? (
          <button
            onClick={() => onAdvance(order.id, order.stage)}
            className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 font-medium shadow-sm transition-all"
          >
            Advance Pipeline
          </button>
        ) : (
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            ✓ Complete
          </span>
        )}
      </td>
    </tr>
  );
};