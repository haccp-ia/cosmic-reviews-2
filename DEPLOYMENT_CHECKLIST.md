# Deployment Checklist - Cosmic Reviews 2

This checklist guides you through the complete setup from local development to production deployment.

## Phase 1: Local Development Setup

### 1.1 Project Initialization
- [ ] Clone repository: `git clone <repo-url> cosmic-reviews-2`
- [ ] Navigate to project: `cd cosmic-reviews-2`
- [ ] Create `.env.local` file with development environment variables
- [ ] Verify all files are present (run `ls -la` or file explorer)

### 1.2 Supabase Setup
- [ ] Create Supabase account at https://supabase.com
- [ ] Create new project: `cosmic-reviews-2`
- [ ] Wait 2-3 minutes for project initialization
- [ ] Copy project URL and anon key to `.env.local`
- [ ] Copy API credentials to `.env.local`:
  ```
  VITE_SUPABASE_URL=https://xxxxx.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJhbGc...
  ```

### 1.3 Database Setup
- [ ] Open Supabase SQL Editor
- [ ] Copy content from `supabase/migrations/001_create_partners_table.sql`
- [ ] Execute in SQL Editor
- [ ] Repeat for migrations 002, 003, 004, 005 (IN ORDER)
- [ ] Verify tables created: Should see 5 tables in "Tables" section
- [ ] Check RLS policies: Each table should have RLS enabled
- [ ] Create test partner via SQL:
  ```sql
  INSERT INTO partners (email, name, city, company, tier, commission_rate)
  VALUES ('test@example.com', 'Test Partner', 'NYC', 'Test Co', 'Growth', 10);
  ```

### 1.4 Authentication Setup
- [ ] Go to Supabase **Authentication** → **Providers**
- [ ] Enable **Email** provider (should be enabled by default)
- [ ] Go to **URL Configuration**
- [ ] Set Site URL: `http://localhost:3000`
- [ ] Add Redirect URLs:
  ```
  http://localhost:3000/partner-portal.html
  http://localhost:3000/
  ```
- [ ] Save changes

### 1.5 Frontend Module Integration
- [ ] Replace `public/js/auth.js` with `public/js/auth-updated.js`
  ```bash
  cp public/js/auth-updated.js public/js/auth.js
  ```
- [ ] Replace `public/js/api.js` with `public/js/api-updated.js`
  ```bash
  cp public/js/api-updated.js public/js/api.js
  ```
