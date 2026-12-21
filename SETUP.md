# Google sign-in and Gemini assistant setup

The portfolio uses Firebase Authentication for Google sign-in and Firebase AI Logic for Gemini. This uses the Gemini Developer API on the Spark plan; no Firebase Cloud Function, Blaze upgrade, or Gemini API key in browser code is needed. Firebase App Check with reCAPTCHA Enterprise protects the public web app.

## Step 1: Enable Firebase AI Logic

Open the Firebase AI Logic setup page for project `planning-with-ai-f784e`: https://console.firebase.google.com/project/planning-with-ai-f784e/ailogic/ . Select **Get started**, choose **Gemini Developer API**, and complete the guided setup for the existing Firebase Web app. Keep the Firebase project on Spark. The configured `gemini-4-hydrogen` model is available without enabling billing.

## Step 2: Configure App Check for the public site

Firebase AI Logic requires App Check for public web access. In Google Cloud Console, select project `planning-with-ai-f784e`, open **Security → reCAPTCHA**, and create a **Web / score-based** reCAPTCHA Enterprise key for `wellanand012.github.io`. Do not enable a checkbox challenge.

In Firebase Console, open **Security → App Check → Apps**, register the portfolio Web app with the reCAPTCHA Enterprise provider, and use that key. Confirm **Firebase AI Logic** enforcement is enabled in the App Check **APIs** tab.

Copy the reCAPTCHA Enterprise **site key** (public key) into `recaptchaSiteKey` in `app.js`, replacing `YOUR_RECAPTCHA_ENTERPRISE_SITE_KEY`. Never put the reCAPTCHA secret key or service-account credentials in website code or chat.

## Step 3: Publish and verify

Commit/publish the updated `app.js` through GitHub Pages, open the live site, sign in with Google, then ask a defensive cybersecurity or secure software question. If App Check rejects a request, verify the site key matches the registered web app and that the production domain is on the reCAPTCHA key.

Gemini Developer API usage is subject to Google's free-tier quotas and data-use terms. Check the current limits before sharing the assistant widely. The assistant does not store chat history.
