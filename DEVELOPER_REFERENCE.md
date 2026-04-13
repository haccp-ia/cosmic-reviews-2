# Developer Quick Reference

Essential commands, file paths, and key facts for Cosmic Reviews 2 development.

---

## 🚀 Essential Files

| File | Purpose | Key Content |
|------|---------|-------------|
| `NEXT_STEPS.md` | Start here | 4 steps to working system (1 hour) |
| `DOCUMENTATION_INDEX.md` | Find guides | Navigation map for all docs |
| `.env.local` | Config | Supabase credentials + optional IDs |
| `public/index.html` | Landing page | 8 sections, lead form |
| `public/partner-portal.html` | Dashboard | 9 sections, protected by auth |
| `public/js/auth-updated.js` | Auth module | Signup, login, JWT, session |
| `public/js/api-updated.js` | API client | CRUD for all 5 tables |
| `public/js/portal.js` | Dashboard logic | Load & display data |

---

## 🔗 Key URLs

| Service | URL | Purpose |
|---------|-----|---------|
| **Supabase** | https://supabase.com/dashboard | Create project, run migrations |
| **Supabase SQL Editor** | https://app.supabase.com/project/[PROJECT-ID]/sql | Execute migrations |
| **Environment Variables** | `.env.local` | Local development config |
| **Netlify** | https://netlify.com | Deploy to production |
| **Zapier** | https://zapier.com/app/dashboard | WhatsApp bot webhook |
| **GTM** | https://tagmanager.google.com | Analytics tracking |
| **Meta Pixel** | https://business.facebook.com/events | Ad retargeting |
| **Knowledge Base** | https://knowledge-base.help/ | Product documentation |

---

## 📝 Environment Variables

**Required for Local Testing:**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_APP_ENV=development
```

**Optional (for features):**
```env
VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/...
VITE_GTM_ID=GTM-XXXXXX
VITE_META_PIXEL_ID=123456789
```

**File Location**: `D:\COSMIC2\.env.local`

---

## 🔑 Database Credentials

**Where to Find in Supabase:**

1. **Project URL**: Project Settings → API → Project URL
2. **Anon Key**: Project Settings → API → Anon Key (under "Project API keys")

**What They Look Like:**
- URL: `https://abcdefgh.supabase.co`
- Key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (long string)

---

## 🗄️ Database Tables

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| `partners` | Partner accounts | id, email, name, city, company, tier, commission_rate |
| `clients` | Customer records | id, partner_id, name, email, plan, status, activation_date |
| `commissions` | Monthly earnings | id, client_id, partner_id, amount, month, type, status |
| `gamification` | Leaderboard | id, partner_id, rank, total_commission, client_count, badges |
| `leads` | Form submissions | id, email, company, phone, whatsapp_opt_in, created_at |

---

## 🔐 Authentication Flow

```
1. User signs up → Supabase creates auth.users record
2. Signup creates partners table record
3. User logs in → Supabase generates JWT token
4. JWT stored in localStorage (key: `sb-auth-token`)
5. All API requests include JWT in Authorization header
6. RLS policies check `auth.jwt() ->> 'email'` for data access
7. Partner sees only their own data (isolation by email)
8. Logout clears localStorage
```

---

## 🔄 API Response Format

All API calls return:
```javascript
{
  data: null,      // The result or null if error
  error: null,     // Error message or null if success
  status: 'ok'     // 'ok' or 'error'
}
```

**Usage:**
```javascript
const result = await apiClient.getPartner(email);
if (result.error) {
  console.error(result.error);
} else {
  console.log(result.data); // Partner object
}
```

---

## 🧪 Testing Checklist

**Quick Verification (5 min):**
```
□ Landing page loads in browser
□ Partner portal redirects to login (not authenticated)
□ Environment variables visible in console
```

**Full Integration Test (45 min):**
```
□ Create test partner via signup
□ Login with test credentials
□ Dashboard loads with data
□ Create new client from dashboard
□ Verify data in Supabase
□ Form submission sends to leads table
□ No red errors in console
```

**See**: `INTEGRATION_TEST_GUIDE.md` for detailed steps

---

## 🐛 Common Issues & Solutions

| Issue | Solution | Docs |
|-------|----------|------|
| Environment variables undefined | Hard refresh (Ctrl+Shift+R) | NEXT_STEPS.md |
| Permission denied loading dashboard | Verify JWT email claim, check RLS | SUPABASE_SETUP.md |
| Form submission fails silently | Check Network tab, verify Supabase URL | INTEGRATION_TEST_GUIDE.md |
| Zapier webhook not firing | Verify webhook URL in .env, check POST requests | ZAPIER_SETUP.md |
| GTM events not appearing | Enable Preview Mode, check dataLayer | GTM_SETUP.md |
| Meta Pixel Helper shows no pixel | Verify Pixel ID, hard refresh | META_PIXEL_SETUP.md |

---

## 📚 Documentation by Role

