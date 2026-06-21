import { useState, useEffect } from 'react';

// Make sure these exact export definitions are present!
export interface Stats {
  totalOrders: number;
  inProduction: number;
  delivered: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  product: string;
  stage: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export function useOrders() {
  const [stats, setStats] = useState<Stats>({ totalOrders: 0, inProduction: 0, delivered: 0 });
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const statsRes = await fetch(`${API_URL}/dashboard`);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      const ordersRes = await fetch(`${API_URL}/orders?search=${search}`);
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      }
    } catch (err) {
      console.error("Connection matrix error:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search]);

  // NEW: Create Order Method
  const createOrder = async (newOrderData: Omit<Order, 'id'>) => {
    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrderData)
      });

      if (!response.ok) {
        const errData = await response.json();
        alert(errData.error || "Failed to create order");
        return false;
      }

      await fetchData(); // Refresh dashboard and main grid views
      return true;
    } catch (err) {
      alert("Error handling order creation request pipeline");
      return false;
    }
  };

  // ... Keep advanceStage exactly the same as before ...
  const advanceStage = async (id: string, currentStage: string) => {
    const stages = ["Pending Design", "Awaiting Approval", "Printing", "Framing", "Packaging", "Ready for Pickup", "Delivered"];
    const nextIdx = stages.indexOf(currentStage) + 1;
    if (nextIdx >= stages.length) return;

    try {
      const response = await fetch(`${API_URL}/orders/${id}/stage`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newStage: stages[nextIdx] })
      });
      
      if (!response.ok) {
        const errData = await response.json();
        alert(errData.error);
      } else {
        await fetchData();
      }
    } catch (err) {
      alert("Error handling transition router pathway");
    }
  };

  return { stats, orders, search, setSearch, createOrder, advanceStage, loading };
}