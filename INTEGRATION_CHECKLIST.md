# Integration & Testing Checklist

Use this checklist to track your progress through integration and testing.

---

## Phase 1: Supabase Setup

### Create Supabase Project
- [ ] Go to https://supabase.com/dashboard
- [ ] Create new project named "cosmic-reviews-2"
- [ ] Wait for project initialization (2-3 minutes)
- [ ] Project URL visible in Project Settings

### Get & Store Credentials
- [ ] Go to Project Settings → API
- [ ] Copy Project URL to VITE_SUPABASE_URL
- [ ] Copy Anon Key to VITE_SUPABASE_ANON_KEY
- [ ] Create `.env.local` file in project root
- [ ] Paste both values into `.env.local`

### Verify Environment File
- [ ] File path: `D:\COSMIC2\.env.local`
- [ ] File contains VITE_SUPABASE_URL (looks like https://...)
- [ ] File contains VITE_SUPABASE_ANON_KEY (long string)
- [ ] File contains VITE_APP_ENV=development

---

## Phase 2: Database Migrations

### Migration 001 - Partners
- [ ] Open `supabase/migrations/001_create_partners_table.sql`
- [ ] Copy full content
- [ ] Go to Supabase SQL Editor → New Query
- [ ] Paste content
- [ ] Click Run
- [ ] See success message ✓

### Migration 002 - Clients
- [ ] Open `supabase/migrations/002_create_clients_table.sql`
- [ ] Copy full content
- [ ] New Query in Supabase
- [ ] Paste and Run
- [ ] See success message ✓

### Migration 003 - Commissions
- [ ] Open `supabase/migrations/003_create_commissions_table.sql`
- [ ] Copy full content
- [ ] New Query in Supabase
- [ ] Paste and Run
- [ ] See success message ✓

### Migration 004 - Gamification
- [ ] Open `supabase/migrations/004_create_gamification_table.sql`
- [ ] Copy full content
- [ ] New Query in Supabase
- [ ] Paste and Run
- [ ] See success message ✓

### Migration 005 - Leads
- [ ] Open `supabase/migrations/005_create_leads_table.sql`
- [ ] Copy full content
- [ ] New Query in Supabase
- [ ] Paste and Run
- [ ] See success message ✓

### Verify All Tables Created
- [ ] Go to Supabase Tables section
- [ ] See table: partners
- [ ] See table: clients
- [ ] See table: commissions
- [ ] See table: gamification
- [ ] See table: leads
- [ ] All tables have RLS enabled (check table settings)

### Configure Authentication
- [ ] Go to Supabase Authentication → URL Configuration
- [ ] Set Site URL: `http://localhost:3000`
- [ ] Add Redirect URL: `http://localhost:3000/partner-portal.html`
- [ ] Add Redirect URL: `http://localhost:3000/`
- [ ] Click Save

---

## Phase 3: Create Test Data

### Test Partner
- [ ] Open Supabase SQL Editor
- [ ] Run:
```sql
INSERT INTO partners (email, name, city, company, tier, commission_rate)
VALUES ('test@example.com', 'Test Partner', 'San Francisco', 'Test Co', 'Growth', 10);
```
- [ ] See new row in partners table

### Test Client
- [ ] Run:
```sql
INSERT INTO clients (partner_id, name, email, plan, status, activation_date, city, commission_monthly)
VALUES (
  (SELECT id FROM partners WHERE email = 'test@example.com' LIMIT 1),
  'Test Client', 'client@example.com', 'Starter', 'active', NOW(), 'New York', 500
);
```
- [ ] See new row in clients table

### Test Commission
- [ ] Run:
```sql
INSERT INTO commissions (client_id, partner_id, amount, month, type, status)
VALUES (
  (SELECT id FROM clients WHERE email = 'client@example.com' LIMIT 1),
  (SELECT id FROM partners WHERE email = 'test@example.com' LIMIT 1),
  500, to_char(CURRENT_DATE, 'YYYY-MM'), 'Recurring', 'pending'
);
```
- [ ] See new row in commissions table

### Test Leaderboard Entry
- [ ] Run:
```sql
INSERT INTO gamification (partner_id, rank, total_commission, client_count, badges)
VALUES (
  (SELECT id FROM partners WHERE email = 'test@example.com' LIMIT 1),
  1, 500, 1, ARRAY['Early Adopter']
);
```
- [ ] See new row in gamification table

---

## Phase 4: Landing Page Testing

### Page Load
- [ ] Open `public/index.html` in browser
- [ ] Page loads without errors
- [ ] All sections visible

### Environment Variables Load
- [ ] Open browser console (F12)
- [ ] Run: `console.log(import.meta.env.VITE_SUPABASE_URL);`
- [ ] Should show URL, not undefined

### Form Submission
- [ ] Fill lead form: email, company, phone
- [ ] Check WhatsApp checkbox
- [ ] Click Submit
- [ ] See success message (or check console)
- [ ] Go to Supabase Table Editor → leads
- [ ] See new lead row with your data

### Mobile Responsiveness
- [ ] Open DevTools (F12)
- [ ] Toggle Device Toolbar
- [ ] Test on mobile (375px)
- [ ] Test on tablet (768px)
- [ ] Test on desktop (1200px+)
- [ ] All sections responsive

### Console Check
- [ ] Open console (F12)
- [ ] No RED error messages
- [ ] No ERROR entries

---

## Phase 5: Partner Portal - Not Authenticated

### Page Load
- [ ] Open `public/partner-portal.html` in browser
- [ ] Page loads
- [ ] Redirects to login page or shows login form

### Login Form Visible
- [ ] Email input field visible
- [ ] Password input field visible
- [ ] "Sign In" button visible
- [ ] "Sign Up" link visible

---

## Phase 6: Partner Portal - Sign Up

### Sign Up Form
- [ ] Click "Sign Up" link
- [ ] Email input visible
- [ ] Password input visible
- [ ] Name input visible
- [ ] City input visible
- [ ] Company input visible
- [ ] "Sign Up" button visible

### Create New Account
- [ ] Enter email: testpartner@example.com
- [ ] Enter password: TestPass123!
- [ ] Enter name: Test Partner New
- [ ] Enter city: Boston
- [ ] Enter company: New Company
- [ ] Click "Sign Up"
- [ ] Redirect to dashboard or success message

### Verify in Database
- [ ] Go to Supabase Authentication → Users
- [ ] See new user: testpartner@example.com
- [ ] Go to Supabase Table Editor → partners
- [ ] See new partner with matching email

---

## Phase 7: Partner Portal - Login

### Login with Test Account
- [ ] Go to partner portal
- [ ] Show login form
- [ ] Email: `test@example.com`
- [ ] Password: (set via Supabase password reset)
- [ ] Click "Sign In"
- [ ] Redirect to dashboard

### Dashboard Loads
- [ ] Partner name visible (Test Partner)
- [ ] Partner tier visible (Growth)

---

## Phase 8: Partner Portal - Dashboard Sections

### Overview Stats
- [ ] Section visible
- [ ] "Total Clients": Shows 1
- [ ] "Active Clients": Shows 1
- [ ] "Total Revenue": Shows €500.00 (or similar)

### Clients List
- [ ] Section visible
- [ ] Table columns: Name, Plan, Status, Start Date, End Date, City, Commission, Actions
- [ ] Test Client appears in table
- [ ] Can see "Test Client" entry
- [ ] Click "View" button
- [ ] See client details

### Commissions
- [ ] Section visible
- [ ] Summary card shows "This Month": €500.00
- [ ] 12-Month chart visible with bars
- [ ] Commission details table shows entries
- [ ] Test commission appears in list

### Leaderboard
- [ ] Section visible
- [ ] Shows "Your Position" with rank
- [ ] Table shows top 10 partners
- [ ] Your test partner highlighted
- [ ] Rank, commission, client count visible
- [ ] Badges visible

### Knowledge Base Section
- [ ] Section visible
- [ ] Links or search functionality present

### Support Materials
- [ ] Section visible
- [ ] Demo links or materials listed

### Partner Info (Sidebar)
- [ ] Partner name: Test Partner
- [ ] Tier: Growth
- [ ] City: San Francisco
- [ ] Company: Test Co
- [ ] Logout button visible

---

## Phase 9: Add Client Functionality

### Open Add Client Form
- [ ] Find "+ Add Client" button
- [ ] Click button
- [ ] Modal or form appears

### Fill Form
- [ ] Client Name: New Test Client
- [ ] Email: newclient@example.com
- [ ] Plan: Select (e.g., Starter)
- [ ] Start Date: Today
- [ ] City: Chicago
- [ ] Click "Submit"

### Verify Success
- [ ] See success message
- [ ] Dashboard reloads
- [ ] New client appears in clients list

### Verify in Database
- [ ] Go to Supabase Table Editor → clients
- [ ] See new client row
- [ ] partner_id matches your partner's ID

---

## Phase 10: Session & Authentication

### Session Persistence
- [ ] Dashboard loaded and showing data
- [ ] Refresh page (F5)
- [ ] Still logged in
- [ ] Dashboard reloads same data

### localStorage Check
- [ ] Open DevTools (F12) → Application → Local Storage
- [ ] See `sb-auth-token` (long string)
- [ ] See `sb-user-data` (JSON object)

### Logout
- [ ] Click Logout button
- [ ] Confirm logout
- [ ] Redirect to login page
- [ ] localStorage cleared (tokens removed)

### Verify Logout
- [ ] Try accessing partner-portal.html directly
- [ ] Should redirect to login page

---

## Phase 11: Browser Console Health

### Check for Errors
- [ ] Open console (F12)
- [ ] Zero RED error messages
- [ ] Zero ERROR entries
- [ ] No permission denied errors
- [ ] No undefined variable errors

### Check Network Requests
- [ ] Open Network tab (F12)
- [ ] Reload dashboard
- [ ] Look for requests to supabase.co
- [ ] Status codes should be 200 (success)
- [ ] No 403 (permission denied)
- [ ] No 500 (server error)

### Check localStorage
- [ ] Application → Local Storage → current domain
- [ ] Has `sb-auth-token` when logged in
- [ ] Token is long JWT string starting with `eyJ...`
- [ ] Has `sb-user-data` when logged in

---

## Phase 12: Final Verification

### All Sections Working
- [ ] Landing page: ✓
- [ ] Lead form: ✓
- [ ] Partner signup: ✓
- [ ] Partner login: ✓
- [ ] Dashboard overview: ✓
- [ ] Clients list: ✓
- [ ] Commissions: ✓
- [ ] Leaderboard: ✓
- [ ] Add client: ✓
- [ ] Session persistence: ✓
- [ ] Logout: ✓

### No Errors
- [ ] Console: ✓ No red errors
- [ ] Network: ✓ All 200/201 status
- [ ] localStorage: ✓ Tokens present when logged in

### Data Flows Correctly
- [ ] Form data → Supabase ✓
- [ ] Signup → Auth users + partners table ✓
- [ ] Login → JWT token issued ✓
- [ ] Dashboard → Loads real data ✓
- [ ] Add client → Creates in database ✓

---

## Sign-Off

**Date Completed**: _______________

**Tested By**: _______________

**All Tests Passed**: ☐ YES ☐ NO

**Notes**: _________________________________________________

---

## Next Steps (If All Tests Pass)

1. Optional: Set up Zapier webhook for WhatsApp bot
2. Optional: Configure Google Tag Manager & Meta Pixel
3. Optional: Deploy to Netlify
4. See DEPLOYMENT_CHECKLIST.md when ready

---

## Next Steps (If Tests Failed)

1. Check specific failure in "Phase X" section
2. Review corresponding troubleshooting guide
3. Consult:
   - INTEGRATION_TEST_GUIDE.md → Troubleshooting
   - SUPABASE_SETUP.md → Common Issues
   - QUICK_START.md → Troubleshooting
