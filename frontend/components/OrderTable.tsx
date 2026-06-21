import React from 'react';
import { Order } from '../hooks/useOrders';
import { OrderRow } from './OrderRow';

interface OrderTableProps {
    orders: Order[];
    onAdvance: (id: string, stage: string) => void;
}

export const OrderTable: React.FC<OrderTableProps> = ({ orders, onAdvance }) => {
    return (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            {/* This outer div container guarantees standard horizontal layout scrolling on tiny displays */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 text-xs font-semibold uppercase tracking-wider">
                            <th className="p-4">Customer Name</th>
                            <th className="p-4">Contact Phone</th>
                            <th className="p-4">Product Variant</th>
                            <th className="p-4">Operational State</th>
                            <th className="p-4">Process Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length > 0 ? (
                            orders.map((order) => (
                                <OrderRow key={order.id} order={order} onAdvance={onAdvance} />
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="p-12 text-center text-gray-500 font-medium">
                                    No custom pipeline records found. Match queries or append entries to proceed.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};