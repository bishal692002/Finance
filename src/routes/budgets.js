const express = require('express');
const Budget = require('../models/Budget');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all budgets for the logged-in user
router.get('/', auth, async (req, res) => {
    try {
        const budgets = await Budget.find({ user: req.user._id });
        res.json(budgets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get budgets for a specific month
router.get('/:month', auth, async (req, res) => {
    try {
        const budgets = await Budget.find({
            user: req.user._id,
            month: req.params.month
        });
        res.json(budgets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create or update a budget
router.post('/', auth, async (req, res) => {
    try {
        const { category, amount, month } = req.body;

        const budget = await Budget.findOneAndUpdate(
            {
                user: req.user._id,
                category,
                month
            },
            {
                user: req.user._id,
                category,
                amount,
                month
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.json(budget);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete a budget
router.delete('/:id', auth, async (req, res) => {
    try {
        const budget = await Budget.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!budget) {
            return res.status(404).json({ error: 'Budget not found' });
        }

        res.json({ message: 'Budget deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
