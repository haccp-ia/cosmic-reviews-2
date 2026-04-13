# Integration Test Guide - Cosmic Reviews 2

Step-by-step guide to set up Supabase and verify the entire system works end-to-end.

---

## Part 1: Supabase Project Setup

### Step 1.1: Create Supabase Project
1. Go to https://supabase.com/dashboard
2. Click **New Project**
3. Name: `cosmic-reviews-2`
4. Database Password: Create strong password (save it!)
5. Region: Choose closest to your location
6. Click **Create new project** and wait 2-3 minutes

### Step 1.2: Get API Credentials
Once project is ready:
1. Go to **Project Settings** → **API**
2. Copy these values to `.env.local`:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Anon Key** (public key) → `VITE_SUPABASE_ANON_KEY`

Example `.env.local`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/12345/abcdef/
VITE_GTM_ID=GTM-XXXXXX
VITE_META_PIXEL_ID=123456789
VITE_APP_ENV=development
```

### Step 1.3: Run Database Migrations

1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Open `supabase/migrations/001_create_partners_table.sql`
4. Copy entire content into SQL editor
5. Click **Run** and verify success ✓
6. Repeat for migrations 002, 003, 004, 005 **in order**

**After all migrations:**
- Go to **Tables** → Should see 5 tables: partners, clients, commissions, gamification, leads
- Click each table → Verify columns match schema
- Go to **Authentication** → RLS should be enabled on all tables

### Step 1.4: Configure Authentication URLs

1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL**: `http://localhost:3000`
3. Add **Redirect URLs**:
   ```
   http://localhost:3000/partner-portal.html
   http://localhost:3000/
   http://localhost:3000/index.html
   ```
4. Click **Save**

---

## Part 2: Create Test Data

### Step 2.1: Create Test Partner
In Supabase **SQL Editor**, run:
```sql
INSERT INTO partners (email, name, city, company, tier, commission_rate)
VALUES (
  'test@example.com',
  'Test Partner',
  'San Francisco',
  'Test Company',
  'Growth',
  10
);
```

Check ✓ in **Table Editor** → partners → New row appears

### Step 2.2: Create Test Client for Partner
```sql
INSERT INTO clients (partner_id, name, email, plan, status, activation_date, city, commission_monthly)
VALUES (
  (SELECT id FROM partners WHERE email = 'test@example.com' LIMIT 1),
  'Test Client',
  'client@example.com',
  'Starter',
  'active',
  NOW(),
  'New York',
  500
);
```

Check ✓ in **Table Editor** → clients → New row appears

### Step 2.3: Create Test Commission
```sql
INSERT INTO commissions (client_id, partner_id, amount, month, type, status)
VALUES (
  (SELECT id FROM clients WHERE email = 'client@example.com' LIMIT 1),
  (SELECT id FROM partners WHERE email = 'test@example.com' LIMIT 1),
  500,
  to_char(CURRENT_DATE, 'YYYY-MM'),
  'Recurring',
  'pending'
);
```

Check ✓ in **Table Editor** → commissions → New row appears

### Step 2.4: Create Leaderboard Entry
```sql
INSERT INTO gamification (partner_id, rank, total_commission, client_count, badges)
VALUES (
  (SELECT id FROM partners WHERE email = 'test@example.com' LIMIT 1),
  1,
  500,
  1,
  ARRAY['Early Adopter']
);
```

Check ✓ in **Table Editor** → gamification → New row appears

---

## Part 3: Test Landing Page

### Step 3.1: Open Landing Page
1. Open `public/index.html` in browser
2. Verify sections load:
   - Navigation header with logo
   - Hero section visible
   - Pricing table shows
   - Feature cards display
   - Lead capture form visible

Check browser console (**F12** → Console) for **NO RED ERRORS**

### Step 3.2: Test Lead Form Submission
1. Fill out lead form:
   - Email: `lead@example.com`
   - Company: `Test Corp`
   - Phone: `+1-555-1234`
   - Check WhatsApp checkbox
