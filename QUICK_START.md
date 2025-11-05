# 🚀 Quick Start Guide - AI Chatbot

## For Windows PowerShell Users (Recommended)

### Step 1: Install Dependencies
```powershell
npm install
```

### Step 2: Set Up AI (Optional but Recommended)

**Get Your API Key:**
1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key (starts with `AIza...`)

**Configure It:**
```powershell
# Set the API key for this session
$env:GEMINI_API_KEY="AIza-your-actual-api-key-here"

# Test if it works
node test-api.js
```

### Step 3: Start the Server
```powershell
npm start
```

### Step 4: Open the App
- Open `income.html` in your web browser
- Or visit: http://localhost:3000/income.html

---

## Alternative: Without AI (Uses Basic Responses)

Just run:
```powershell
npm start
```
The chatbot will still work with rule-based responses!

---

## Testing the Chatbot

Once the app is running, try asking:

**Finance Questions (AI will answer intelligently):**
- "How much am I spending on food?"
- "What's my total savings?"
- "Give me tips to save money"
- "Am I overspending this month?"
- "What's my biggest expense category?"

**Non-Finance Questions (AI will redirect):**
- "What's the weather?" → AI reminds you it's a finance assistant
- Any non-finance question → Politely redirected

---

## Troubleshooting

### ❌ "API key not configured" message
**Solution:** Set the environment variable:
```powershell
$env:GEMINI_API_KEY="your-key-here"
npm start
```

### ❌ "Cannot connect to server"
**Solution:** Make sure the backend is running:
```powershell
npm start
```

### ❌ Chatbot gives generic responses
**Solution:** Check if AI is enabled. You should see:
```
✅ AI-powered chatbot is enabled with Google Gemini API
```

If you see:
```
⚠️  Google Gemini API key not configured!
```
Then set your API key.

---

## What Each File Does

- **server.js** - Backend server with AI integration
- **income.html** - Frontend application
- **test-api.js** - Test your API key
- **CHATBOT_SETUP.md** - Detailed setup guide
- **README.md** - Complete documentation
- **.env.example** - Environment variable template

---

## Cost Information

**With Google Gemini API:**
- **FREE tier available!** Up to 15 requests per minute
- Gemini 1.5 Flash is free for moderate usage
- Extremely cost-effective for personal projects

**Without API (Fallback):**
- Completely FREE
- Basic rule-based responses
- No AI features

---

## Need More Help?

1. **Detailed Guide:** Read `CHATBOT_SETUP.md`
2. **Test Your Setup:** Run `node test-api.js`
3. **Check Server Logs:** Look at terminal output when running `npm start`

---

## Windows CMD Users

Use these commands instead:
```cmd
REM Set API key
set GEMINI_API_KEY=AIza-your-key-here

REM Test
node test-api.js

REM Start server
npm start
```

---

## Mac/Linux Users

Use these commands instead:
```bash
# Set API key
export GEMINI_API_KEY="AIza-your-key-here"

# Test
node test-api.js

# Start server
npm start
```

---

**That's it! Happy expense tracking! 💰📊**
