import express from 'express';
import cors from 'cors';
import orderRoutes from './routes/order';

const app = express();

// 1. GLOBAL MIDDLEWARES (MUST COME FIRST)
app.use(cors({
  origin: '*', // Allows your local frontend to communicate safely
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json()); // Essential for parsing req.body JSON strings

// 2. ROUTES (MUST COME AFTER MIDDLEWARES)
app.use(orderRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server up and operating modularly on port ${PORT}`);
});