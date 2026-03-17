const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve the frontend files

// Setup database table if it doesn't exist
const initDb = async () => {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS feedbacks (
                id SERIAL PRIMARY KEY,
                rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
                comment TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log("Database initialized: 'feedbacks' table is ready.");
    } catch (err) {
        console.error("Error initializing database:", err);
    }
};

initDb();

// Routes
// POST feedback
app.post('/api/feedbacks', async (req, res) => {
    try {
        const { rating, comment } = req.body;
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }
        
        const result = await db.query(
            'INSERT INTO feedbacks (rating, comment) VALUES ($1, $2) RETURNING *',
            [rating, comment]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error saving feedback' });
    }
});

// GET feedbacks
app.get('/api/feedbacks', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM feedbacks ORDER BY created_at DESC');
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error retrieving feedbacks' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
