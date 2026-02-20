export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const clientId = process.env.CF_ACCESS_CLIENT_ID;
  const clientSecret = process.env.CF_ACCESS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).json({
      error: 'Missing credentials',
      hasClientId: !!clientId,
      hasClientSecret: !!clientSecret
    });
  }

  const endpoint = req.query.endpoint || 'sensors/all';
  const url = `https://aquapi-db.workstation1606.dev/${endpoint}`;

  try {
    const response = await fetch(url, {
      headers: {
        'CF-Access-Client-Id': clientId,
        'CF-Access-Client-Secret': clientSecret,
        'Content-Type': 'application/json',
      },
    });

    const text = await response.text();

    if (!response.ok) {
      return res.status(502).json({
        error: `AquaPi returned ${response.status}`,
        statusCode: response.status,
        body: text.substring(0, 500)
      });
    }

    try {
      const data = JSON.parse(text);
      res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
      return res.status(200).json(data);
    } catch {
      return res.status(502).json({
        error: 'Response was not JSON',
        body: text.substring(0, 500)
      });
    }

  } catch (error) {
    return res.status(502).json({
      error: 'Fetch failed',
      message: error.message
    });
  }
}
