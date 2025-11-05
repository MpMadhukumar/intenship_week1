# Expense Tracker Application

A full-stack expense tracking application with backend API and interactive chatbot.

## Features

- User Authentication (Register/Login)
- Income and Expense Tracking
- Budget Planning
- Financial Reports with Charts
- Excel Export
- AI Finance Assistant (Chatbot)
- Backend API with Node.js/Express

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure AI Chatbot (Optional)

The chatbot can use OpenAI's GPT API for intelligent responses. To enable this:

1. Get your OpenAI API key from: https://platform.openai.com/api-keys
2. Set the API key in one of these ways:

**Option A: Environment Variable (Recommended)**
```bash
# Windows PowerShell
$env:OPENAI_API_KEY="your-api-key-here"
npm start

# Windows Command Prompt
set OPENAI_API_KEY=your-api-key-here
npm start

# Linux/Mac
export OPENAI_API_KEY="your-api-key-here"
npm start
```

**Option B: Edit server.js directly**
Open `server.js` and replace:
```javascript
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'your-api-key-here';
```
with:
```javascript
const OPENAI_API_KEY = 'sk-your-actual-api-key-here';
```

**Note:** If no API key is configured, the chatbot will automatically use rule-based responses as a fallback.

**Test Your API Key:**
```bash
# Set your API key first, then run:
node test-api.js
```
This will verify your API key is working correctly before starting the server.

### 3. Start the Backend Server

```bash
npm start
```

The server will start on `http://localhost:3000`

### 3. Open the Frontend

Open `income.html` in your web browser or use a local server.

For example, using Python:
```bash
python -m http.server 8000
```

Then open `http://localhost:8000/income.html` in your browser.

## Backend API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/user/:id` - Get user by ID

### Transactions
- `GET /api/transactions/:userId` - Get all transactions for a user
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id/:userId` - Delete transaction

### Chatbot
- `POST /api/chat` - Send message to AI assistant

### Stats
- `GET /api/stats/:userId` - Get financial statistics

## Data Storage

Data is stored in JSON files in the `data/` directory:
- `data/users.json` - User accounts
- `data/transactions.json` - All transactions

## Chatbot Features

The AI-powered chatbot provides intelligent financial assistance:

**With OpenAI API (Recommended):**
- Context-aware responses based on your financial data
- Personalized financial advice and tips
- Natural conversation about budgeting, expenses, and savings
- **Only responds to finance-related questions** - redirects unrelated queries
- Analyzes your spending patterns and provides insights

**Fallback Mode (No API Key):**
- Rule-based responses for common queries
- Basic financial statistics and summaries
- Budget and expense breakdowns

The chatbot can help with:
- Income and expense analysis
- Savings calculations and strategies
- Budget recommendations
- Financial tips and personalized advice
- Spending category insights
- Transaction pattern analysis

## Development

To run in development mode with auto-reload:

```bash
npm run dev
```

## Notes

- The backend uses JSON file storage (not a database)
- Passwords are stored in plain text (for development only)
- CORS is enabled for local development
- The application falls back to localStorage if the backend is unavailable

