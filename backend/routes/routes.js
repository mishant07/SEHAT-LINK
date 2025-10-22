// routes/authRoutes.js
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/jwtConfig');

const prisma = new PrismaClient();
const router = express.Router();

router.post('/signup', async (req, res) => {
    const { name, email, password, phone, address } = req.body; 


    if (!name || !email || !password || !address) {
        return res.status(400).json({ message: 'All required fields (Name, Email, Password, Address) must be provided.' });
    }

    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ message: 'User with this email already exists.' });
        }


        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                phone,   
                address, 
            },
            select: { id: true, email: true, name: true, phone: true }
        });

        const userPayload = { userId: user.id, email: user.email };
        const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        res.status(201).json({ 
            message: 'User registered successfully!', 
            user,
            token 
        });
    } catch (error) {
        console.error('Sign-up error:', error);
        res.status(500).json({ message: 'Server error during sign-up. Please check database configuration.' });
    }
});


router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    try {
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials.' }); 
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }
        const userPayload = { userId: user.id, email: user.email };
        const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        res.status(200).json({ 
            message: 'Login successful!',
            token: token, 
            user: { id: user.id, email: user.email, name: user.name }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login.' });
    }
});

module.exports = router;