2. Click **Submit**
3. Look for success message (or check console for response)

**Verify in Supabase:**
- Go to **Table Editor** → **leads**
- Should see new row with your email, company, phone
- Status should be 'new'

Check ✓ if data appears in table

### Step 3.3: Check Environment Variables Are Loading
In browser console (**F12**), run:
```javascript
console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET' : 'MISSING');
```

**Expected output:**
```
VITE_SUPABASE_URL: https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY: SET
```

If showing `undefined`, `.env.local` is not being read. Check:
- File exists in project root: `D:\COSMIC2\.env.local`
- Contains all VITE_* variables
- Reload browser page (**Ctrl+Shift+R** hard refresh)

---

## Part 4: Test Partner Portal

### Step 4.1: Access Portal (Not Authenticated)
1. Open `public/partner-portal.html` in browser
2. Should redirect to login page
3. See **Sign In** form and **Sign Up** link

Check ✓ if login page shows

### Step 4.2: Test Sign Up Flow
1. Click **Sign Up**
2. Fill form:
   - Email: `testpartner@example.com`
   - Password: `SecurePass123!`
   - Name: `Test Partner New`
   - City: `Boston`
   - Company: `New Company`
3. Click **Sign Up**
4. Should redirect to dashboard or show success

**Verify in Supabase:**
- Go to **Authentication** → **Users**
- Should see new user: `testpartner@example.com`
- Go to **Table Editor** → **partners**
- Should see new partner row with matching email

Check ✓ if user and partner appear in database

### Step 4.3: Test Login with Test Account
1. Go back to partner portal
2. Should show login form (or may be logged in already)
3. Sign Out if needed
4. Login with: `test@example.com` / (password you use for test account)

**Note:** If you created test partner via SQL (Step 2.1), no password exists. Either:
- Use `testpartner@example.com` (created via sign up in 4.2)
- Or go to Supabase **Authentication** → click test@example.com → **Reset Password** → set new password

### Step 4.4: Verify Dashboard Loads
After successful login, dashboard should show:
- Partner name and tier (top left or sidebar)
- Overview stats:
  - ✓ "Total Clients": Should show 1 (from test data)
  - ✓ "Active Clients": Should show 1
  - ✓ "Total Revenue": Should show €500.00 (or similar)

Check ✓ if all stats appear

### Step 4.5: Verify Clients List
1. Look for **Clients** section
2. Should show table with columns: Name, Plan, Status, Start Date, End Date, City, Commission, Actions
3. Test Client should appear in table
4. Click **View** button - should show client details in alert

Check ✓ if table loads and client appears

### Step 4.6: Verify Commissions
1. Look for **Commissions** section
2. Summary card should show "This Month": €500.00 (from test data)
3. 12-Month chart should show bars
4. Detailed commissions table should list commission entries

Check ✓ if commission data appears

### Step 4.7: Verify Leaderboard
1. Look for **Leaderboard** section
2. Should show "Your Position" with rank
3. Table should show top 10 partners ranked
4. Your test partner should be highlighted
5. Should see rank, commission, client count, badges

Check ✓ if leaderboard shows ranking

### Step 4.8: Test Add Client Flow
1. Click **+ Add Client** button
2. Fill form:
   - Client Name: `New Test Client`
   - Email: `newclient@example.com`
   - Plan: Select a plan
   - Start Date: Today
   - City: `Chicago`
3. Click **Submit**
4. Should see success message
5. Dashboard should reload and show new client

**Verify in Supabase:**
- Go to **Table Editor** → **clients**
- Should see new client row
- partner_id should match your partner's id

Check ✓ if new client appears in database and dashboard

### Step 4.9: Verify Session Persistence
1. Dashboard is loaded and shows data
2. Refresh page (**F5**)
3. Should remain logged in and dashboard should reload with same data
4. Check localStorage (**F12** → Application → Storage → Local Storage):
   - Should see `sb-auth-token` and `sb-user-data` keys

