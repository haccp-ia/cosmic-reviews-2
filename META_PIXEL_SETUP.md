# Meta Pixel Setup

Configure Meta Pixel to track conversions, retarget website visitors, and measure ad campaign performance.

---

## Overview

Meta Pixel allows you to:
- Track conversions (form submissions, sign-ups)
- Build audiences for Facebook/Instagram retargeting ads
- Measure ROAS (Return on Ad Spend) for campaigns
- Optimize ad delivery based on conversion events
- Create lookalike audiences

**Timeline**: 10-15 minutes to set up

---

## Prerequisites

- Meta/Facebook account (free)
- Meta Business Manager (free, https://business.facebook.com)
- Supabase project for verification

---

## Step 1: Create Meta Pixel

1. Go to https://business.facebook.com
2. Click **All tools** → **Events Manager**
3. Click **Data Sources** → **Add Data Source** → **Web**
4. Select **Set up Pixel**
5. **Pixel Name**: `Cosmic Reviews 2`
6. **Website URL**: `https://your-domain.com`
7. Click **Create Pixel**

You'll receive a **Pixel ID** (a number like `123456789`)

---

## Step 2: Add Pixel ID to Environment

1. Open `D:\COSMIC2\.env.local`
2. Find: `VITE_META_PIXEL_ID=your-pixel-id-here`
3. Replace with your Pixel ID from Step 1
4. Save file
5. Hard refresh browser: **Ctrl+Shift+R**

---

## Step 3: Verify Meta Pixel Code in HTML

Open `D:\COSMIC2\public\index.html` and verify Meta Pixel script is present:

```html
<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
...
fbq('init', 'YOUR_PIXEL_ID_HERE');
fbq('track', 'PageView');
</script>
<!-- End Meta Pixel Code -->
```

This should already exist. If Pixel ID shows placeholder, Netlify will inject it at build time via `VITE_META_PIXEL_ID`.

---

## Step 4: Add Events to Track

In Meta Pixel, you can track standard events. Make sure these are implemented:

### Event 1: Page View (Automatic)
- Fires on every page load
- Already configured with `fbq('track', 'PageView')`

### Event 2: Form Submission (Lead)

In `public/js/api-updated.js`, after form submission succeeds:

```javascript
// Track form submission as Lead conversion
if (typeof fbq !== 'undefined') {
  fbq('track', 'Lead', {
    value: 0.00,
    currency: 'USD'
  });
}
```

This is already in the updated API module, but verify it's being called.

### Event 3: View Content (Pricing)

Add to HTML when user views pricing section:

```javascript
// In public/js/landing.js or inline script
fbq('track', 'ViewContent', {
  content_name: 'Pricing',
  content_type: 'product'
});
```

### Event 4: Add to Cart (Start Trial)

When user clicks "Get Started" or "Start Free Trial":

```javascript
fbq('track', 'AddToCart', {
  content_name: 'Starter Plan',
  content_type: 'product',
  value: 29.00,
  currency: 'USD'
});
```

---

## Step 5: Test Pixel in Pixel Helper

1. Install **Meta Pixel Helper** Chrome extension:
   - Go to Chrome Web Store
   - Search "Meta Pixel Helper"
   - Add to Chrome

2. Open your landing page
3. Click Pixel Helper icon (top right)
4. You should see:
   - Pixel ID confirmed
   - `PageView` event fired
   - Blue checkmark next to pixel name

5. Fill out and submit form
6. You should see `Lead` event fire
7. Check Network tab for request to `graph.facebook.com` with conversion data

---

## Step 6: Verify in Meta Events Manager

1. Go to https://business.facebook.com/events
2. Select your pixel
3. Go to **Test Events**
4. Open your website in another tab
5. Fill out form
6. Go back to Events Manager
7. You should see:
   - PageView count increasing
   - Lead event showing recent conversions
   - Test event received indicator

---

## Step 7: Create Conversion

For Meta to optimize ads, designate which event is your conversion goal:

1. In Events Manager, go to **Conversions**
2. Click **Create Conversion**
3. **Event**: Select `Lead`
4. **Conversion Window**: 7 days
5. Save

This tells Meta ads to optimize for form submissions.

---

## Step 8: Build Retargeting Audience

Create an audience of website visitors to retarget with ads:

1. Go to **Audiences** (left sidebar)
2. Click **Create Audience** → **Website Traffic**
3. **Pixel**: Select your pixel
4. **Include people who...**: Visited your website
5. **Time Window**: Last 30 days
6. **Audience Name**: `Cosmic Website Visitors`
7. Audience size should show estimated reach
8. Save

This audience automatically includes anyone who visits your landing page.

---

## Step 9: Build Conversion Audience (Optional)

Create an audience of people who converted:

1. **Create Audience** → **Website Traffic**
2. **Include people who...**: Completed a Lead conversion
3. **Time Window**: Last 30 days
4. **Audience Name**: `Cosmic Converters`
5. Save

Use this for exclusive offers or VIP messaging.

---

## Step 10: Add Pixel to Instagram Ads (Optional)

If you plan to run Instagram ads:

1. Go to **Ads Manager**
2. Create campaign
3. **Campaign Objective**: Conversions
4. In ad set settings, look for **Pixel Conversions**
5. Select your pixel
6. Select `Lead` as conversion event
7. Meta will optimize ad delivery to people most likely to convert

---

## Troubleshooting

### "Pixel Helper shows no pixel"

**Solution**:
1. Verify Pixel ID is correct in `.env.local`
2. Hard refresh: **Ctrl+Shift+R**
3. Check browser console for errors:
   ```javascript
   console.log(fbq);
   ```
4. Should show a function, not `undefined`

### "Events not showing in Test Events"

**Solution**:
1. In Pixel Helper, check that pixel fires on pageload
2. Verify Events Manager shows correct pixel selected
3. Try test again - allow 10-20 seconds for data to sync
4. Check Network tab (F12 → Network):
   - Should see POST request to `facebook.com`
   - Should show conversion data in request

### "Audiences showing 0 members"

**Solution**:
1. Wait 24-48 hours for audience to build
2. Meta needs time to collect visitor data
3. Confirm pixel is firing (use Pixel Helper)
4. Check audience settings are correct

### "Lead event not firing"

**Solution**:
1. Verify form ID is `lead-form` in HTML
2. Check `api-updated.js` includes:
   ```javascript
   if (typeof fbq !== 'undefined') {
     fbq('track', 'Lead');
   }
   ```
3. Check Network tab to see if POST goes to `graph.facebook.com`
4. Verify Pixel ID in code matches created pixel

---

## Standard Events Reference

Meta Pixel recognizes these standard events:

| Event | Use Case | Example |
|-------|----------|---------|
| `PageView` | User views page | Automatic |
| `Lead` | Form submission | Lead form submitted |
| `ViewContent` | User views product/pricing | User scrolls to pricing |
| `AddToCart` | User starts trial/upgrade | User clicks "Get Started" |
| `InitiateCheckout` | User begins purchase | User enters payment info |
| `Purchase` | Conversion complete | User purchases plan |
| `Subscribe` | Recurring payment | User enters subscription |

Use `fbq('track', 'EventName')` to fire any of these.

---

## Advanced: Conversion Window & Attribution

**Conversion Window**: How long after ad click a conversion counts
- 7-day window (default): conversion within 7 days of click
- 1-day window: conversion within 24 hours
- 28-day window: conversion within 4 weeks (for longer sales cycles)

**Attribution Model**: How credit is distributed across touchpoints
- Last-click: Credit goes to last ad clicked
- First-click: Credit goes to first ad seen
- Linear: Distribute credit equally

For lead generation, 7-day last-click is typical.

---

## Monitoring Performance

**Key Metrics**:
- **Cost Per Lead**: Total ad spend ÷ leads
- **ROAS**: Revenue from conversions ÷ ad spend
- **Conversion Rate**: Conversions ÷ clicks
- **Audience Size**: People eligible for retargeting

**View in Ads Manager**:
1. Go to https://ads.facebook.com
2. Campaign → Performance
3. Columns show: Impressions, Clicks, Cost Per Lead, ROAS

---

## Optional: Custom Conversions (Advanced)

If you want to track specific user behaviors not covered by standard events:

1. In Events Manager, go to **Custom Conversions**
2. Click **Create Custom Conversion**
3. Choose source: **Pixel**
4. **Rule**: URL contains `/dashboard` (to track logins)
5. **Conversion Name**: `Partner Login`
6. Save

---

## GDPR & Privacy Compliance

⚠️ **Important**: Meta Pixel collects user data. Ensure compliance:

1. **Disclosure**: Your privacy policy must mention Meta Pixel
2. **Consent**: Users must consent to pixel data collection
3. **Opt-out**: Users must have ability to opt out of tracking

Example privacy policy text:
```
"We use Meta Pixel to track conversions and understand how users 
interact with our website. This helps us improve our services and 
run targeted advertising. You can opt out of Meta's tracking at 
www.facebook.com/settings/ads."
```

---

## Next Steps

- Optional: Set up Google Tag Manager (see GTM_SETUP.md)
- Optional: Set up Zapier WhatsApp bot (see ZAPIER_SETUP.md)
- Create ad campaigns targeting your audiences
- Monitor ROAS and conversion metrics
- Optimize ad creative based on performance
- When ready: Deploy to Netlify per DEPLOYMENT_CHECKLIST.md
