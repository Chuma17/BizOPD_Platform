import { Router } from 'express';
import { OrderController } from '../controllers/order';

const router = Router();

router.post('/orders', OrderController.createOrder);
router.patch('/orders/:id/stage', OrderController.updateStage);
router.get('/dashboard', OrderController.getDashboard);
router.get('/orders', OrderController.getOrders);

export default router;