Check ✓ if session persists after refresh

### Step 4.10: Test Logout
1. Click **Logout** button (in partner info sidebar)
2. Confirm logout dialog
3. Should redirect to login page
4. Try accessing partner-portal.html directly → should redirect to login

**Verify in localStorage:**
- `sb-auth-token` and `sb-user-data` should be removed

Check ✓ if logout clears session

---

## Part 5: Test Authentication Module

### Step 5.1: Verify Auth Module Methods
In browser console (**F12**), test:

```javascript
// Check if AuthManager is loaded
console.log('AuthManager:', typeof window.AuthManager);

// Check if SupabaseClient is loaded
console.log('SupabaseClient:', typeof window.SupabaseClient);

// Get current session
const auth = new window.AuthManager();
console.log('User:', auth.getUser());
console.log('Token exists:', !!auth.getToken());
```

Expected output (when logged in):
```
AuthManager: function
SupabaseClient: function
User: {email: 'test@example.com', ...}
Token exists: true
```

Check ✓ if modules are loaded

### Step 5.2: Verify Token Refresh
```javascript
const auth = new window.AuthManager();
const oldToken = auth.getToken();
// Wait a moment
setTimeout(() => {
  const newToken = auth.getToken();
  console.log('Tokens match:', oldToken === newToken);
}, 1000);
```

Tokens should match (refresh only happens if expired)

Check ✓ if no errors occur

---

## Part 6: Test API Client

### Step 6.1: Verify API Methods
In browser console (**F12**), test (when logged in):

```javascript
const api = new window.SupabaseClient();
const token = window.AuthManager.getAuthToken();
console.log('Token:', token ? 'EXISTS' : 'MISSING');
console.log('API Methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(api)).filter(m => !m.startsWith('_')));
```

Should list: createLead, getPartner, getPartnerClients, getLeaderboard, etc.

Check ✓ if methods list appears

### Step 6.2: Test Get Partner Call
```javascript
const api = new window.SupabaseClient();
const token = window.AuthManager.getAuthToken();
const partnerId = 'YOUR_PARTNER_ID'; // Get from dashboard or check localStorage

api.getPartner(partnerId, token).then(result => {
  console.log('Result:', result);
  if (result.data) console.log('✓ Partner data:', result.data[0].name);
  if (result.error) console.log('✗ Error:', result.error);
});
```

Expected: Should return partner object with name, email, tier, etc.

Check ✓ if data returns without errors

### Step 6.3: Test Get Partner Clients Call
```javascript
api.getPartnerClients(partnerId, token).then(result => {
  console.log('Result:', result);
  if (result.data) console.log('✓ Clients count:', result.data.length);
  if (result.error) console.log('✗ Error:', result.error);
});
```

Expected: Should return array of client objects

Check ✓ if clients array returns

### Step 6.4: Test Get Leaderboard Call
```javascript
api.getLeaderboard(token).then(result => {
  console.log('Result:', result);
  if (result.data) console.log('✓ Leaderboard entries:', result.data.length);
  if (result.error) console.log('✗ Error:', result.error);
});
```

Expected: Should return array of ranked partners

Check ✓ if leaderboard data returns

---

## Part 7: Check for Errors

### Step 7.1: Browser Console Check
1. Open any page (landing or portal)
2. Press **F12** → **Console** tab
3. Look for red error messages

