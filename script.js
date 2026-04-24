// DOM Elements
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const addBtn = document.getElementById('addBtn');
const transactionsList = document.getElementById('transactionsList');
const balanceDisplay = document.getElementById('balance');

// Local Storage Key
const STORAGE_KEY = 'expenseTrackerTransactions';

// Initialize transactions array from localStorage
let transactions = loadTransactions();

// Event Listeners
addBtn.addEventListener('click', addTransaction);
descriptionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTransaction();
});
amountInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTransaction();
});

// Initialize the app
function init() {
    renderTransactions();
    updateBalance();
}

// Add a new transaction
function addTransaction() {
    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);

    // Validation
    if (!description) {
        showError('Please enter a description');
        descriptionInput.focus();
        return;
    }

    if (!amount || amount === 0) {
        showError('Amount must be non-zero');
        amountInput.focus();
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        date: new Date().toLocaleDateString()
    };

    // Add to transactions array
    transactions.unshift(transaction);

    // Save to localStorage
    saveTransactions();

    // Update UI
    renderTransactions();
    updateBalance();

    // Clear inputs
    descriptionInput.value = '';
    amountInput.value = '';
    descriptionInput.focus();
}

// Delete a transaction
function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    saveTransactions();
    renderTransactions();
    updateBalance();
}

// Render all transactions
function renderTransactions() {
    // Clear the list
    transactionsList.innerHTML = '';

    if (transactions.length === 0) {
        transactionsList.innerHTML = '<p class="empty-message">No transactions yet. Add one to get started!</p>';
        return;
    }

    // Create transaction items
    transactions.forEach(transaction => {
        const transactionItem = createTransactionElement(transaction);
        transactionsList.appendChild(transactionItem);
    });
}

// Create transaction DOM element
function createTransactionElement(transaction) {
    const div = document.createElement('div');
    div.className = `transaction-item ${transaction.amount > 0 ? 'income' : 'expense'}`;

    const isIncome = transaction.amount > 0;
    const sign = isIncome ? '+' : '';
    const formattedAmount = `${sign}$${Math.abs(transaction.amount).toFixed(2)}`;

    div.innerHTML = `
        <div class="transaction-content">
            <div class="transaction-description">${escapeHtml(transaction.description)}</div>
            <div class="transaction-amount">${formattedAmount}</div>
        </div>
        <button class="btn-delete" onclick="deleteTransaction(${transaction.id})">❌</button>
    `;

    return div;
}

// Update balance display
function updateBalance() {
    const balance = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
    const sign = balance >= 0 ? '' : '-';
    balanceDisplay.textContent = `${sign}$${Math.abs(balance).toFixed(2)}`;

    // Color code the balance
    if (balance > 0) {
        balanceDisplay.style.color = '#10b981';
    } else if (balance < 0) {
        balanceDisplay.style.color = '#ef4444';
    } else {
        balanceDisplay.style.color = 'white';
    }
}

// Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// Load transactions from localStorage
function loadTransactions() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
}

// Show error message with alert
function showError(message) {
    alert(message);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Initialize the app on page load
window.addEventListener('DOMContentLoaded', init);
