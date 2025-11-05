// Quick test to see Gemini response format
const https = require('https');

const GEMINI_API_KEY = 'AIzaSyDo74zbZ2K6cSN1FkSkMDDILUA6jropOV0';

const postData = JSON.stringify({
  contents: [{
    parts: [{
      text: 'Say hello in one sentence.'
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

console.log('Testing Gemini API response format...\n');

const req = https.request(options, (res) => {
  let responseData = '';
  
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  
  res.on('end', () => {
    try {
      const data = JSON.parse(responseData);
      console.log('Full Response:');
      console.log(JSON.stringify(data, null, 2));
      
      console.log('\n\nExtracting text...');
      if (data.candidates) {
        console.log('Has candidates:', data.candidates.length);
        if (data.candidates[0]) {
          console.log('First candidate:', JSON.stringify(data.candidates[0], null, 2));
        }
      }
    } catch (e) {
      console.log('Error:', e.message);
      console.log('Raw response:', responseData);
    }
  });
});

req.on('error', (e) => {
  console.log('Network Error:', e.message);
});

req.write(postData);
req.end();
