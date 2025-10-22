
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const authRoutes = require('./routes/routes');
const { authenticateToken } = require('./middleware/authMiddleware');

const app = express();
app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
const prisma = new PrismaClient();
const PORT = 3000;


app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 

app.use('/api/auth', authRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Authentication routes available at /api/auth/signup and /api/auth/login`);
});

process.on('beforeExit', () => {
  prisma.$disconnect();
});
