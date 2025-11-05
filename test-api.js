// Test script to verify Google Gemini API key configuration
// Run with: node test-api.js

const https = require('https');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'your-gemini-api-key-here';

console.log('🔍 Testing Google Gemini API Configuration...\n');

if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your-gemini-api-key-here') {
  console.log('❌ Error: Google Gemini API key not configured!');
  console.log('\nPlease set your API key:');
  console.log('  Windows PowerShell: $env:GEMINI_API_KEY="your-key"');
  console.log('  Windows CMD: set GEMINI_API_KEY=your-key');
  console.log('  Linux/Mac: export GEMINI_API_KEY="your-key"');
  console.log('\nGet your API key from: https://aistudio.google.com/app/apikey\n');
  process.exit(1);
}

console.log('✓ API key found');
console.log(`  Key: ${GEMINI_API_KEY.substring(0, 10)}...${GEMINI_API_KEY.substring(GEMINI_API_KEY.length - 4)}\n`);

// Test API call
const postData = JSON.stringify({
  contents: [{
    parts: [{
      text: 'Say "API test successful!" if you can read this.'
    }]
  }],
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 50
  }
});

const options = {
  hostname: 'generativelanguage.googleapis.com',
  path: `/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🌐 Making test API call to Google Gemini...\n');

const req = https.request(options, (res) => {
  let responseData = '';
  
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  
  res.on('end', () => {
    try {
      const data = JSON.parse(responseData);
      
      if (res.statusCode === 200) {
        console.log('✅ SUCCESS! API is working correctly!\n');
        
        // Extract response from Gemini format
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
          const responseText = data.candidates[0].content.parts[0].text;
          console.log('Response:', responseText);
        } else {
          console.log('Response received but format unexpected:', JSON.stringify(data, null, 2));
        }
        
        console.log('\n🎉 Your chatbot is ready to use with AI-powered responses!');
        console.log('   Start your server with: npm start\n');
      } else {
        console.log('❌ API Error:', res.statusCode);
        console.log('Message:', data.error?.message || 'Unknown error');
        
        if (res.statusCode === 400) {
          console.log('\n💡 Your API key appears to be invalid.');
          console.log('   Get a new key at: https://aistudio.google.com/app/apikey\n');
        } else if (res.statusCode === 403) {
          console.log('\n💡 API key is invalid or access is denied.');
          console.log('   Verify your key at: https://aistudio.google.com/app/apikey\n');
        } else if (res.statusCode === 429) {
          console.log('\n💡 Rate limit exceeded or quota exceeded.');
          console.log('   Check your usage at: https://aistudio.google.com/\n');
        }
      }
    } catch (e) {
      console.log('❌ Failed to parse response:', e.message);
      console.log('Raw response:', responseData);
    }
  });
});

req.on('error', (e) => {
  console.log('❌ Network Error:', e.message);
  console.log('\n💡 Please check your internet connection.\n');
});

req.write(postData);
req.end();
