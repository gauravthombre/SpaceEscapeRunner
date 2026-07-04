# 🚀 Space Escape Runner

A simple 2D asteroid-dodging arcade game built with **React Native** and **Expo**. Move your spaceship left and right to dodge falling asteroids, survive as long as you can, and beat your high score!

![Platform](https://img.shields.io/badge/platform-Android-brightgreen)
![Expo](https://img.shields.io/badge/built%20with-Expo-000020?logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-TypeScript-61DAFB?logo=react)

---

## 🎮 About the Game

Space Escape Runner is a beginner-friendly arcade game where asteroids fall continuously from the top of the screen. Use the on-screen controls to move your spaceship and avoid getting hit. Every asteroid you dodge increases your score — but one collision ends the game.

**Features:**
- Smooth animated spaceship movement
- Continuously falling, rotating asteroids
- Real-time collision detection
- Score tracking with persistent high score (saved locally on device)
- Game Over screen with final score and restart option
- Modern gradient-based UI, built entirely with React Native Views (no external image assets)

---

## 🛠️ Tech Stack

- **React Native** — core UI framework
- **Expo (SDK, Expo Router)** — development tooling and file-based navigation
- **TypeScript** — type-safe component logic
- **expo-linear-gradient** — gradient backgrounds and UI elements
- **@react-native-async-storage/async-storage** — persistent local high score storage
- **React Native Animated API** — smooth ship movement, asteroid rotation, and glow effects

---

## 📂 Project Structure

```
SpaceEscapeRunner/
├── app/
│   ├── (tabs)/
│   │   └── index.tsx      # Main game screen
│   └── _layout.tsx
├── assets/
├── components/
├── constants/
├── hooks/
├── app.json                # Expo app configuration
├── eas.json                 # EAS Build configuration
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS, v18+)
- npm (comes with Node.js)
- [Expo Go app](https://expo.dev/go) installed on your Android/iOS device (for quick testing)

### Installation

Clone the repository:

```bash
git clone https://github.com/gauravthombre/SpaceEscapeRunner.git
cd SpaceEscapeRunner
```

Install dependencies:

```bash
npm install
```

### Running the App

Start the development server:

```bash
npx expo start
```

Scan the QR code shown in the terminal using the **Expo Go** app on your phone (make sure your phone and computer are on the same Wi-Fi network).

---

## 📱 Building for Android

This project uses **EAS Build** to generate installable Android files.

Install the EAS CLI (one-time, global install):

```bash
npm install -g eas-cli
eas login
```

Build a testable APK:

```bash
eas build --platform android --profile preview
```

Build a Play Store–ready AAB:

```bash
eas build --platform android --profile production
```

Once complete, download links are printed in the terminal and also available at your [Expo dashboard](https://expo.dev).

---

## 🕹️ How to Play

1. Tap **Start Game**.
2. Use the **◀ / ▶** buttons to move your spaceship left and right.
3. Dodge the falling asteroids — each one that passes safely adds **+1** to your score.
4. Colliding with an asteroid ends the game and shows your final score.
5. Tap **Restart Game** to try again and beat your high score.

---

## 📌 Roadmap / Ideas for Future Improvements

- [ ] Increasing asteroid speed over time (difficulty scaling)
- [ ] Multiple simultaneous asteroids
- [ ] Sound effects and background music
- [ ] Pause/resume functionality
- [ ] Power-ups (shields, slow-motion, etc.)
- [ ] Global leaderboard using a backend service

---

## 📄 License

This project is open source and available for personal and educational use.

---

## 👤 Author

**Gaurav Thombre**
GitHub: [@gauravthombre](https://github.com/gauravthombre)
