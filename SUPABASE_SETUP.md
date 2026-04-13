# Supabase Setup Guide for Cosmic Reviews 2

## Prerequisites

1. Supabase account at https://supabase.com
2. Node.js and npm installed
3. Supabase CLI (optional but recommended)

## Step 1: Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Choose organization and enter project name: `cosmic-reviews-2`
4. Select region closest to your users (e.g., EU-west for Europe)
5. Set a strong database password
6. Click "Create new project"
7. Wait 2-3 minutes for project to initialize

## Step 2: Get Credentials

Once project is created:

1. Go to **Settings** → **API**
2. Copy these values and add to `.env`:
   - `VITE_SUPABASE_URL`: Project URL (e.g., `https://xxxxx.supabase.co`)
   - `VITE_SUPABASE_ANON_KEY`: `anon` public key (safe to expose in frontend)

```bash
# Example .env file
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_GTM_ID=GTM-XXXXXX
VITE_META_PIXEL_ID=your-pixel-id
VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/...
VITE_APP_ENV=production
```

## Step 3: Run Database Migrations

### Option A: Using Supabase Dashboard (GUI)

1. Go to **SQL Editor** in Supabase dashboard
2. Create a new query
3. Copy content from `supabase/migrations/001_create_partners_table.sql`
4. Execute the query
5. Repeat for migrations 002, 003, 004, 005 in order

### Option B: Using Supabase CLI (Recommended)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link project
supabase link --project-ref xxxxx

# Run all migrations
supabase migration up

# Or apply migrations manually
psql postgresql://postgres:PASSWORD@db.xxxxx.supabase.co:5432/postgres < supabase/migrations/001_create_partners_table.sql
```

## Step 4: Create Auth Settings

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Go to **URL Configuration**:
   - Site URL: `http://localhost:3000` (development) or your domain (production)
   - Redirect URLs: Add both `/partner-portal.html` and any other auth callback URLs

## Step 5: Create Admin Role (Optional)

For managing leads and system operations:

```sql
-- Run in SQL Editor
UPDATE auth.users SET role = 'admin' WHERE email = 'your-admin@example.com';
```

## Step 6: Test Database Connection

Create a test file `test-connection.js`:

```javascript
import { SupabaseClient } from '@supabase/supabase-js';

const client = new SupabaseClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// Test connection
const { data, error } = await client.from('partners').select('count');
console.log(error ? 'Connection failed' : 'Connection successful');
```

## Database Schema Overview

### Tables

#### `partners`
- Main partner records
- Fields: id, email, name, city, company, tier, commission_rate
- RLS: Partners can only see/edit their own record

#### `clients`
- Customer records for each partner
- Fields: id, partner_id, name, email, plan, status, activation_date, contract_end, city, commission_monthly
- RLS: Partners can only see/edit their own clients

#### `commissions`
- Monthly commission records
- Fields: id, client_id, partner_id, amount, month, type, status
- RLS: Partners can only see/edit their own commissions

#### `gamification`
- Leaderboard and ranking data
- Fields: id, partner_id, rank, total_commission, client_count, badges
- RLS: Public leaderboard (everyone sees it), but personal updates restricted

#### `leads`
- Landing page form submissions
- Fields: id, email, company, phone, whatsapp_opt_in, status
- RLS: Anonymous inserts allowed, admin-only views

## Row Level Security (RLS)

All tables have RLS enabled. Key policies:

1. **Partners** → Can only see/edit own profile (matched by email in JWT)
2. **Clients** → Can only see/edit clients where partner_id matches their id
3. **Commissions** → Can only see/edit commissions where partner_id matches
4. **Gamification** → Public leaderboard but personal updates restricted
5. **Leads** → Admin-only view, anonymous submissions allowed

## Authentication Flow

### Partner Signup/Login

1. User signs up via partner portal
2. Supabase Auth creates user in `auth.users`
3. A partner record must be created in `partners` table with their email
4. JWT token is returned with email claim
5. API calls use JWT in Authorization header: `Bearer {token}`
6. RLS policies check `auth.jwt() ->> 'email'` to enforce data isolation

### Lead Capture (Public)

1. User submits form on landing page
2. Anonymous request (no auth required)
3. Creates record in `leads` table
4. Triggers Zapier webhook for WhatsApp bot

## Common Issues & Solutions

### "Permission denied" errors
- **Cause**: RLS policies blocking the query
- **Solution**: Verify JWT token is valid and email matches the data owner
- **Check**: `SELECT * FROM auth.users;` in SQL Editor

### "Failed to connect"
- **Cause**: Wrong URL or API key
- **Solution**: Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
- **Check**: URLs should be `https://xxxxx.supabase.co`

### Migrations fail with "relation already exists"
- **Cause**: Table already created (idempotent migration not used)
- **Solution**: Use `IF NOT EXISTS` in CREATE TABLE (already in migrations)
- **Alternative**: Drop table and re-run: `DROP TABLE IF EXISTS table_name CASCADE;`

### No roles/columns visible
- **Cause**: CLI not linked to correct project
- **Solution**: Run `supabase link --project-ref xxxxx` with correct project ID

## Next Steps

1. ✅ Create Supabase project
2. ✅ Run database migrations
3. ✅ Configure authentication
4. → **Integrate with frontend** (auth.js, api.js)
5. → **Test lead capture form**
6. → **Configure Zapier webhook**
7. → **Deploy to Netlify**

## Useful Links

- Supabase Dashboard: https://supabase.com/dashboard
- Supabase Docs: https://supabase.com/docs
- RLS Guide: https://supabase.com/docs/guides/auth/row-level-security
- PostgreSQL Docs: https://www.postgresql.org/docs/

## Troubleshooting

### Check RLS Policies
```sql
SELECT * FROM pg_policies WHERE tablename = 'partners';
```

### View All Tables
```sql
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

### Test JWT Token
```javascript
// In browser console
const token = localStorage.getItem('sb-auth-token');
console.log(JSON.parse(atob(token.split('.')[1])));
```

### Enable Query Debugging
```javascript
// In auth.js or api.js
const { data, error } = await supabase.from('partners').select('*');
if (error) console.log('Query error:', error);
```
