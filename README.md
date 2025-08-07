# Personal Finance Dashboard

A secure and user-friendly web application for managing personal finances and budgeting. Built with Node.js, Express, MongoDB, and Vanilla JavaScript.

## Features

- 🔐 Secure User Authentication with JWT
- 💰 Income and Expense Tracking
- 📊 Budget Management with Visual Progress Bars
- 📈 Visual Data Representation with Chart.js
- 📱 Responsive Design with Tailwind CSS
- 🔄 Real-time Data Updates

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- NPM or Yarn

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/finance-dashboard
   JWT_SECRET=your-secret-key-change-this-in-production
   ```
4. Start MongoDB service

## Development

Run the development server:
```bash
# Start the backend server with nodemon
npm run dev

# In a separate terminal, build and watch CSS
npm run build:css
```

The application will be available at `http://localhost:3000`

## Production

For production deployment:
1. Set secure values for environment variables
2. Build the CSS:
   ```bash
   npx tailwindcss -i ./public/css/styles.css -o ./public/css/output.css
   ```
3. Start the server:
   ```bash
   npm start
   ```

## Security

- Passwords are hashed using bcrypt
- JWT for authentication
- CORS enabled
- Input validation and sanitization

## API Endpoints

- POST /api/auth/register - Register new user
- POST /api/auth/login - User login
- GET /api/transactions - Get user's transactions
- POST /api/transactions - Add new transaction
- PUT /api/transactions/:id - Update transaction
- DELETE /api/transactions/:id - Delete transaction
- GET /api/budgets - Get user's budgets
- POST /api/budgets - Set budget for category
