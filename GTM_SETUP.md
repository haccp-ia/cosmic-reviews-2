# Google Tag Manager Setup

Configure Google Tag Manager to track user interactions, conversions, and landing page performance.

---

## Overview

Google Tag Manager (GTM) allows you to:
- Track page views and user interactions without modifying code
- Measure form submissions and sign-ups
- Track clicks on pricing cards, CTA buttons
- Send data to Google Analytics, Meta Pixel, and other platforms
- Test changes before deploying

**Timeline**: 15-20 minutes to set up

---

## Prerequisites

- Google account (free)
- Google Analytics account (free)
- Supabase project (to verify data capture)

---

## Step 1: Create GTM Container

1. Go to https://tagmanager.google.com
2. Click **Create Account**
3. **Account Name**: `Cosmic Reviews 2`
4. **Container Name**: `Website`
5. **Target Platform**: Choose **Web**
6. Accept Terms of Service
7. Click **Create**

You'll receive a GTM ID like: `GTM-XXXXXX`

---

## Step 2: Add GTM ID to Environment

1. Open `D:\COSMIC2\.env.local`
2. Find: `VITE_GTM_ID=GTM-XXXXXX`
3. Replace with your GTM ID from Step 1
4. Save file
5. Hard refresh browser: **Ctrl+Shift+R**

---

## Step 3: Verify GTM Code in HTML

Check that GTM is properly installed in your landing page.

Open `D:\COSMIC2\public\index.html` and search for:

```html
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXX"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
```

This should already be in the HTML file. If the GTM ID in the code shows `GTM-XXXXXX`, you need to update it.

**Proper approach**: Environment variables are injected at build time. When you deploy to Netlify, set the `VITE_GTM_ID` environment variable there, and Netlify will inject it into the HTML.

**For local testing**: The GTM tag in the HTML file should reference your actual GTM ID or use a script that reads from `import.meta.env.VITE_GTM_ID`.

---

## Step 4: Create Tags in GTM

Back in Google Tag Manager:

### Tag 1: Page View Tracking

