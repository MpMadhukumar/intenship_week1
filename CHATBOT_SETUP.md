# AI Chatbot Setup Guide

## Overview
The expense tracker now includes an AI-powered chatbot that provides intelligent financial advice based on your actual income and expenses data!

## Features

### 🤖 AI-Powered Responses (with API Key)
- **Smart & Context-Aware**: The chatbot understands your financial situation
- **Personalized Advice**: Get recommendations based on YOUR data
- **Finance-Focused**: Only answers finance-related questions
- **Natural Conversations**: Ask questions naturally, get helpful answers

### 📋 Fallback Mode (without API Key)
- Basic rule-based responses
- Still provides helpful financial statistics
- Works offline without any setup

## How to Enable AI Features

### Step 1: Get Your OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign up or log in to your OpenAI account
3. Create a new API key
4. Copy the key (starts with `sk-...`)

### Step 2: Configure the API Key

**For Windows PowerShell:**
```powershell
$env:OPENAI_API_KEY="sk-your-actual-key-here"
npm start
```

**For Windows Command Prompt:**
```cmd
set OPENAI_API_KEY=sk-your-actual-key-here
npm start
```

**For Linux/Mac:**
```bash
export OPENAI_API_KEY="sk-your-actual-key-here"
npm start
```

**Alternative - Edit server.js:**
Open `server.js` and find this line (around line 11):
```javascript
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'your-api-key-here';
```

Replace it with:
```javascript
const OPENAI_API_KEY = 'sk-your-actual-key-here';
```

### Step 3: Start the Server
```bash
npm start
```

You should see: ✅ AI-powered chatbot is enabled with OpenAI API

## Usage Examples

### Finance-Related Questions (AI will answer):
- "How much am I saving?"
- "What's my biggest expense category?"
- "Give me tips to save more money"
- "How can I reduce my food expenses?"
- "Am I spending too much?"
- "What's my monthly budget looking like?"

### Non-Finance Questions (AI will redirect):
- "What's the weather today?" → AI will politely redirect to finance topics
- "Tell me a joke" → AI will remind you it's a financial assistant
- "Who won the game?" → AI will suggest asking about your finances instead

## What Data Does the Chatbot Access?

The chatbot has access to:
- Your total income
- Your total expenses
- Net savings
- Expense breakdown by category
- Recent transactions (last 5)

**Privacy Note**: Your data is only sent to OpenAI's API when you ask a question. No data is stored by OpenAI after processing.

## Cost Information

- OpenAI API uses a pay-as-you-go model
- Each chatbot message costs approximately $0.001-0.002
- Your first $5 of usage is typically free for new accounts
- Monitor your usage at: https://platform.openai.com/usage

## Troubleshooting

### "API key not configured" message
- Make sure you've set the `OPENAI_API_KEY` environment variable or edited `server.js`
- Restart the server after setting the environment variable

### "OpenAI API error" in responses
- Check that your API key is valid
- Verify you have credit available in your OpenAI account
- Check your internet connection
- The chatbot will automatically fallback to rule-based responses

### Chatbot gives generic responses
- If the API key is not configured, it uses fallback mode
- Check the server console for the "✅ AI-powered chatbot is enabled" message

## Benefits of AI-Powered Chatbot

1. **Intelligent Analysis**: Understands context and provides smart insights
2. **Natural Language**: Ask questions however you want
3. **Personalized**: Advice based on YOUR financial data
4. **Focused**: Only answers finance-related questions
5. **Helpful**: Provides actionable tips and recommendations

## Without API Key (Fallback Mode)

The chatbot still works without an API key using pre-programmed rules:
- ✅ Provides basic financial statistics
- ✅ Shows expense breakdowns
- ✅ Gives general financial tips
- ❌ Cannot understand complex questions
- ❌ Limited conversational ability
- ❌ Cannot provide personalized analysis

## Need Help?

If you encounter any issues:
1. Check the server console for error messages
2. Verify your API key is correctly set
3. Make sure the backend server is running
4. Check that you have an internet connection

Happy tracking! 💰📊
