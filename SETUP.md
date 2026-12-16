# Google sign-in and AI design assistant setup

The portfolio is hosted on GitHub Pages. Firebase Authentication handles Google sign-in, and a Firebase callable Cloud Function calls OpenAI without exposing the OpenAI API key to site visitors.

## 1. Create a Firebase project

1. Create a project at [Firebase Console](https://console.firebase.google.com/).
2. Register a Web app in Project settings and copy its Firebase web configuration.
3. In `app.js`, replace the four `YOUR_FIREBASE_...` values with the Web app's `apiKey`, `authDomain`, `projectId`, and `appId`. Firebase web configuration is public client configuration; do not put Gemini credentials here.
4. In **Authentication → Sign-in method**, enable **Google**.
5. In **Authentication → Settings → Authorized domains**, add `wellanand012.github.io`.
6. In Google Cloud Console, configure the OAuth consent screen if Google prompts you to do so. Use the Firebase-managed OAuth client for the Google provider.

## 2. Configure and deploy the backend

Cloud Functions deployment requires a Firebase project on the Blaze plan and the Firebase CLI.

```sh
npm install -g firebase-tools
firebase login
firebase use --add
firebase functions:secrets:set OPENAI_API_KEY
```

When prompted, paste a newly created OpenAI API key directly into the terminal prompt. Never add it to source files, GitHub, chat, or `app.js`. If an API key was previously shared in a chat or other public place, revoke it and create a replacement first.

From the portfolio folder, deploy the function:

```sh
firebase deploy --only functions:askDesignAssistant
```

The callable function requires a signed-in Firebase user and validates the question length. The OpenAI key is stored as a Firebase secret and is only available to the backend function.

## 3. Restrict the Firebase web API key

In Google Cloud Console, restrict the Firebase Web API key to the portfolio's HTTP referrers:

- `https://wellanand012.github.io/*`
- `https://wellanand012.github.io/interior-design-portfolio/*`

Restrict its APIs to the Firebase APIs required by Authentication and Functions. Firebase web API keys identify the project; they are not substitutes for user authentication or backend secret protection.

## 4. Verify

Open the GitHub Pages site, sign in with Google, then ask a design question. The assistant does not store chat history. Review Firebase billing and OpenAI usage limits before sharing the assistant publicly.
