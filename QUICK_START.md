# Quick Start Guide - Cosmic Reviews 2

Get up and running in 15 minutes.

## TL;DR - 5 Steps

### 1. Create Supabase Project
- Go to https://supabase.com → Create project
- Wait 2-3 minutes

### 2. Run Database Migrations
- Copy each `.sql` file from `supabase/migrations/` into Supabase SQL Editor
- Execute in order: 001, 002, 003, 004, 005

### 3. Create `.env.local` File
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/xxxxx/
VITE_GTM_ID=GTM-XXXXXX
VITE_META_PIXEL_ID=123456789
VITE_APP_ENV=development
```

### 4. Update Frontend Modules
```bash
# Replace old modules with new ones
cp public/js/auth-updated.js public/js/auth.js
cp public/js/api-updated.js public/js/api.js
```

### 5. Test Locally
- Open `public/index.html` in browser
- Fill out lead form → Check Supabase `leads` table
- Navigate to `/partner-portal.html` → Sign up → Login → Dashboard loads

---

## File Reference Quick Links

| File | Purpose |
|------|---------|
| `public/index.html` | Landing page with lead capture |
| `public/partner-portal.html` | Partner dashboard (protected) |
| `public/js/auth.js` | Authentication (sign up, login, JWT) |
| `public/js/api.js` | Database operations (CRUD) |
| `public/js/portal.js` | Dashboard logic |
| `public/css/global.css` | Design system + branding |
| `supabase/migrations/` | Database schema (run in SQL Editor) |

---

## Database Schema (Quick Reference)

### partners
- `id` (UUID)
- `email` (unique)
- `name`, `city`, `company`
- `tier`, `commission_rate`

### clients
- `id` (UUID)
- `partner_id` (FK to partners)
- `name`, `email`, `plan`, `status`
- `activation_date`, `contract_end`, `city`
- `commission_monthly`

### commissions
- `id` (UUID)
- `partner_id` (FK), `client_id` (FK)
- `amount`, `month`, `type`, `status`

### gamification
- `partner_id` (FK, unique)
- `rank`, `total_commission`, `client_count`, `badges`

### leads
- `id` (UUID)
- `email`, `company`, `phone`
- `whatsapp_opt_in`, `status`

---

## API Quick Reference

### Authentication
```javascript
const auth = new AuthManager();
await auth.init(); // Load session

// Sign up
await auth.signUp('email@example.com', 'password', { 
  name: 'Name', city: 'City', company: 'Company' 
});

// Sign in
await auth.signIn('email@example.com', 'password');

// Logout
auth.signOut();
```

### Database Queries
```javascript
const api = new SupabaseClient();
const token = AuthManager.getToken();

// Get partner's clients
const { data } = await api.getPartnerClients(partnerId, token);

// Create new client
await api.createClient({ 
  partner_id, name, email, plan, city 
}, token);

// Get commissions
const { data } = await api.getPartnerCommissions(partnerId, token);

// Get leaderboard
const { data } = await api.getLeaderboard(token);
```

### Lead Capture
```javascript
const api = new SupabaseClient();
const { data, error } = await api.createLead(
  { email, company, phone, whatsapp_opt_in },
  import.meta.env.VITE_ZAPIER_WEBHOOK_URL
);
```

---

## Environment Variables

**Required:**
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase public key
- `VITE_APP_ENV` - `development` or `production`

**Optional (for features):**
- `VITE_ZAPIER_WEBHOOK_URL` - WhatsApp bot integration
- `VITE_GTM_ID` - Google Tag Manager tracking
- `VITE_META_PIXEL_ID` - Facebook Pixel tracking

---

## Common Tasks

### Add New Partner
```sql
INSERT INTO partners (email, name, city, company, tier, commission_rate)
VALUES ('partner@example.com', 'Partner Name', 'City', 'Company', 'Growth', 10);
```

### Add Client to Partner
Via UI: Partner Portal → Add Client button

Or via API:
```javascript
await api.createClient({
  partner_id: '...',
  name: 'Client Name',
  email: 'client@example.com',
  plan: 'Starter',
  city: 'City'
}, token);
```

### Update Commission
```javascript
await api.updateCommission(commissionId, {
  amount: 500,
  status: 'paid'
}, token);
```

### View All Users in Database
```sql
SELECT * FROM partners;
SELECT * FROM clients;
```

### Delete Test Data
```sql
DELETE FROM partners WHERE email = 'test@example.com';
-- Cascades to clients and commissions
```

---

## Testing Checklist

- [ ] Landing page loads
- [ ] Lead form submits → Data in Supabase
- [ ] Partner portal loads
- [ ] Sign up creates partner
- [ ] Login works
- [ ] Dashboard shows data
- [ ] Add client works
- [ ] No console errors

---

## Troubleshooting

### "Cannot read property 'env' of undefined"
→ Add environment variables to `.env.local`

### "VITE_SUPABASE_URL is not set"
→ Missing environment variable. Check `.env.local` exists and has correct format

### "CORS error" or "Failed to fetch"
→ Check Supabase URL is correct (`https://xxxxx.supabase.co`)

### "Permission denied" when querying
→ RLS policy blocking. Verify JWT token and email match

### Form submission fails silently
→ Check browser console (F12) for JavaScript errors

### Partner data not loading
→ Verify `partner_id` is correct. Check RLS policies allow read access

---

## Useful Links

- **Supabase Dashboard**: https://supabase.com/dashboard
- **PostgreSQL Docs**: https://www.postgresql.org/docs/current/
- **Supabase REST API**: https://supabase.com/docs/guides/api
- **Netlify Docs**: https://docs.netlify.com
- **Vite Env Vars**: https://vitejs.dev/guide/env-and-modes.html

---

## Next Steps

1. ✅ Set up local development (above)
2. → Test all features end-to-end
3. → Set up Zapier webhook for WhatsApp
4. → Configure GTM and Meta Pixel
5. → Deploy to Netlify
6. → Monitor in production

**Need help?** See detailed guides:
- `SUPABASE_SETUP.md` - Database setup
- `INTEGRATION_GUIDE.md` - Frontend integration
- `DEPLOYMENT_CHECKLIST.md` - Production deployment