1. Click **Tags** (left sidebar)
2. Click **New**
3. **Tag Configuration**: Google Analytics: GA4 Configuration
4. **Measurement ID**: (You'll get this from Google Analytics)
5. **Trigger**: Page View (built-in)
6. Name: `GA4 Page View`
7. Save

### Tag 2: Form Submission

1. Click **New Tag**
2. **Tag Configuration**: Google Analytics: GA4 Event
3. **Event Name**: `form_submission`
4. **Measurement ID**: (Same as above)
5. **Trigger**: Create new trigger:
   - Trigger Type: **Form Submission**
   - Form ID: `lead-form` (must match form ID in HTML)
   - Name: `Form Submit Trigger`
6. Name tag: `GA4 Form Submission`
7. Save

### Tag 3: Button Click Tracking

1. Click **New Tag**
2. **Tag Configuration**: Google Analytics: GA4 Event
3. **Event Name**: `button_click`
4. **Event Parameters**:
   - Add parameter: `button_name` = `{{Click Element ID}}`
5. **Trigger**: Create new trigger:
   - Trigger Type: **Click - All Elements**
   - Wait for Tags: 1000ms
   - Check Validation: Only fire when button is clicked
6. Name tag: `GA4 Button Click`
7. Save

---

## Step 5: Connect to Google Analytics

### Create GA4 Property

1. Go to https://analytics.google.com
2. Click **Admin** (bottom left)
3. Click **Create Property**
4. **Property Name**: `Cosmic Reviews 2`
5. **Reporting Time Zone**: Your timezone
6. **Currency**: USD (or your currency)
7. Create property
8. You'll get a **Measurement ID** (starts with `G-`)
9. Copy this ID

### Add GA4 Measurement ID to GTM

1. Go back to Google Tag Manager
2. Go to **Tags**
3. Edit the GA4 tags you created above
4. Paste the Measurement ID from Google Analytics
5. Save each tag

---

## Step 6: Publish GTM Container

1. In Google Tag Manager, click **Submit** (top right)
2. **Version Name**: `v1 - Initial Setup`
3. **Version Description**: `Page views, form submissions, button clicks`
4. Click **Publish**

Your GTM container is now live.

---

## Step 7: Test GTM in Browser

1. Open landing page: https://your-domain.com (or localhost for testing)
2. Open browser console: **F12** → **Console** tab
3. Paste this command to check if GTM is loaded:
   ```javascript
   console.log(window.dataLayer);
   ```
4. You should see an array with page view data
5. Fill out the form and submit
6. You should see a `form_submission` event in dataLayer
7. Click a button
8. You should see a `button_click` event

---

## Step 8: Verify Data in Google Analytics

1. Go to https://analytics.google.com
2. Go to your property
3. Click **Real-time** (left sidebar)
4. Open your landing page in a new tab
5. You should see real-time visitors and events
6. Fill out form
7. You should see `form_submission` event appear in real-time

---

## Advanced: Custom Events

Track specific user actions beyond form submissions:

### Track Pricing Plan Views

Add to GTM:
1. New Tag: `GA4 Event`
2. Event Name: `view_pricing`
3. Trigger: When user scrolls to pricing section
4. Add parameter: `plan_type` = pricing plan name

### Track CTA Clicks

1. New Tag: `GA4 Event`
2. Event Name: `cta_click`
3. Trigger: Clicks on "Get Started", "Request Demo", etc.
4. Add parameter: `cta_text` = button text

### Track Scroll Depth

1. New Tag: `GA4 Event`
2. Event Name: `scroll_depth`
3. Trigger: When user scrolls to 25%, 50%, 75%, 100%
4. Add parameter: `scroll_percentage` = percentage

---

## Debugging

### GTM Not Showing Events

**Check 1**: Is GTM ID correct?
```javascript
// In browser console
console.log(window.gtag);
```

**Check 2**: Is container published?
- Go to https://tagmanager.google.com
- Click your container
- Check "Latest published version" shows your changes

**Check 3**: Enable GTM Debug Mode
1. Go to GTM
2. Click **Preview** (top button)
3. Enter your website URL
4. A debug panel appears showing all tags firing in real-time

### GA4 Not Receiving Data

**Check 1**: Measurement ID correct?
- Verify in GTM tags that Measurement ID matches GA4 property

**Check 2**: Real-time report lag
- GA4 real-time reports can take 10-30 seconds to appear

**Check 3**: Check dataLayer
```javascript
// In browser console
dataLayer.push({event: 'test_event'});
console.log(dataLayer);
```

---

## Useful GA4 Reports

Once GTM is working:

- **Realtime**: Current visitors and events
- **Users**: Total users, returning users, new users
- **Engagement**: Average session duration, bounce rate
- **Conversions**: Form submissions, button clicks
- **Traffic Sources**: Where visitors come from (organic, referral, direct)
- **Pages and Screens**: Most visited pages, scroll depth

---

## Optional: Connect to Other Platforms

GTM can forward data to multiple platforms:

**Meta Pixel**:
1. New Tag: Meta Pixel
2. Pixel ID: (from Meta)
3. Track standard events like `Purchase`, `Lead`

**Slack Notifications**:
1. New Tag: Slack webhook
2. Send notification when form submitted
3. Useful for sales team alerts

---

## Troubleshooting Checklist

- [ ] GTM ID is correct in `.env.local`
- [ ] GTM container is published (not in preview)
- [ ] GA4 Measurement ID is in all GA4 tags
- [ ] Form has correct ID `lead-form` in HTML
- [ ] Browser cache cleared (Ctrl+Shift+R)
- [ ] dataLayer shows events in console
- [ ] GA4 real-time report shows visitors
- [ ] All tags are enabled (check "Status" column in GTM)

---

## Next Steps

- Optional: Set up Meta Pixel (see META_PIXEL_SETUP.md)
- Optional: Set up Zapier WhatsApp bot (see ZAPIER_SETUP.md)
- When ready: Deploy to Netlify per DEPLOYMENT_CHECKLIST.md
- Monitor performance in Google Analytics regularly
