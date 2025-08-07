const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    amount: {
        type: Number,
        required: true
    },
    month: {
        type: String,
        required: true,
        // Format: YYYY-MM
        validate: {
            validator: function(v) {
                return /^\d{4}-\d{2}$/.test(v);
            },
            message: props => `${props.value} is not a valid month format! Use YYYY-MM`
        }
    }
}, {
    timestamps: true
});

// Add compound index for user and month to ensure unique budget per category per month
budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);
module.exports = Budget;
