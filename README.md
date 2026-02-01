# ☕ Cafe Finder App

A minimalist cafe discovery web application built with Firebase.

## 🚀 Live Demo
**[View Live App](https://cafefinder-91624.web.app/)**

## ✨ Features
- User Authentication (Signup/Login/Logout)
- Browse cafes with ratings and locations
- Add new cafes (authenticated users only)
- Real-time search functionality
- Delete cafes you added
- Responsive and aesthetic design

## 🛠️ Tech Stack
- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Firebase
- **Database**: Firestore (NoSQL)
- **Authentication**: Firebase Auth
- **Hosting**: Firebase Hosting

## 🔧 Firebase Services Used
1. Firebase Authentication
2. Cloud Firestore Database
3. Firebase Hosting
4. Firebase Security Rules

## 📁 Project Structure
cafe-finder-app/
├── public/
│ ├── index.html # Main application
│ ├── styles.css # Styles
│ └── app.js # Firebase logic
├── firebase.json # Firebase configuration
├── firestore.rules # Database security rules
└── README.md # This file

## 🚀 Getting Started

### Prerequisites
- Firebase account
- Git

### Local Development
1. Clone the repo:
```bash
git clone https://github.com/YOUR_USERNAME/cafe-finder-app.git
cd cafe-finder-app
```

3. Firebase setup (optional but required for Auth & Firestore):
- Create a Firebase project and register a Web App in the Firebase Console
- Copy the provided Firebase config and replace the `firebaseConfig` object in `public/index.html`

## 🚀 Deploy
1. Install & login to Firebase CLI:
```bash
npm install -g firebase-tools
firebase login
```
2. Initialize hosting (first time) and deploy:
```bash
firebase init hosting    # choose your project, set public directory to `public`
firebase deploy --only hosting
```

## 🧭 What you'll learn
- Firebase Authentication
- Firestore CRUD operations & real-time listeners
- Hosting with Firebase and writing security rules

## ⚙️ App Functions (User Actions)
Below is a concise list of actions a user can perform in the app and any important constraints:

- **Sign up** — Create an account with name, email, and password (passwords must be at least 6 characters).
- **Log in** — Sign in with email and password.
- **Log out** — Sign out of your account.
- **Browse cafes** — View cafes with name, location, rating (1–5) and optional image.
- **Search** — Filter cafes in real-time by name or location using the search bar.
- **Add a cafe** — Authenticated users can add a cafe (name, location, rating, image optional); ratings must be between 1 and 5.
- **Delete a cafe** — You can delete only the cafes you have added (owner-only delete).
- **Real-time updates** — New cafes and changes appear instantly for all users.
- **View profile display name** — When logged in, your display name or email prefix is shown in the UI.

> Note: Some features require Firebase configuration (Auth & Firestore) and are only available when the app is connected to your Firebase project.

## 🧩 Troubleshooting & Notes
- Client API keys are public for Firebase web apps; secure access is enforced via your Firestore security rules.
- If data or auth doesn't work, verify the Firebase config in `public/index.html` and check `firestore.rules`.

## Contributing
Contributions are welcome — open an issue or a PR with a clear description of changes.

**Author:** Shreeya M