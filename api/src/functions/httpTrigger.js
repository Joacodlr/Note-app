import { app } from '@azure/functions';

app.http('httpTrigger', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    // Add manual CORS headers
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    // Handle preflight OPTIONS request (browser CORS check)
    if (request.method === 'OPTIONS') {
      return { status: 204, headers };
    }

    // Regular function behavior
    const name = request.query.get('name') || (await request.text()) || 'world';
    return {
      headers,
      body: `✅ Hello, ${name}! This Function now allows CORS.`
    };
  }
});