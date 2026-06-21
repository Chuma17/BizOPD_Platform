import { Request, Response } from 'express';
import { OrderService } from '../services/order';
import { ORDER_STAGES, OrderStage, isValidTransition } from '../constants/stages';

export class OrderController {
  static async createOrder(req: Request, res: Response): Promise<any> {
  try {
    const { customerName, phone, product, stage } = req.body;

    // If express.json() wasn't running first, this block catches it
    if (!customerName || !phone || !product || !stage) {
      return res.status(400).json({ 
        error: `Missing required fields. Received: customerName=${customerName}, phone=${phone}, product=${product}, stage=${stage}` 
      });
    }

    if (!ORDER_STAGES.includes(stage as OrderStage)) {
      return res.status(400).json({ error: "Invalid initial order stage" });
    }

    const order = await OrderService.create({ customerName, phone, product, stage });
    return res.status(201).json(order);
  } catch (error) {
    console.error("CRITICAL BACKEND ERROR:", error); // This spits the real error into your Docker logs!
    return res.status(500).json({ error: "Internal server error execution" });
  }
}

  static async updateStage(req: Request, res: Response): Promise<any> {
    try {
      const { id } = req.params;
      const { newStage } = req.body;

      if (!ORDER_STAGES.includes(newStage as OrderStage)) {
        return res.status(400).json({ error: "Target stage configuration is invalid" });
      }

      const existingOrder = await OrderService.findById(id);
      if (!existingOrder) {
        return res.status(404).json({ error: "Order not found" });
      }

      if (!isValidTransition(existingOrder.stage as OrderStage, newStage as OrderStage)) {
        return res.status(400).json({ 
          error: `Invalid stage transition from '${existingOrder.stage}' to '${newStage}'. Orders must progress sequentially forward.` 
        });
      }

      const updatedOrder = await OrderService.updateStage(id, newStage);
      return res.json(updatedOrder);
    } catch (error) {
      return res.status(500).json({ error: "Internal server error execution" });
    }
  }

  static async getDashboard(req: Request, res: Response): Promise<any> {
    try {
      const stats = await OrderService.getDashboardStats();
      return res.json(stats);
    } catch (error) {
      return res.status(500).json({ error: "Internal server error execution" });
    }
  }

  static async getOrders(req: Request, res: Response): Promise<any> {
    try {
      const { search } = req.query;
      const queryStr = search ? String(search) : undefined;
      const orders = await OrderService.searchOrders(queryStr);
      return res.json(orders);
    } catch (error) {
      return res.status(500).json({ error: "Internal server error execution" });
    }
  }
}