# AI-Powered Website Analyzer SaaS

A full-stack MVP for an SEO + Performance + AI Insights platform.

## Features implemented
1. **Frontend**: Vite + React + Tailwind + React Router. Includes Landing Page, Analyze loading state, and a beautiful premium Report Dashboard with score cards, AI Action Plan, and exact fix snippets.
2. **Backend Architecture**: Node + Express setup with structured controllers and routes.
3. **Puppeteer Crawler API**: Automatically visits any URL and extracts title, meta, headings, images, and links (`src/services/crawlerService.js`).
4. **PageSpeed Insights**: Integrated Google PageSpeed APIs for LCP, CLS, FID (`src/services/pagespeedService.js`).
5. **Gemini AI Engine**: Fully built out prompt instructions to parse raw crawl data and return a strictly typed JSON using `gemini-2.5-flash` (`src/services/aiService.js`). Includes a smart fallback to mock data if no API key is provided!

## Setup Instructions

### 1. Database (MongoDB)
When you have your MongoDB cluster ready:
1. Go to `server/.env` and add: `MONGODB_URI=your_atlas_connection_string`
2. Open `server/src/index.js` and uncomment line `5` (`// connectDB();`) to enable Mongoose.

### 2. API Keys
In `server/.env`, provide your keys:
- `GEMINI_API_KEY`: Get this from Google AI Studio. **Crucial for real AI insights.** (Right now it uses realistic mocked responses if the key is missing).
- `PAGESPEED_API_KEY`: Optional, get from Google Cloud Console.

### 3. Running the App

**Backend:**
```bash
cd server
npm run dev # or: "node src/index.js"
```
Starts backend on port `5000`.

**Frontend:**
```bash
cd client
npm run dev
```
Starts frontend on port `5173`. Open `http://localhost:5173` in your browser.

## Next Steps
- Add the Authentication UI and JWT logic (The Mongoose user schemas are already created in `server/src/models/User.js`).
- Complete the "Download PDF" logic (we can use `html2canvas` and `jsPDF` for this in `ReportPage.jsx`).
