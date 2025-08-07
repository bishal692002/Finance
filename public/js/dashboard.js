// Dashboard state
let transactions = [];
let budgets = [];
let expenseChart = null;

// Initialize dashboard
async function loadDashboardData() {
    try {
        await Promise.all([
            loadTransactions(),
            loadBudgets()
        ]);
        updateDashboardSummary();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        alert('Failed to load dashboard data');
    }
}

// Load transactions from API
async function loadTransactions() {
    try {
        const response = await apiRequest('/api/transactions');
        transactions = await response.json();
        updateTransactionsTable();
        updateExpenseChart();
    } catch (error) {
        console.error('Error loading transactions:', error);
        throw error;
    }
}

// Load budgets from API
async function loadBudgets() {
    try {
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
        const response = await apiRequest(`/api/budgets/${currentMonth}`);
        budgets = await response.json();
        updateBudgetTracking();
    } catch (error) {
        console.error('Error loading budgets:', error);
        throw error;
    }
}

// Update dashboard summary
function updateDashboardSummary() {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthTransactions = transactions.filter(t => 
        t.date.startsWith(currentMonth)
    );

    const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    document.getElementById('totalIncome').textContent = formatCurrency(income);
    document.getElementById('totalExpenses').textContent = formatCurrency(expenses);
    document.getElementById('currentBalance').textContent = formatCurrency(income - expenses);
}

// Update transactions table
function updateTransactionsTable() {
    const tbody = document.getElementById('transactionsTable');
    tbody.innerHTML = '';

    // Sort transactions by date (most recent first)
    const sortedTransactions = [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10); // Show only 10 most recent transactions

    sortedTransactions.forEach(transaction => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="py-2">${transaction.description}</td>
            <td class="py-2 ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}">
                ${formatCurrency(transaction.amount)}
            </td>
            <td class="py-2">${transaction.category}</td>
            <td class="py-2">${new Date(transaction.date).toLocaleDateString()}</td>
            <td class="py-2">
                <button onclick="deleteTransaction('${transaction._id}')"
                    class="text-red-600 hover:text-red-800">
                    Delete
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Update expense chart
function updateExpenseChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Calculate expenses by category
    const expensesByCategory = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + t.amount;
            return acc;
        }, {});

    const data = {
        labels: Object.keys(expensesByCategory),
        datasets: [{
            data: Object.values(expensesByCategory),
            backgroundColor: [
                '#FF6384',
                '#36A2EB',
                '#FFCE56',
                '#4BC0C0',
                '#9966FF',
                '#FF9F40'
            ]
        }]
    };

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: 'pie',
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Update budget tracking
function updateBudgetTracking() {
    const container = document.getElementById('budgetTracking');
    container.innerHTML = '';

    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthTransactions = transactions.filter(t => 
        t.date.startsWith(currentMonth) && t.type === 'expense'
    );

    budgets.forEach(budget => {
        const spent = monthTransactions
            .filter(t => t.category === budget.category)
            .reduce((sum, t) => sum + t.amount, 0);
        
        const percentage = (spent / budget.amount) * 100;
        
        const div = document.createElement('div');
        div.innerHTML = `
            <div class="flex justify-between mb-1">
                <span>${budget.category}</span>
                <span>${formatCurrency(spent)} / ${formatCurrency(budget.amount)}</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2.5">
                <div class="bg-blue-600 h-2.5 rounded-full ${percentage > 100 ? 'bg-red-600' : ''}"
                    style="width: ${Math.min(percentage, 100)}%">
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

// Transaction modal functions
function openAddTransactionModal() {
    document.getElementById('addTransactionModal').classList.add('show');
    document.getElementById('transactionDate').valueAsDate = new Date();
}

function closeAddTransactionModal() {
    document.getElementById('addTransactionModal').classList.remove('show');
    document.getElementById('addTransactionForm').reset();
}

// Budget modal functions
function openAddBudgetModal() {
    document.getElementById('addBudgetModal').classList.add('show');
}

function closeAddBudgetModal() {
    document.getElementById('addBudgetModal').classList.remove('show');
    document.getElementById('addBudgetForm').reset();
}

// Handle add transaction form submission
document.getElementById('addTransactionForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const transaction = {
        description: document.getElementById('transactionDescription').value,
        amount: parseFloat(document.getElementById('transactionAmount').value),
        type: document.getElementById('transactionType').value,
        category: document.getElementById('transactionCategory').value,
        date: document.getElementById('transactionDate').value
    };

    try {
        const response = await apiRequest('/api/transactions', {
            method: 'POST',
            body: JSON.stringify(transaction)
        });

        if (response.ok) {
            closeAddTransactionModal();
            await loadDashboardData();
        } else {
            const data = await response.json();
            alert(data.error);
        }
    } catch (error) {
        console.error('Error adding transaction:', error);
        alert('Failed to add transaction');
    }
});

// Handle add budget form submission
document.getElementById('addBudgetForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const budget = {
        category: document.getElementById('budgetCategory').value,
        amount: parseFloat(document.getElementById('budgetAmount').value),
        month: new Date().toISOString().slice(0, 7) // Current month (YYYY-MM)
    };

    try {
        const response = await apiRequest('/api/budgets', {
            method: 'POST',
            body: JSON.stringify(budget)
        });

        if (response.ok) {
            closeAddBudgetModal();
            await loadDashboardData();
        } else {
            const data = await response.json();
            alert(data.error);
        }
    } catch (error) {
        console.error('Error setting budget:', error);
        alert('Failed to set budget');
    }
});

// Delete transaction
async function deleteTransaction(id) {
    if (!confirm('Are you sure you want to delete this transaction?')) {
        return;
    }

    try {
        const response = await apiRequest(`/api/transactions/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            await loadDashboardData();
        } else {
            const data = await response.json();
            alert(data.error);
        }
    } catch (error) {
        console.error('Error deleting transaction:', error);
        alert('Failed to delete transaction');
    }
}

// Utility function to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}