### Frontend Developer
1. `README.md` (overview)
2. `INTEGRATION_GUIDE.md` (how frontend works)
3. `QUICK_START.md` (API reference)
4. `INTEGRATION_TEST_GUIDE.md` (verify it works)

### Backend Developer
1. `SUPABASE_SETUP.md` (database)
2. `QUICK_START.md` (API methods)
3. Database table schema (in migrations)

### DevOps/Deployment
1. `DEPLOYMENT_CHECKLIST.md` (production)
2. `ZAPIER_SETUP.md` (webhooks)
3. `GTM_SETUP.md` + `META_PIXEL_SETUP.md` (analytics)

### Product Manager
1. `README.md` (features)
2. `PROJECT_STATUS.md` (timeline)
3. `DOCUMENTATION_INDEX.md` (navigation)

---

## 🎯 Key Commands

**Start Fresh Setup:**
1. Create `.env.local` with Supabase credentials
2. Go to Supabase SQL Editor
3. Run each migration file (001-005) in order
4. Wait for all 5 tables to appear in Tables section
5. Follow `INTEGRATION_TEST_GUIDE.md`

**Test Environment Variables:**
```javascript
// In browser console
console.log(import.meta.env.VITE_SUPABASE_URL);
console.log(import.meta.env.VITE_SUPABASE_ANON_KEY);
```

**Check Authentication:**
```javascript
// In browser console
console.log(localStorage.getItem('sb-auth-token'));
console.log(JSON.parse(localStorage.getItem('sb-user-data')));
```

**Debug RLS Issues:**
```javascript
// In Supabase SQL Editor
SELECT * FROM partners WHERE email = 'your-email@example.com';
```

---

## 🚦 Project Timeline

| Phase | Duration | Status |
|-------|----------|--------|
| Supabase Setup | 15-30 min | ⏳ Awaiting Developer |
| Database Migrations | 10 min | ⏳ Awaiting Developer |
| Integration Testing | 45 min | ⏳ Awaiting Developer |
| Optional Features | 30-45 min | ⏳ Optional |
| Production Deployment | 1-2 hours | ⏳ Awaiting Developer |
| **Total** | **2-3 hours** | **Ready to start** |

---

## 📊 Project Statistics

| Metric | Count |
|--------|-------|
| HTML files | 2 (landing page, portal) |
| CSS files | 3 (global, landing, portal) |
| JavaScript files | 3 (auth, api, portal) |
| SQL migrations | 5 (tables with RLS) |
| Documentation files | 12 (guides & reference) |
| Database tables | 5 (partners, clients, commissions, gamification, leads) |
| RLS policies | 18 (data isolation) |
| Database indexes | 12 (performance) |
| **Total Project Size** | ~150 KB |

---

## 🆘 When You're Stuck

1. **Check the docs**: Use `DOCUMENTATION_INDEX.md` to find the right guide
2. **Search NEXT_STEPS.md Troubleshooting**: Most common issues covered
3. **Check console**: F12 → Console tab for error messages
4. **Check Network**: F12 → Network tab for API requests
5. **Run integration tests**: Follow `INTEGRATION_TEST_GUIDE.md` step-by-step
6. **Check guide troubleshooting**: Each guide has a Troubleshooting section

---

## ✅ Success Criteria

Your setup is complete when:

- ✓ Landing page form submits to Supabase leads table
- ✓ Partner can sign up and receive JWT token
- ✓ Partner can log in and see their dashboard
- ✓ Dashboard shows real data (clients, commissions, leaderboard)
- ✓ Can create new client from dashboard
- ✓ No red errors in browser console
- ✓ All Network requests return 200/201 status

---

## 🔗 Cross-Reference Quick Links

**Setup Issues** → `SUPABASE_SETUP.md` → Troubleshooting  
**Testing Issues** → `INTEGRATION_TEST_GUIDE.md` → Troubleshooting  
**API Issues** → `QUICK_START.md` → Error Codes  
**Auth Issues** → `INTEGRATION_GUIDE.md` → Authentication  
**Zapier Issues** → `ZAPIER_SETUP.md` → Troubleshooting  
**GTM Issues** → `GTM_SETUP.md` → Debugging  
**Pixel Issues** → `META_PIXEL_SETUP.md` → Troubleshooting  

---

## 📞 Help Resources

- **Guides**: See `DOCUMENTATION_INDEX.md`
- **Knowledge Base**: https://knowledge-base.help/
- **Supabase Docs**: https://supabase.com/docs
- **Netlify Docs**: https://docs.netlify.com
- **Zapier Help**: https://zapier.com/help
- **GTM Help**: https://support.google.com/tagmanager
- **Meta Pixel**: https://developers.facebook.com/docs/facebook-pixel

---

**Last Updated**: 2026-04-13  
**Project Phase**: 5 - Integration Testing & Third-Party Setup  
**Status**: Ready for Developer Execution  
**Completion**: 85%
