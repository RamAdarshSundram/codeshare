# CodeShare

A minimal clone of textb.org-style text sharing, but instead of a guessable URL/id,
text is protected by a randomly generated 6-digit code.

## How it works
- Someone pastes text and clicks "Generate code" -> gets a 6-digit code.
- They share that code (not a link) with the other person.
- The other person enters the code on the "Access" tab to read the text.
- Wrong/unknown codes are rejected.
- Optional "Delete this text now" button burns the entry after reading.

## Storage
The app auto-detects its storage backend:
- **Locally**, with no env vars set, it uses a `data.json` file (fine for testing).
- **In production**, set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
  (free at upstash.com) so data survives restarts/deploys. Render's free tier wipes
  its filesystem on every restart, so Redis is required for a real public deployment.

## Run locally
```
cd codeshare
npm install
npm start
```
Then open http://localhost:3000

## Deploy to Render (free)

1. **Create an Upstash Redis database** (free tier):
   - Go to https://upstash.com -> sign up -> Create Database.
   - Choose the region closest to where you'll deploy on Render.
   - On the database page, find the REST API section and copy:
     - `UPSTASH_REDIS_REST_URL`
     - `UPSTASH_REDIS_REST_TOKEN`

2. **Push this project to GitHub**:
   ```
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/<your-username>/codeshare.git
   git push -u origin main
   ```

3. **Create the Web Service on Render**:
   - Go to https://render.com -> New -> Web Service -> connect your GitHub repo.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free

4. **Add environment variables** on the Render service (Settings -> Environment):
   - `UPSTASH_REDIS_REST_URL` = (from step 1)
   - `UPSTASH_REDIS_REST_TOKEN` = (from step 1)

5. **Deploy.** Render builds and gives you a public URL like
   `https://codeshare-xxxx.onrender.com`. Anyone can now visit it, generate codes,
   and share text.

6. **(Optional) Custom domain**: Render service -> Settings -> Custom Domains ->
   add your domain and update the CNAME record at your DNS provider.

## Notes
- Codes are 6-digit numeric (1,000,000 possible codes), generated per text.
- Free Render instances sleep after 15 min of inactivity; the first request after
  that takes a few extra seconds to wake up. This doesn't affect stored data since
  Redis is separate from the app's filesystem.
- Not yet included, easy to add if you want:
  - Code expiry (auto-delete after N hours)
  - Rate-limiting on `/api/access` to prevent brute-forcing codes
  - Longer/alphanumeric codes for a bigger keyspace
