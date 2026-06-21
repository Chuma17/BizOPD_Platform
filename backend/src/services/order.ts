import { prisma, redis } from '../config/db';
import { ORDER_STAGES, OrderStage } from '../constants/stages';

const CACHE_KEY = 'dashboard_stats';

export class OrderService {
  static async invalidateCache() {
    await redis.del(CACHE_KEY);
  }

  static async create(data: { customerName: string; phone: string; product: string; stage: string }) {
    const newOrder = await prisma.order.create({ data });
    await this.invalidateCache();
    return newOrder;
  }

  static async findById(id: string) {
    return prisma.order.findUnique({ where: { id } });
  }

  static async updateStage(id: string, newStage: string) {
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { stage: newStage }
    });
    await this.invalidateCache();
    return updatedOrder;
  }

  static async getDashboardStats() {
    const cachedStats = await redis.get(CACHE_KEY);
    if (cachedStats) {
      return JSON.parse(cachedStats);
    }

    const totalOrders = await prisma.order.count();
    const delivered = await prisma.order.count({ where: { stage: "Delivered" } });
    const inProduction = totalOrders - delivered;

    const stats = { totalOrders, inProduction, delivered };
    await redis.setex(CACHE_KEY, 60, JSON.stringify(stats));
    
    return stats;
  }

  static async searchOrders(query?: string) {
    if (!query) {
      return prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
    }

    return prisma.order.findMany({
      where: {
        OR: [
          { customerName: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}