- [ ] Review `INTEGRATION_GUIDE.md` for portal.js updates needed
- [ ] Update `public/js/portal.js` with real API calls (don't use mock data)

### 1.6 Environment Variables - Complete
- [ ] Add all variables to `.env.local`:
  ```
  VITE_SUPABASE_URL=https://xxxxx.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJhbGc...
  VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/... (get from Zapier)
  VITE_GTM_ID=GTM-XXXXXX (get from Google Tag Manager)
  VITE_META_PIXEL_ID=123456789 (get from Meta)
  VITE_APP_ENV=development
  ```

### 1.7 Local Testing
- [ ] Open `public/index.html` in browser (or use `npm run dev` if available)
- [ ] Test landing page:
  - [ ] All sections visible and styled correctly
  - [ ] Form fields render (email, company, phone, WhatsApp checkbox)
  - [ ] Responsive design on mobile (use DevTools)
- [ ] Test lead form submission:
  - [ ] Fill out form with test data
  - [ ] Check browser console for errors
  - [ ] Verify data appears in Supabase `leads` table
  - [ ] Check Zapier webhook logs (if configured)
- [ ] Test partner portal:
  - [ ] Navigate to `/partner-portal.html`
  - [ ] Should redirect to login (not authenticated)
  - [ ] Sign up: Create new partner account
  - [ ] Verify new partner record in Supabase
  - [ ] Login with test credentials
  - [ ] Dashboard loads with stats and data
  - [ ] All sections functional (clients, commissions, leaderboard)
- [ ] Test authentication:
  - [ ] JWT token stored in localStorage
  - [ ] Logout clears session
  - [ ] Refresh page - session persists
  - [ ] Protected pages redirect to login if not authenticated

---

## Phase 2: Third-Party Integrations

### 2.1 Zapier Webhook (WhatsApp Bot)
- [ ] Go to https://zapier.com
- [ ] Create new Zap: **Webhook by Zapier** → Catch Hook
- [ ] Copy webhook URL: `https://hooks.zapier.com/hooks/catch/xxxxx/xxxxx/`
- [ ] Add to `.env.local`: `VITE_ZAPIER_WEBHOOK_URL=<webhook-url>`
- [ ] Set up action: **WhatsApp Business** (if available) or similar messaging
- [ ] Configure message template:
  ```
  New lead from {{email}}
  Company: {{company}}
  Phone: {{phone}}
  ```
- [ ] Test: Submit form from landing page → Check Zapier task history
- [ ] Verify message sent to phone number (if configured)

### 2.2 Google Tag Manager (GTM)
- [ ] Go to https://tagmanager.google.com
- [ ] Create Container for "Cosmic Reviews 2"
- [ ] Get Container ID: `GTM-XXXXXX`
- [ ] Add to `.env.local`: `VITE_GTM_ID=GTM-XXXXXX`
- [ ] Set up tags:
  - [ ] Page View (all pages)
  - [ ] Form Submit (landing page form)
  - [ ] Portal Navigation (partner portal)
- [ ] Publish container
- [ ] Test: Open site in browser, check GTM Preview mode
- [ ] Look for "gtag" calls in Network tab

### 2.3 Meta Pixel (Facebook Conversion Tracking)
- [ ] Go to https://business.facebook.com/
- [ ] Create/select Business Account
- [ ] Go to **Data Sources** → **Web**
- [ ] Create Pixel or use existing
- [ ] Get Pixel ID: `123456789`
- [ ] Add to `.env.local`: `VITE_META_PIXEL_ID=123456789`
- [ ] Set up conversions:
  - [ ] PageView (all pages)
  - [ ] Lead (form submission)
  - [ ] ViewContent (landing page)
- [ ] Test: Check Meta Pixel Test Events
- [ ] Verify events showing in real-time

---

## Phase 3: Production Preparation

### 3.1 Supabase Production Setup
- [ ] Create new Supabase project (or use separate production instance)
- [ ] Run all migrations again (or import database)
- [ ] Enable RLS on all tables (verify all policies)
- [ ] Set up Auth with production redirect URLs:
  ```
  https://yourdomain.com/partner-portal.html
  https://yourdomain.com/
  ```
- [ ] Create production API keys (separate from development)
- [ ] Test: API calls to production Supabase work correctly

### 3.2 Netlify Setup
- [ ] Create Netlify account at https://netlify.com
- [ ] Connect GitHub repository (or manual deploy)
- [ ] Go to **Site Settings** → **Build & Deploy**
- [ ] Set Build command: `npm run build` (or auto-detect)
- [ ] Set Publish directory: `public`
- [ ] Go to **Environment** → **Edit variables**
- [ ] Add production environment variables:
  ```
  VITE_SUPABASE_URL=https://xxxxx.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJhbGc...
  VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/...
  VITE_GTM_ID=GTM-XXXXXX
  VITE_META_PIXEL_ID=123456789
  VITE_APP_ENV=production
  ```
- [ ] Save and trigger rebuild
- [ ] Verify deployment succeeds (check build logs)

### 3.3 Custom Domain (Optional)
- [ ] Register domain or use existing
- [ ] In Netlify: **Domain settings**
- [ ] Add custom domain
- [ ] Configure DNS records (Netlify will show instructions)
- [ ] Wait for DNS propagation (5-30 minutes)
- [ ] Verify SSL certificate auto-provisioned (green lock icon)
- [ ] Test: Navigate to https://yourdomain.com

### 3.4 Security Review
- [ ] API keys are NOT in git repo (check .gitignore)
- [ ] Environment variables are in Netlify, not committed
- [ ] `.env.local` is in .gitignore
- [ ] RLS policies verified for each table
- [ ] No sensitive data in public HTML/CSS/JS
- [ ] CORS properly configured (Supabase allows Netlify domain)
- [ ] Headers configured correctly (check `netlify.toml`)

---

## Phase 4: Testing (Staging)

### 4.1 Landing Page Testing
- [ ] URL accessible: `https://yourdomain.com/`
- [ ] All sections visible and properly styled
- [ ] Images load correctly
- [ ] Responsive design works (test on mobile/tablet)
- [ ] Form submission:
  - [ ] Data saves to Supabase `leads` table
  - [ ] Zapier webhook triggers (check logs)
  - [ ] Success message displays
  - [ ] Form clears after submission
- [ ] GTM tracking fires (check Google Tag Manager)
- [ ] Meta Pixel tracks PageView (check Meta events)

### 4.2 Partner Portal Testing
- [ ] URL accessible: `https://yourdomain.com/partner-portal.html`
- [ ] Redirect to login (not authenticated)
- [ ] Sign up flow:
  - [ ] Create new partner account
  - [ ] Email and password validated
  - [ ] Partner record created in database
  - [ ] Confirmation email sent (if configured)
- [ ] Login flow:
  - [ ] Login with valid credentials works
  - [ ] JWT token issued and stored
  - [ ] Invalid credentials show error
  - [ ] Dashboard loads after login
- [ ] Dashboard functionality:
  - [ ] Partner info displayed correctly
  - [ ] Client list shows all associated clients
  - [ ] Commission data displays correctly
  - [ ] Leaderboard shows correct ranking
  - [ ] Add Client button works
  - [ ] Client form submits correctly
- [ ] Data isolation:
  - [ ] Partner A cannot see Partner B's data
  - [ ] Commissions show only partner's clients
  - [ ] Clients table filtered to partner
- [ ] Session management:
  - [ ] Token stored in localStorage
  - [ ] Refresh page - session persists
  - [ ] Logout clears session
  - [ ] Protected pages redirect to login

### 4.3 Mobile Testing
- [ ] Test on iPhone (Safari)
  - [ ] Landing page responsive
  - [ ] Form works and submits
  - [ ] Portal loads (if viewing)
- [ ] Test on Android (Chrome)
  - [ ] Same checks as iPhone
  - [ ] Touch targets at least 44x44pt
- [ ] Check console for JavaScript errors
- [ ] Verify viewport meta tag is present

### 4.4 Performance Testing
- [ ] Run Lighthouse audit
  - [ ] Performance > 80
  - [ ] Accessibility > 80
  - [ ] Best Practices > 80
  - [ ] SEO > 80
- [ ] Check bundle size (if using build tool)
- [ ] Network tab: CSS/JS load in < 2 seconds
- [ ] Database queries return data in < 1 second

### 4.5 Cross-Browser Testing
- [ ] Chrome (desktop)
  - [ ] All features work
  - [ ] No console errors
- [ ] Firefox (desktop)
  - [ ] Form submission works
  - [ ] Charts/graphs render
- [ ] Safari (desktop)
  - [ ] Layout correct
  - [ ] No visual bugs
- [ ] Edge (desktop)
  - [ ] Authentication works
  - [ ] No compatibility issues

---

## Phase 5: Production Deployment

### 5.1 Final Verification
- [ ] All environment variables set in Netlify ✓
- [ ] Database migrations complete ✓
- [ ] Supabase RLS policies active ✓
- [ ] Third-party webhooks configured ✓
- [ ] Security review passed ✓
- [ ] Testing completed ✓

### 5.2 Deploy
- [ ] Final check: `git status` shows clean working directory
- [ ] Push to main/master branch
- [ ] Netlify auto-deploys (watch build logs)
- [ ] Deployment succeeds with no errors
- [ ] Live site accessible at production domain

### 5.3 Post-Deployment Verification
- [ ] Landing page loads (https://yourdomain.com)
- [ ] Partner portal accessible (https://yourdomain.com/partner-portal.html)
- [ ] Sign up creates new partner
- [ ] Login works correctly
- [ ] Dashboard shows real data
- [ ] Form submissions reach Supabase
- [ ] WhatsApp bot messages sent
- [ ] GTM tracking active
- [ ] Meta Pixel tracking active
- [ ] No console errors (check DevTools)
- [ ] Response times acceptable (< 1s)

### 5.4 Monitoring & Analytics
- [ ] Set up alerts for deployment errors
- [ ] Monitor Supabase metrics:
  - [ ] Database queries/day
  - [ ] Auth signups/logins
  - [ ] Real-time connections
- [ ] Monitor Netlify:
  - [ ] Build success/failure
  - [ ] Deploy duration
  - [ ] Bandwidth usage
- [ ] Monitor GTM/Meta Pixel:
  - [ ] Lead conversion tracking
  - [ ] Page view metrics
  - [ ] User engagement

---

## Phase 6: Post-Launch

### 6.1 Continuous Monitoring
- [ ] Daily: Check production site is up
- [ ] Weekly: Review analytics and metrics
- [ ] Monthly: Review customer feedback and issues

### 6.2 Planned Updates
- [ ] Add email confirmation for sign ups
- [ ] Implement password reset flow
- [ ] Add 2FA for partner accounts
- [ ] Create admin dashboard
- [ ] Implement API rate limiting

### 6.3 Optimization
- [ ] Analyze slow pages (Lighthouse audit)
- [ ] Optimize images and assets
- [ ] Consider caching strategy
- [ ] Review database query performance
- [ ] Implement error tracking (Sentry, etc.)

---

## Troubleshooting Guide

### Landing Page Form Not Submitting
1. Check browser console for errors
2. Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in network tab
3. Check Supabase: Can `leads` table be queried? (test in SQL Editor)
4. Check RLS: Is `leads` table allowing anonymous inserts?
5. Check Zapier: Is webhook URL correct? Test in Zapier

### Partner Portal: "Permission Denied" Errors
1. Verify JWT token in localStorage (DevTools → Storage)
2. Check Supabase: Are RLS policies correct?
3. Verify partner email in token matches database
4. Test SQL query manually to isolate issue
5. Check NetworkTab: Authorization header present?

### Authentication Not Working
1. Check Supabase Auth configuration (Email provider enabled?)
2. Verify Site URL in Supabase matches domain
3. Check redirect URLs in Auth settings
4. Test API directly: `curl <supabase-url>/auth/v1/signup`
5. Review JWT token expiration time

### Environment Variables Not Loading
1. Check `.env` file is in project root
2. Verify variable names match: `VITE_*`
3. Netlify: Variables must be in **Environment**, not Build Settings
4. Rebuild site after adding/changing variables
5. Clear browser cache and localStorage

### Database Queries Timeout
1. Check Supabase project status (not paused)
2. Verify API token is valid
3. Test query in SQL Editor first
4. Check query has proper indexes
5. Monitor query execution time in Supabase logs

---

## Support

- **Supabase Help**: https://supabase.com/docs
- **Netlify Support**: https://docs.netlify.com
- **Zapier Support**: https://zapier.com/help
- **GTM Help**: https://support.google.com/tagmanager

---

## Sign-Off

- [ ] Project Lead: Approved for deployment
- [ ] QA Team: All tests passed
- [ ] Security: Review completed
- [ ] Date Deployed: __________
- [ ] Deployed By: __________
