// Vercel Serverless Function - Proxies requests to AquaPi API
// This runs on Vercel's servers, NOT in the browser.
// The Cloudflare Access secrets stay here, invisible to visitors.

export default async function handler(req, res) {
  // Allow requests from the dashboard
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  
  // Read secrets from Vercel environment variables
  const clientId = process.env.CF_ACCESS_CLIENT_ID;
  const clientSecret = process.env.CF_ACCESS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).json({ 
      error: 'Missing Cloudflare Access credentials. Add CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET in Vercel dashboard.' 
    });
  }

  // Which AquaPi endpoint to call
  const endpoint = req.query.endpoint || 'sensors/all';
  const baseUrl = 'https://aquapi-db.workstation1606.dev';
  const url = `${baseUrl}/${endpoint}`;

  try {
    const response = await fetch(url, {
      headers: {
        'CF-Access-Client-Id': clientId,
        'CF-Access-Client-Secret': clientSecret,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `AquaPi API returned ${response.status}` 
      });
    }

    const data = await response.json();
    
    // Cache for 60 seconds so we don't hammer the Pi
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
    return res.status(200).json(data);
    
  } catch (error) {
    console.error('Proxy error:', error);
    return res.status(502).json({ 
      error: 'Failed to reach AquaPi API. Is the Pi online?' 
    });
  }
}
