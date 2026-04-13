# Next Steps - Cosmic Reviews 2 Integration & Testing

Everything is ready. Here's exactly what to do next.

---

## STEP 1: Create Supabase Project (5 minutes)

1. Go to https://supabase.com/dashboard
2. Click **New Project**
3. Name: `cosmic-reviews-2`
4. Create a secure password
5. Choose your region
6. Click **Create project** and wait 2-3 minutes

---

## STEP 2: Get API Credentials (2 minutes)

When your Supabase project is ready:

1. Go to **Project Settings** → **API**
2. Copy these two values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **Anon Key** (long string starting with `eyJ...`)

3. Create file: `D:\COSMIC2\.env.local`

4. Paste:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/12345/abcdef/
VITE_GTM_ID=GTM-XXXXXX
VITE_META_PIXEL_ID=123456789
VITE_APP_ENV=development
```

⚠️ **Only the first two are required right now.** Leave others as-is (they're optional).

---

## STEP 3: Run Database Setup (10 minutes)

1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Open file: `D:\COSMIC2\supabase\migrations\001_create_partners_table.sql`
4. Copy the entire contents
5. Paste into Supabase SQL editor
6. Click **Run**
7. See success message ✓

**Repeat for files 002, 003, 004, 005 in order** (same process for each)

After all 5 are done:
- Go to **Tables** in Supabase
- Should see 5 tables: partners, clients, commissions, gamification, leads
- All tables should have RLS enabled (shown in table settings)

---

## STEP 4: Follow Integration Test Guide (45 minutes)

Open: `D:\COSMIC2\INTEGRATION_TEST_GUIDE.md`

Follow the guide step-by-step. It will:

1. Create test data in Supabase
2. Test landing page form submission
3. Test partner sign up/login
4. Test dashboard data loading
5. Test all 8 sections of the portal
6. Verify authentication works
7. Check for any errors

**Success = All items checked in "Sign-Off Checklist"**

---

## What You'll Verify

After following the integration test guide:

✅ Landing page form → saves to Supabase  
✅ Partner signup → creates auth user + database record  
✅ Partner login → JWT token stored  
✅ Dashboard → loads real data from database  
✅ Clients list → shows partner's clients  
✅ Commissions → displays correctly  
✅ Leaderboard → shows rankings  
✅ Add Client → creates new client in database  
✅ Logout → clears session  
✅ No console errors  

---

## Troubleshooting During Integration Testing

**"Environment variables not loading?"**
- Verify `.env.local` exists in project root: `D:\COSMIC2\.env.local`
- Hard refresh browser: **Ctrl+Shift+R**

**"CORS error or Failed to fetch?"**
- Check Supabase URL is correct (should be https://)
- Verify Supabase project is running (not paused)

**"Permission denied when loading dashboard?"**
- Verify you're logged in with email that has partner record in database
- Check RLS policies in Supabase SQL Editor for clients table

**"Form submission fails silently?"**
- Open browser console: **F12** → **Console** tab
- Look for error messages
- Check Network tab to see if POST request went through

---

## After Integration Testing Passes

Once all integration tests pass:

1. **Optional: Zapier Webhook** (for WhatsApp bot)
   - Create Zapier account
   - Set up webhook
   - Add URL to `.env.local`

2. **Optional: Google Tag Manager & Meta Pixel**
   - Set up GTM container
   - Set up Meta Pixel
   - Add IDs to `.env.local`

3. **Deployment** (when ready)
   - See `DEPLOYMENT_CHECKLIST.md` for Netlify setup
   - Upload environment variables to Netlify
   - Deploy and test

---

## Timeline

- **Step 1-2**: 10 minutes
- **Step 3**: 10 minutes
- **Step 4**: 45 minutes
- **Total**: ~1 hour

---

## Key Files to Reference

| File | Use Case |
|------|----------|
| `INTEGRATION_TEST_GUIDE.md` | Start here after Supabase setup |
| `SUPABASE_SETUP.md` | Detailed database troubleshooting |
| `QUICK_START.md` | Quick reference for API calls |
| `DEPLOYMENT_CHECKLIST.md` | When ready to deploy to Netlify |

---

## Questions?

- **Database issues**: See SUPABASE_SETUP.md → Troubleshooting
- **Integration issues**: See INTEGRATION_GUIDE.md → Troubleshooting
- **General help**: See QUICK_START.md → Troubleshooting

---

## Ready? Start with STEP 1 above →