**Common errors & fixes:**

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot read property 'env' of undefined` | import.meta.env not available | Check import.meta syntax, may need Vite setup |
| `VITE_SUPABASE_URL is not set` | Missing environment variable | Add to .env.local, hard refresh |
| `CORS error` / `Failed to fetch` | Supabase URL wrong or CORS not configured | Verify URL is correct HTTPS, check Supabase CORS |
| `TypeError: Cannot read property 'signUp' of undefined` | AuthManager not loading | Verify auth.js script is loaded before portal.js |
| `Permission denied` when querying | RLS policy blocking | Check JWT email matches partner email in database |

Check ✓ if console shows no red errors

### Step 7.2: Network Tab Check
1. Press **F12** → **Network** tab
2. Reload page
3. Look at requests to `supabase.co`:
   - Should see GET/POST to `/rest/v1/...` endpoints
   - Status should be 200 (success) or 403 (permission denied - check RLS)

Check ✓ if requests to Supabase are succeeding

### Step 7.3: Storage Check (localStorage)
1. Press **F12** → **Application** → **Local Storage**
2. When logged in, should see:
   - `sb-auth-token`: JWT token (long string)
   - `sb-user-data`: User object (JSON)

Check ✓ if tokens are stored

---

## Part 8: Sign-Off Checklist

### Testing Complete - Mark All ✓

**Landing Page:**
- [ ] Loads without errors
- [ ] Form submits to Supabase
- [ ] Data appears in leads table
- [ ] Environment variables load correctly

**Partner Portal:**
- [ ] Redirects to login when not authenticated
- [ ] Sign up creates new partner
- [ ] Login works with test account
- [ ] Dashboard loads partner data
- [ ] Clients list displays correctly
- [ ] Commission data shows
- [ ] Leaderboard displays ranking
- [ ] Add client form works
- [ ] Logout clears session

**Authentication:**
- [ ] AuthManager loads and methods work
- [ ] JWT token stored in localStorage
- [ ] Session persists on page refresh
- [ ] Token refresh works (when token expires)

**API Client:**
- [ ] SupabaseClient loads
- [ ] getPartner() returns data
- [ ] getPartnerClients() returns data
- [ ] getLeaderboard() returns data
- [ ] Error handling works

**Browser Health:**
- [ ] No red errors in console
- [ ] Network requests to Supabase succeed (200 status)
- [ ] localStorage shows tokens when logged in

---

## Part 9: Troubleshooting

### Issue: ".env.local not being read"
**Check:**
1. File location: `D:\COSMIC2\.env.local` (in project root)
2. File contains VITE_* variables
3. Browser hard refresh: **Ctrl+Shift+R** (not just F5)
4. If using build tool (Vite), ensure dev server is running

**Fix:** Restart dev server / hard refresh browser

### Issue: "CORS error when submitting form"
**Check:**
1. Supabase URL is correct (`https://xxxxx.supabase.co`)
2. Not using `localhost` in Supabase URL
3. Supabase project is running (not paused)

**Fix:** Verify URL in .env.local, check Supabase project status

### Issue: "Permission denied" when loading dashboard
**Check:**
1. JWT token is being sent (check Network tab → Authorization header)
2. Partner email in database matches JWT email claim
3. RLS policies are correctly set in Supabase
4. partner_id is correctly identified

**Fix:** 
- Manually verify in SQL:
```sql
SELECT * FROM partners WHERE email = 'your@email.com';
-- Should return your partner record
```

### Issue: "Add Client form doesn't work"
**Check:**
1. Form submission shows no errors in console
2. Network tab shows POST request to Supabase
3. Response status (should be 2xx success)

**Fix:**
- Check RLS policy on clients table allows INSERT for authenticated users
- Verify partner_id is being set correctly in form

---

## Success Criteria

If all items in the "Sign-Off Checklist" (Part 8) are marked ✓, then:

✅ **Supabase backend is fully integrated**  
✅ **Authentication system works end-to-end**  
✅ **Partner portal loads real data from database**  
✅ **Lead capture form submits to database**  
✅ **All client operations work correctly**  

**Ready for:**
- [ ] Third-party integrations (Zapier, GTM, Meta Pixel)
- [ ] Netlify deployment
- [ ] Production launch

---

**Questions?** Refer to:
- SUPABASE_SETUP.md - Database troubleshooting
- INTEGRATION_GUIDE.md - Frontend integration issues
- QUICK_START.md - Quick reference
