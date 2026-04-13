# Zapier WhatsApp Bot Integration

Configure Zapier to automatically send WhatsApp messages when leads submit the landing page form.

---

## Overview

When a lead fills out the landing page form and checks "Notify me on WhatsApp", their contact information is sent to Supabase **and** to a Zapier webhook. Zapier then triggers a WhatsApp bot that sends an automated welcome message.

**Timeline**: 10-15 minutes to set up

---

## Prerequisites

- Zapier account (free or paid, https://zapier.com)
- WhatsApp Business account or personal WhatsApp number
- Access to Supabase project (to verify leads are being captured)

---

## Step 1: Create Zapier Workflow

1. Go to https://zapier.com/app/dashboard
2. Click **Create** → **Zap**
3. Select trigger: **Webhooks by Zapier** → **Catch Raw Hook**
4. Click **Continue**
5. You'll see a unique webhook URL like:
   ```
   https://hooks.zapier.com/hooks/catch/12345678/abcdefghijklmnop/
   ```
6. Copy this entire URL (you'll need it in the next step)
7. Click **Continue** to proceed

---

## Step 2: Add Webhook URL to Environment

1. Open `D:\COSMIC2\.env.local`
2. Find the line: `VITE_ZAPIER_WEBHOOK_URL=...`
3. Replace with your Zapier webhook URL:
   ```env
   VITE_ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/12345678/abcdefghijklmnop/
   ```
4. Save the file
5. Hard refresh browser: **Ctrl+Shift+R**

---

## Step 3: Test Webhook Trigger (in Zapier)

Back in Zapier, the "Catch Raw Hook" step is waiting for data:

1. Open the landing page in your browser
2. Fill out the lead form:
   - Email: `test@example.com`
   - Company: `Test Company`
   - Phone: `+1234567890`
   - Check "Notify me on WhatsApp"
3. Click **Submit**
4. Go back to Zapier
5. You should see the webhook received with your form data:
   ```json
   {
     "email": "test@example.com",
     "company": "Test Company",
     "phone": "+1234567890",
     "whatsapp_opt_in": true
   }
   ```
6. Click **Yes, continue with this record** in Zapier

---

## Step 4: Add WhatsApp Action

Still in your Zapier Zap:

1. Click **Do this** (Action step)
2. Search for **WhatsApp** in the app list
3. Select **WhatsApp Business API** (or your WhatsApp integration)
4. Select action: **Send Message**
5. Click **Sign in to WhatsApp Business** and authorize

**If using personal WhatsApp**:
- Use **Twilio** integration instead:
  1. Search **Twilio**
  2. Select **Send SMS**
  3. Configure with WhatsApp-enabled Twilio account

---

## Step 5: Configure WhatsApp Message

In the WhatsApp action:

1. **To Number**: Map this to the phone field from webhook
   - Click the phone field dropdown → select `phone` from webhook data
2. **Message Body**: Create a welcome message:
   ```
   Hello! 👋 Thanks for your interest in Cosmic Reviews 2.

   We're excited to help {{email}} transform customer reviews into growth.

   A team member will reach out shortly with more details.

   Questions? Reply to this message anytime.
   ```
3. Use `{{email}}` to insert the lead's email from the webhook

---

## Step 6: Test the Full Flow

1. Click **Send Test** in Zapier
2. You should receive a WhatsApp message on the phone number you provided
3. If successful, click **Publish this Zap** to activate it

---

## Step 7: Verify in Production

1. Open landing page at https://your-domain.com
2. Fill out form with your real phone number (to test)
3. Check "Notify me on WhatsApp"
4. Submit form
5. Wait 10-30 seconds
6. You should receive WhatsApp message
7. Verify lead appears in Supabase `leads` table

---

## Troubleshooting

### "Webhook not receiving data"
- **Solution**: 
  1. Verify `VITE_ZAPIER_WEBHOOK_URL` is correct in `.env.local`
  2. Hard refresh browser (Ctrl+Shift+R)
  3. Check browser console (F12) for errors
  4. Check Network tab to see if POST request was sent to Zapier URL

### "WhatsApp message not sending"
- **Solution**:
  1. Verify WhatsApp number includes country code (+1, +44, etc.)
  2. Check Zapier logs for error messages
  3. Verify WhatsApp account is active and connected
  4. Check phone number format matches your WhatsApp provider's requirements

### "Message sends but phone number is wrong"
- **Solution**: In Zapier WhatsApp action, map the `phone` field from webhook data
  - Click the phone input field
  - Select `phone` from the list (not a static value)

### "Zap shows inactive"
- **Solution**:
  1. Check Zapier subscription is active
  2. Verify API connections are still authorized
  3. Click **Publish** if still in draft mode

---

## Advanced: Customize Message by Plan

If you want different WhatsApp messages based on which plan the lead is interested in:

1. In Zapier, add a **Filter** step after webhook:
   - Condition: If `plan` equals "Starter"
2. Add multiple WhatsApp actions:
   - One for each plan variant
3. Each sends a customized message

---

## Monitoring

**View Zapier Activity**:
1. Go to https://zapier.com/app/dashboard
2. Click your Zap
3. See all messages sent, any errors, timestamps

**View Leads in Supabase**:
1. Open Supabase → Table Editor
2. Go to `leads` table
3. Filter by `whatsapp_opt_in = true`
4. Verify phone numbers and emails

---

## Optional: Set Up Dedicated WhatsApp Bot

For a more polished experience, use a dedicated WhatsApp Business API account:

1. Create WhatsApp Business account at https://developers.facebook.com/
2. Get API credentials
3. Connect to Zapier with those credentials
4. This allows branded messages and better analytics

---

## Disabling Zapier

If you want to pause WhatsApp messages temporarily:

1. Go to https://zapier.com/app/dashboard
2. Find your Zap
3. Click the toggle to **OFF**
4. Messages will stop being sent (leads still captured in Supabase)

---

## Next Steps

- Optional: Set up Google Tag Manager (see GTM_SETUP.md)
- Optional: Set up Meta Pixel (see META_PIXEL_SETUP.md)
- When ready to deploy: Follow DEPLOYMENT_CHECKLIST.md
