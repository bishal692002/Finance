const express = require('express');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const router = express.Router();

// Get monthly summary (specific route first)
router.get('/summary/:month', auth, async (req, res) => {
    try {
        const month = req.params.month; // Format: YYYY-MM
        const startDate = new Date(month + '-01');
        const endDate = new Date(new Date(startDate).setMonth(startDate.getMonth() + 1));

        const transactions = await Transaction.find({
            user: req.user._id,
            date: {
                $gte: startDate,
                $lt: endDate
            }
        });

        const summary = {
            income: 0,
            expenses: 0,
            balance: 0,
            categoryBreakdown: {}
        };

        transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                summary.income += transaction.amount;
            } else {
                summary.expenses += transaction.amount;
                summary.categoryBreakdown[transaction.category] = 
                    (summary.categoryBreakdown[transaction.category] || 0) + transaction.amount;
            }
        });

        summary.balance = summary.income - summary.expenses;

        res.json(summary);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all transactions for the logged-in user
router.get('/', auth, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user._id })
            .sort({ date: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add a new transaction
router.post('/', auth, async (req, res) => {
    try {
        const transaction = new Transaction({
            ...req.body,
            user: req.user._id
        });
        await transaction.save();
        res.status(201).json(transaction);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update a transaction
router.put('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!transaction) {
            return res.status(404).json({ error: 'Transaction not found' });
        }

        res.json(transaction);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete a transaction
router.delete('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!transaction) {
            return res.status(404).json({ error: 'Transaction not found' });
        }

        res.json({ message: 'Transaction deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
