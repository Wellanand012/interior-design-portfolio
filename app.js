import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js";

const firebaseConfig = {
    apiKey: "AIzaSyA5W6S783oofwRnfrX07Q-54toKpHsQHFw",
    authDomain: "planning-with-ai-f784e.firebaseapp.com",
    projectId: "planning-with-ai-f784e",
    appId: "1:934815202981:web:76f4bbbc43fda3f4e8d74c"
};

const signInButton = document.getElementById("google-signin");
const signOutButton = document.getElementById("google-signout");
const accountName = document.getElementById("account-name");
const launcher = document.getElementById("assistant-launcher");
const panel = document.getElementById("assistant-panel");
const closeButton = document.getElementById("assistant-close");
const form = document.getElementById("assistant-form");
const input = document.getElementById("assistant-input");
const sendButton = document.getElementById("assistant-send");
const messages = document.getElementById("assistant-messages");
const status = document.getElementById("assistant-status");

const configured = !Object.values(firebaseConfig).some(value => value.startsWith("YOUR_"));
let currentUser = null;
let askDesignAssistant = null;

function setStatus(message) {
    status.textContent = message;
}

function addMessage(text, role) {
    const message = document.createElement("div");
    message.className = `assistant-message${role === "user" ? " user" : ""}`;
    message.textContent = text;
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
}

function updateAuthUI(user) {
    currentUser = user;
    signInButton.hidden = Boolean(user);
    signOutButton.hidden = !user;
    accountName.hidden = !user;
    accountName.textContent = user ? (user.displayName || user.email || "Signed in") : "";
    input.disabled = !user;
    sendButton.disabled = !user;
    if (!user) {
          setStatus(configured ? "Sign in with Google to chat." : "Google sign-in setup is not complete yet.");
    } else {
          setStatus("You're signed in. Ask a design question.");
    }
}

launcher.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    launcher.setAttribute("aria-expanded", String(opening));
    if (opening) input.focus();
});

closeButton.addEventListener("click", () => {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
});

signInButton.addEventListener("click", async () => {
    if (!configured || !window.interiorAuth) {
          setStatus("Google sign-in setup is not complete. Please contact the site owner.");
          return;
    }

                                signInButton.disabled = true;
    setStatus("Opening Google sign-in…");
    try {
          const provider = new GoogleAuthProvider();
          provider.setCustomParameters({ prompt: "select_account" });
          await signInWithPopup(window.interiorAuth, provider);
    } catch (error) {
          console.error("Google sign-in failed:", error);
          setStatus(error.code === "auth/popup-closed-by-user"
                          ? "Sign-in was cancelled."
                          : "Google sign-in failed. Please try again.");
    } finally {
          signInButton.disabled = false;
    }
});

signOutButton.addEventListener("click", async () => {
    if (!window.interiorAuth) return;
    try {
          await signOut(window.interiorAuth);
    } catch (error) {
          console.error("Google sign-out failed:", error);
          setStatus("Sign-out failed. Please try again.");
    }
});

form.addEventListener("submit", async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    if (!currentUser) {
          setStatus("Please sign in with Google before chatting.");
          return;
    }
    if (!askDesignAssistant) {
          setStatus("The AI assistant is not configured yet.");
          return;
    }

                        addMessage(question, "user");
    input.value = "";
    input.disabled = true;
    sendButton.disabled = true;
    setStatus("Thinking about your space…");

                        try {
                              const result = await askDesignAssistant({ question });
                              if (typeof result.data.answer !== "string" || !result.data.answer.trim()) {
                                      throw new Error("The assistant returned an empty answer.");
                              }
                              addMessage(result.data.answer, "assistant");
                              setStatus("Ask another design question whenever you're ready.");
                        } catch (error) {
                              console.error("Design assistant request failed:", error);
                              addMessage("Sorry, I couldn't answer just now. Please try again in a moment.", "assistant");
                              setStatus(error.code === "functions/unauthenticated"
                                              ? "Your sign-in expired. Sign in with Google again."
                                              : "The assistant couldn't respond. Please try again.");
                        } finally {
                              input.disabled = !currentUser;
                              sendButton.disabled = !currentUser;
                              if (currentUser) input.focus();
                        }
});

if (configured) {
    try {
          const app = initializeApp(firebaseConfig);
          const auth = getAuth(app);
          const functions = getFunctions(app, "us-central1");
          window.interiorAuth = auth;
          askDesignAssistant = httpsCallable(functions, "askDesignAssistant");
          onAuthStateChanged(auth, updateAuthUI, error => {
                  console.error("Unable to read Google sign-in state:", error);
                  setStatus("Could not check sign-in status. Please refresh the page.");
          });
    } catch (error) {
          console.error("Firebase initialization failed:", error);
          signInButton.disabled = true;
          setStatus("Firebase configuration is invalid. Please contact the site owner.");
    }
} else {
    signInButton.disabled = true;
    updateAuthUI(null);
}
