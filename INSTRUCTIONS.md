# BCE Dashboard — Wiring Real Sensor Data

## What These Files Do

1. **api/sensors.js** — A small server function that runs on Vercel (not in the browser). 
   It receives requests from your dashboard, adds the Cloudflare Access secrets, 
   fetches data from your Pi, and sends it back. Your secrets never reach the visitor's browser.

2. **src/app/utils/apiClient.ts** — Replaces the fake data generator. 
   Calls the proxy above, transforms the API response into the format your charts understand.
   Also keeps the old fake-data generator as a fallback for Lab Analysis and Environmental sections.

3. **src/app/App.tsx** — Updated main page. 
   The 5 Real-Time Sensor charts (pH, Temp, ORP, Ammonia, Salinity) now use real data.
   Lab Analysis and Environmental sections still show sample data (no API for those yet).
   Shows a green "LIVE" dot when connected, yellow "OFFLINE" when the API is unreachable.
   Auto-refreshes every 60 seconds.


## Steps (All Clicks, No Terminal)

### Step 1: Copy Files Into Your Local Repo

Open File Explorer to your BCE_Dashboard folder (the one GitHub Desktop watches):
   C:\Users\MGarrido\OneDrive - Brown and Caldwell\WATER\DSS_DT\ReefDigitalTwin\
   Dashboard_FIGMA_VERCEL\Environmental Monitoring Dashboard\BCE_Dashboard

- Create a new folder called "api" at the root level (next to src, package.json, etc.)
- Put "sensors.js" inside it
- Put "apiClient.ts" inside src\app\utils\ (next to the existing dataGenerator.ts)
- Replace the existing "App.tsx" in src\app\ with the new one


### Step 2: Commit and Push via GitHub Desktop

1. Open GitHub Desktop — it should show the changed/new files
2. Type "Wire real sensor data" in the Summary box
3. Click "Commit to main"
4. Click "Push origin"


### Step 3: Add Secrets in Vercel (2 minutes)

1. Go to vercel.com → your BCE_Dashboard project → Settings → Environment Variables
2. Add these two variables:

   Name: CF_ACCESS_CLIENT_ID
   Value: a2fa58ac4f021069e0720892b6a53e74.access

   Name: CF_ACCESS_CLIENT_SECRET
   Value: 45b7a186f08ad41915c74617c811c9450c9cfd7d02f4545e761d6a3394213404

3. Click Save for each one
4. Go to Deployments → click the three dots on the latest deployment → Redeploy


### Step 4: Check It Works

Open your dashboard URL (bce-dashboard-lac.vercel.app).
- You should see a green "LIVE" dot next to the title
- The 5 Real-Time Sensor charts should show your actual reef tank data
- The header cards (TEMP, pH, ORP) should show real current values
- Lab Analysis and Environmental will still show "Sample data" (that's expected)


## If Something Goes Wrong

- Dashboard shows "OFFLINE" with yellow dot → The fallback fake data appears automatically.
  Check: Is your Pi online? Are the Vercel environment variables set correctly?
  
- Charts are empty → The API might be returning data in a different format than expected.
  Open your browser console (F12 → Console tab) to see error messages.

- Vercel deploy fails → The api/sensors.js file might be in the wrong location.
  It MUST be at the root level: BCE_Dashboard/api/sensors.js (not inside src/).
