# Google sign-in and Gemini assistant setup

The portfolio uses Firebase Authentication for Google sign-in and a Firebase callable Cloud Function to call the Gemini API. The Gemini API key stays in Firebase Secret Manager and is never sent to the browser.

## 1. Firebase Authentication

The Firebase Web App configuration is already set in `app.js` for project `planning-with-ai-f784e`. In Firebase Console, enable Google under **Authentication → Sign-in method** and add `wellanand012.github.io` under **Authentication → Settings → Authorized domains**.

## 2. Create and store a Gemini API key

Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey). Keep it private; do not put it in `app.js`, GitHub, or chat. Restrict the key to the Gemini API where the console allows API restrictions.

Cloud Functions deployment requires the Firebase project to use the Blaze plan and the Firebase CLI. From the project folder:

```sh
npm install -g firebase-tools
firebase login
firebase use --add
firebase functions:secrets:set GEMINI_API_KEY
```

Paste the Gemini API key directly at the terminal prompt. Never share it in chat or commit it to source control.

## 3. Deploy the assistant

From the project folder, deploy the callable function:

```sh
firebase deploy --only functions:askDesignAssistant
```

The function uses Google's Interactions API with Gemini 4 Hydrogen. It disables server-side conversation storage, requires a signed-in Firebase user, and validates question length. The function runs on Node.js 20 and uses the built-in `fetch`; no additional npm package is required.

## 4. Verify

Open the GitHub Pages site, sign in with Google, and ask a defensive cybersecurity or secure software question. Review Gemini API quotas and Firebase billing before sharing the assistant publicly. The assistant does not store chat history.
