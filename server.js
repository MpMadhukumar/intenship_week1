const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const bodyParser = require('body-parser');
const https = require('https');

const app = express();
const PORT = 3000;

// Google Gemini API Configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyDo74zbZ2K6cSN1FkSkMDDILUA6jropOV0'; // Set your API key here or in environment variable
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Data storage files
const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const TRANSACTIONS_FILE = path.join(__dirname, 'data', 'transactions.json');

// Ensure data directory exists
async function ensureDataDirectory() {
  const dataDir = path.join(__dirname, 'data');
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
    // Initialize empty files
    await fs.writeFile(USERS_FILE, JSON.stringify({}), 'utf8');
    await fs.writeFile(TRANSACTIONS_FILE, JSON.stringify([]), 'utf8');
  }
}

// Helper functions to read/write data
async function readUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return {};
  }
}

async function writeUsers(users) {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

async function readTransactions() {
  try {
    const data = await fs.readFile(TRANSACTIONS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeTransactions(transactions) {
  await fs.writeFile(TRANSACTIONS_FILE, JSON.stringify(transactions, null, 2), 'utf8');
}

// Initialize data directory on startup
ensureDataDirectory();

// ==================== AUTHENTICATION ENDPOINTS ====================

// Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const users = await readUsers();
    
    // Check if user exists
    const existingUser = Object.values(users).find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      password: password, // In production, hash this!
      avatar: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png',
      createdAt: new Date().toISOString()
    };

    users[newUser.id] = newUser;
    await writeUsers(users);

    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;
    res.json({ success: true, user: userWithoutPassword, token: newUser.id });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = await readUsers();
    const user = Object.values(users).find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword, token: user.id });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get user by ID
app.get('/api/auth/user/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const users = await readUsers();
    const user = users[id];

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==================== TRANSACTION ENDPOINTS ====================

// Get all transactions for a user
app.get('/api/transactions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const transactions = await readTransactions();
    const userTransactions = transactions.filter(t => t.userId === userId);
    
    userTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ success: true, transactions: userTransactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const transaction = req.body;

    if (!transaction.userId || !transaction.description || !transaction.amount || !transaction.date || !transaction.category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const transactions = await readTransactions();
    
    if (transaction.id) {
      // Update existing transaction
      const index = transactions.findIndex(t => t.id === transaction.id && t.userId === transaction.userId);
      if (index !== -1) {
        transactions[index] = transaction;
      }
    } else {
      // Create new transaction
      transaction.id = Date.now().toString();
      transaction.createdAt = new Date().toISOString();
      transactions.push(transaction);
    }

    await writeTransactions(transactions);
    res.json({ success: true, transaction });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update transaction
app.put('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedTransaction = req.body;

    const transactions = await readTransactions();
    const index = transactions.findIndex(t => t.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    transactions[index] = { ...transactions[index], ...updatedTransaction };
    await writeTransactions(transactions);
    res.json({ success: true, transaction: transactions[index] });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete transaction
app.delete('/api/transactions/:id/:userId', async (req, res) => {
  try {
    const { id, userId } = req.params;

    const transactions = await readTransactions();
    const filtered = transactions.filter(t => !(t.id === id && t.userId === userId));

    if (filtered.length === transactions.length) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    await writeTransactions(filtered);
    res.json({ success: true, message: 'Transaction deleted' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==================== CHATBOT ENDPOINT ====================

app.post('/api/chat', async (req, res) => {
  try {
    const { message, userId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get user's transactions for context
    const transactions = await readTransactions();
    const userTransactions = transactions.filter(t => t.userId === userId);

    // Calculate financial summary
    const totalIncome = userTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = userTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const savings = totalIncome - totalExpenses;

    // Category-wise spending
    const expenseData = {};
    userTransactions.forEach(t => {
      if (t.type === 'expense') {
        expenseData[t.category] = (expenseData[t.category] || 0) + t.amount;
      }
    });

    // Try to use OpenAI API for intelligent responses
    let response;
    try {
      response = await generateAIResponse(message, {
        totalIncome,
        totalExpenses,
        savings,
        expenseData,
        transactions: userTransactions
      });
    } catch (aiError) {
      console.error('AI API error, falling back to rule-based responses:', aiError.message);
      // Fallback to rule-based responses if AI API fails
      response = generateChatResponse(message, {
        totalIncome,
        totalExpenses,
        savings,
        expenseData,
        transactions: userTransactions
      });
    }

    res.json({ success: true, response });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// AI-powered chatbot response using Google Gemini API
async function generateAIResponse(message, data) {
  const { totalIncome, totalExpenses, savings, expenseData, transactions } = data;

  // Check if API key is configured
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your-gemini-api-key-here') {
    throw new Error('Gemini API key not configured');
  }

  // Prepare financial context for the AI
  const expenseBreakdown = Object.entries(expenseData)
    .map(([cat, amount]) => `${cat}: ₹${amount.toFixed(2)}`)
    .join(', ');

  const recentTransactions = transactions
    .slice(-5)
    .map(t => `${t.type} - ${t.category}: ₹${t.amount} on ${t.date}`)
    .join('; ');

  const systemPrompt = `You are a financial assistant. Be concise (2-3 sentences max).

User's Financial Data:
Income: ₹${totalIncome.toFixed(2)} | Expenses: ₹${totalExpenses.toFixed(2)} | Savings: ₹${savings.toFixed(2)}
${expenseBreakdown ? 'Spending: ' + expenseBreakdown : 'No expenses recorded'}

Rules:
- ONLY answer finance/budget questions
- For non-finance topics, say "I only help with financial matters"
- Give actionable advice based on their data
- Be supportive and concise`;

  const fullPrompt = `${systemPrompt}\n\nQ: ${message}\nA:`;

  try {
    // Build the API URL with the API key
    const apiUrl = `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`;
    
    // Try using built-in fetch first (Node 18+), fallback to https module
    let data;
    
    if (typeof fetch !== 'undefined') {
      // Use fetch if available (Node 18+)
      console.log('Using fetch API for Gemini request...');
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: fullPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
            topP: 0.8,
            topK: 40
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Gemini API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      data = await response.json();
      console.log('Gemini response received via fetch:', JSON.stringify(data).substring(0, 200));
    } else {
      // Fallback to https module for older Node versions
      console.log('Using https module for Gemini request...');
      data = await new Promise((resolve, reject) => {
        const postData = JSON.stringify({
          contents: [{
            parts: [{
              text: fullPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
            topP: 0.8,
            topK: 40
          }
        });

        const url = new URL(apiUrl);
        const options = {
          hostname: url.hostname,
          path: url.pathname + url.search,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
          }
        };

        const req = https.request(options, (res) => {
          let responseData = '';
          res.on('data', (chunk) => responseData += chunk);
          res.on('end', () => {
            try {
              const parsed = JSON.parse(responseData);
              if (res.statusCode !== 200) {
                reject(new Error(`Gemini API error: ${res.statusCode} - ${parsed.error?.message || 'Unknown error'}`));
              } else {
                resolve(parsed);
              }
            } catch (e) {
              reject(new Error('Failed to parse Gemini response'));
            }
          });
        });

        req.on('error', (e) => reject(e));
        req.write(postData);
        req.end();
      });
    }

    // Extract response from Gemini's response format
    if (data.candidates && data.candidates.length > 0) {
      const candidate = data.candidates[0];
      
      // Check if response was cut off due to token limit
      if (candidate.finishReason === 'MAX_TOKENS') {
        console.warn('Gemini response hit MAX_TOKENS limit. Consider reducing prompt size.');
      }
      
      // Check if content and parts exist
      if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
        const responseText = candidate.content.parts[0].text;
        return responseText.trim();
      } else if (candidate.finishReason === 'MAX_TOKENS') {
        // If MAX_TOKENS but no parts, prompt was too long
        throw new Error('Response was truncated due to token limit. The financial context or prompt is too long.');
      } else {
        console.error('Unexpected Gemini API response format:', JSON.stringify(data, null, 2));
        throw new Error('Unexpected response format from Gemini API. Response: ' + JSON.stringify(data));
      }
    } else {
      console.error('No candidates in Gemini API response:', JSON.stringify(data, null, 2));
      throw new Error('No response candidates from Gemini API');
    }
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw error;
  }
}

// Fallback rule-based chatbot response generator (used when AI API is not available)
function generateChatResponse(message, data) {
  const msg = message.toLowerCase();
  const { totalIncome, totalExpenses, savings, expenseData, transactions } = data;

  // Income queries
  if (msg.includes('income') || msg.includes('earning') || msg.includes('salary')) {
    if (totalIncome === 0) {
      return "You haven't recorded any income yet. Add your income transactions to track your earnings!";
    }
    return `Your total income is ₹${totalIncome.toFixed(2)}. Keep adding your income sources to get a complete picture.`;
  }

  // Expense queries
  if (msg.includes('expense') || msg.includes('spending') || msg.includes('spend')) {
    if (totalExpenses === 0) {
      return "You haven't recorded any expenses yet. Start tracking your expenses to better manage your finances!";
    }
    const sortedCategories = Object.entries(expenseData).sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCategories[0];
    
    return `Your total expenses are ₹${totalExpenses.toFixed(2)}. Your highest spending category is ${topCategory[0]} with ₹${topCategory[1].toFixed(2)}. Consider reviewing your spending in this category.`;
  }

  // Savings queries
  if (msg.includes('savings') || msg.includes('save') || msg.includes('saving')) {
    if (savings > 0) {
      const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : 0;
      return `Great job! You're saving ₹${savings.toFixed(2)}, which is ${savingsRate}% of your income. Keep up the good work!`;
    } else if (savings < 0) {
      return `You're spending ₹${Math.abs(savings).toFixed(2)} more than you earn. Consider reducing expenses or increasing income. Try to cut down on non-essential spending.`;
    } else {
      return "Your expenses equal your income. Try to save at least 20% of your income for better financial security.";
    }
  }

  // Budget queries
  if (msg.includes('budget') || msg.includes('limit')) {
    if (Object.keys(expenseData).length === 0) {
      return "You haven't set any budgets yet. Start by adding expenses and I'll help you analyze your spending patterns.";
    }
    const sorted = Object.entries(expenseData).sort((a, b) => b[1] - a[1]);
    let response = "Here's your spending by category:\n";
    sorted.forEach(([cat, amount]) => {
      response += `• ${cat}: ₹${amount.toFixed(2)}\n`;
    });
    return response;
  }

  // Tips queries
  if (msg.includes('tip') || msg.includes('advice') || msg.includes('help') || msg.includes('suggest')) {
    const tips = [];
    
    if (savings < 0) {
      tips.push("You're spending more than you earn. Prioritize essential expenses.");
    }
    
    if (Object.keys(expenseData).length > 0) {
      const sorted = Object.entries(expenseData).sort((a, b) => b[1] - a[1]);
      tips.push(`Focus on reducing spending in ${sorted[0][0]} category.`);
    }
    
    tips.push("Track all expenses daily to identify spending patterns.");
    tips.push("Set aside 20% of income for savings before spending.");
    tips.push("Review and cancel unused subscriptions to save money.");
    
    return "Here are some financial tips for you:\n" + tips.map(tip => `• ${tip}`).join('\n');
  }

  // Generic response
  if (transactions.length === 0) {
    return "Hello! I'm your AI Finance Assistant. Start by adding your income and expenses, and I'll help you manage your finances better. How can I help you today?";
  }

  return `Based on your financial data:
• Total Income: ₹${totalIncome.toFixed(2)}
• Total Expenses: ₹${totalExpenses.toFixed(2)}
• Net Savings: ₹${savings.toFixed(2)}

How can I help you improve your finances? Ask me about savings, budgeting, or expenses!`;
}

// ==================== STATS ENDPOINTS ====================

app.get('/api/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const transactions = await readTransactions();
    const userTransactions = transactions.filter(t => t.userId === userId);

    const totalIncome = userTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = userTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenseData = {};
    userTransactions.forEach(t => {
      if (t.type === 'expense') {
        expenseData[t.category] = (expenseData[t.category] || 0) + t.amount;
      }
    });

    res.json({
      success: true,
      stats: {
        totalIncome,
        totalExpenses,
        savings: totalIncome - totalExpenses,
        expenseByCategory: expenseData,
        transactionCount: userTransactions.length
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Expense Tracker API is ready!`);
  
  // Check if Gemini API key is configured
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your-gemini-api-key-here') {
    console.log(`\n⚠️  Google Gemini API key not configured!`);
    console.log(`   The chatbot will use rule-based responses as fallback.`);
    console.log(`   To enable AI-powered responses:`);
    console.log(`   1. Get your API key from: https://aistudio.google.com/app/apikey`);
    console.log(`   2. Set environment variable: GEMINI_API_KEY=your-key`);
    console.log(`   3. Or edit the GEMINI_API_KEY value in server.js\n`);
  } else {
    console.log(`\n✅ AI-powered chatbot is enabled with Google Gemini API\n`);
  }
  
  ensureDataDirectory();
});