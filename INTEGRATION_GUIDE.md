# Supabase Integration Guide

This guide explains how to integrate the updated authentication and API client with the frontend, and how to properly handle environment variables.

## Files Reference

### Updated Files (New)
- `public/js/auth-updated.js` - Enhanced AuthManager for Supabase integration
- `public/js/api-updated.js` - REST API client for database operations

### Existing Files (To Update)
- `public/js/auth.js` - Current authentication (needs replacement)
- `public/js/api.js` - Current API client (needs replacement)

## Step 1: Replace Authentication Module

### Replace `public/js/auth.js`

The new `auth-updated.js` provides:
- ✅ Proper Supabase Auth API integration (not mock)
- ✅ Environment variable support (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
- ✅ JWT token management and persistence
- ✅ Sign up with partner profile creation
- ✅ Token refresh capability
- ✅ Session validation

**Action:**
```bash
# Backup original (optional)
cp public/js/auth.js public/js/auth.backup.js

# Replace with updated version
cp public/js/auth-updated.js public/js/auth.js
```

**Key Changes:**
- `signUp()` now creates both auth user AND partner record
- `signIn()` decodes JWT to get user info
- `verifyToken()` validates with Supabase backend
- Uses proper REST API endpoints (not mock data)

## Step 2: Replace API Client Module

### Replace `public/js/api.js`

The new `api-updated.js` provides:
- ✅ Proper Supabase REST API endpoints
- ✅ Row Level Security (RLS) aware queries
- ✅ Comprehensive CRUD operations for all tables
- ✅ Webhook integration for Zapier (lead capture)
- ✅ Error handling and response parsing
- ✅ Helper utilities for dates and error parsing

**Action:**
```bash
# Backup original (optional)
cp public/js/api.js public/js/api.backup.js

# Replace with updated version
cp public/js/api-updated.js public/js/api.js
```

**Key Methods Added:**
- `createLead()` - Lead capture with webhook
- `getPartnerClients()` - Fetch partner's clients
- `createClient()`, `updateClient()`, `deleteClient()`
- `getPartnerCommissions()` - Fetch commission data
- `getLeaderboard()` - Fetch gamification ranking
- `submitActivationRequest()` - License activation workflow

## Step 3: Update HTML Files for Environment Variables

### Update `public/index.html` (Landing Page)

In the lead capture form submission handler, update to use the new API:

**Find this section:**
```html
<script>
  document.getElementById('leadForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
      email: document.querySelector('[name="email"]').value,
      company: document.querySelector('[name="company"]').value,
      phone: document.querySelector('[name="phone"]').value,
      whatsapp_opt_in: document.querySelector('[name="whatsapp"]').checked,
    };
```

**Update to:**
```html
<script>
  document.getElementById('leadForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const client = new SupabaseClient();
    const webhookUrl = import.meta.env.VITE_ZAPIER_WEBHOOK_URL;
    
    const formData = {
      email: document.querySelector('[name="email"]').value,
      company: document.querySelector('[name="company"]').value,
      phone: document.querySelector('[name="phone"]').value,
      whatsapp_opt_in: document.querySelector('[name="whatsapp"]').checked,
    };
    
    const { data, error } = await client.createLead(formData, webhookUrl);
    
    if (error) {
      alert('Error submitting form: ' + error);
    } else {
      alert('Thank you! We\'ll be in touch soon.');
      document.getElementById('leadForm').reset();
    }
  });
</script>
```

**Add script imports:**
```html
<!-- At end of body, before closing </body> tag -->
<script type="module">
  import SupabaseClient from './js/api.js';
  window.SupabaseClient = SupabaseClient;
</script>
```

### Update `public/partner-portal.html` (Dashboard)

**Add initialization:**
```html
<script type="module">
  import AuthManager from './js/auth.js';
  import { PartnerPortal } from './js/portal.js';
  
  window.authManager = new AuthManager();
  window.portal = new PartnerPortal();
  
  // Initialize on page load
  document.addEventListener('DOMContentLoaded', async () => {
    const isAuthenticated = await window.authManager.init();
    if (!isAuthenticated) {
      window.location.href = '/index.html?tab=login';
    } else {
      await window.portal.init();
    }
  });
</script>
```

## Step 4: Configure Netlify Environment Variables

### Set in Netlify Dashboard

1. Go to **Site Settings** → **Build & Deploy** → **Environment**
2. Click **Edit variables**
3. Add the following (replace with your actual values):

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/xxxxx/xxxxx/
VITE_GTM_ID=GTM-XXXXXX
VITE_META_PIXEL_ID=123456789
VITE_APP_ENV=production
```

### For Local Development

Create `.env.local` (not committed to git):
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/xxxxx/xxxxx/
VITE_GTM_ID=GTM-XXXXXX
VITE_META_PIXEL_ID=123456789
VITE_APP_ENV=development
```

## Step 5: Update portal.js for API Integration

### Key Updates Needed in `public/js/portal.js`

Replace mock data fetching with real API calls:

**Before (Mock Data):**
```javascript
async loadDashboard() {
  this.partner = { name: 'John Doe', tier: 'Growth', /* ... */ };
  this.clients = [{ id: '1', name: 'Client 1', /* ... */ }];
}
```

**After (Real API):**
```javascript
async loadDashboard() {
  const client = new SupabaseClient();
  const token = AuthManager.getToken();
  
  // Get partner data
  const { data: partnerData } = await client.getPartner(this.partnerId, token);
  this.partner = partnerData[0];
  
  // Get clients
  const { data: clientsData } = await client.getPartnerClients(this.partnerId, token);
  this.clients = clientsData;
  
  // Get commissions
  const { data: commissionsData } = await client.getPartnerCommissions(this.partnerId, token);
  this.commissions = commissionsData;
  
  // Get leaderboard
  const { data: leaderboardData } = await client.getLeaderboard(token);
  this.leaderboard = leaderboardData;
}
```

### Form Submission Updates

**Client Creation Form:**
```javascript
async createClient(formData) {
  const client = new SupabaseClient();
  const token = AuthManager.getToken();
  
  const { data, error } = await client.createClient({
    partner_id: this.partnerId,
    name: formData.client_name,
    email: formData.client_email,
    plan: formData.plan,
    city: formData.city,
    activation_date: formData.activation_date,
    contract_end: formData.contract_end,
    status: 'active',
  }, token);
  
  if (error) {
    this.handleError(error);
  } else {
    this.loadDashboard();
    this.closeModal('addClientModal');
  }
}
```

## Step 6: Update portal.js - Authentication Integration

### Partner ID Resolution

Update portal.js to get partnerId from authenticated user:

**Before:**
```javascript
constructor() {
  this.partnerId = 'mock-partner-id';
}
```

**After:**
```javascript
async init() {
  const user = AuthManager.getUser();
  if (!user) {
    AuthManager.requireAuth();
  }
  
  const client = new SupabaseClient();
  const token = AuthManager.getToken();
  
  // Get partner record by email
  const { data } = await client.getPartnerByEmail(user.email, token);
  if (data && data[0]) {
    this.partnerId = data[0].id;
  } else {
    this.handleError('Partner record not found');
  }
  
  await this.loadDashboard();
  this.render();
}
```

## Step 7: Testing Checklist

### Local Testing (Before Deployment)

- [ ] **Landing Page**
  - [ ] Form submission sends data to Supabase `leads` table
  - [ ] WhatsApp checkbox value is captured
  - [ ] Zapier webhook is triggered (check Zapier logs)
  - [ ] Success message displays

- [ ] **Partner Portal**
  - [ ] Sign up creates new partner record
  - [ ] Login retrieves partner data
  - [ ] Dashboard loads clients, commissions, leaderboard
  - [ ] "Add Client" button creates new client
  - [ ] Client table shows correct data
  - [ ] Commission chart displays monthly totals
  - [ ] Leaderboard shows correct ranking

- [ ] **Authentication**
  - [ ] JWT token is stored in localStorage
  - [ ] Token is sent in Authorization header
  - [ ] Session persists on page reload
  - [ ] Logout clears localStorage
  - [ ] Protected pages redirect to login if not authenticated

- [ ] **Error Handling**
  - [ ] Network errors display user-friendly messages
  - [ ] RLS violations show "Permission denied"
  - [ ] Invalid credentials show proper error
  - [ ] 404 errors handled gracefully

### Production Testing (Post-Deployment)

- [ ] Lead capture submits to production Supabase
- [ ] Zapier webhook triggers on production
- [ ] Partner login works from production domain
- [ ] Dashboard loads all data correctly
- [ ] Form validations work as expected
- [ ] Mobile responsiveness intact

## Troubleshooting

### "TypeError: SupabaseClient is not defined"
- **Cause**: Script not imported or loaded in wrong order
- **Fix**: Ensure `<script type="module" src="./js/api.js"></script>` is before any code using it
- **Check**: Open DevTools → Console and verify no import errors

### "Failed to fetch" or "CORS error"
- **Cause**: Supabase URL or API key incorrect
- **Fix**: Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in `.env`
- **Check**: URL should be `https://xxxxx.supabase.co`, not missing protocol

### "Permission denied" when fetching data
- **Cause**: RLS policy blocking query
- **Fix**: Verify JWT token is being sent in Authorization header
- **Check**: In DevTools → Network, look for `Authorization: Bearer ...` header

### Partner data not loading in dashboard
- **Cause**: PartnerId not resolved correctly
- **Fix**: Ensure `getPartnerByEmail()` returns correct partner record
- **Check**: Open DevTools → Console and log `this.partnerId` value

## Next Steps After Integration

1. ✅ Update auth.js and api.js with new implementations
2. ✅ Configure environment variables in Netlify
3. ✅ Update HTML files with API integration
4. ✅ Update portal.js with real data fetching
5. → **Set up Zapier webhook** for WhatsApp bot
6. → **Configure Google Tag Manager** for tracking
7. → **Deploy to Netlify** with environment variables
8. → **Test all flows end-to-end**

## Reference Links

- Supabase REST API: https://supabase.com/docs/reference/javascript/introduction
- Environment Variables in Vite: https://vitejs.dev/guide/env-and-modes.html
- Netlify Environment Variables: https://docs.netlify.com/configure-builds/environment-variables/
- JWT Token Debugging: https://jwt.io/
