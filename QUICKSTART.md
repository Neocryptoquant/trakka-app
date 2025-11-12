# Trakka - Quick Start Guide

## Run Your App in 3 Steps

### Step 1: Navigate to the project
```bash
cd trakka-app
```

### Step 2: Start the development server
```bash
npm start
```

### Step 3: Open on your device
Choose one of the following:

#### Option A: Use Expo Go (Easiest)
1. Install **Expo Go** from:
   - [App Store](https://apps.apple.com/app/expo-go/id982107779) (iOS)
   - [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent) (Android)
2. Scan the QR code from your terminal
3. The app will load on your device

#### Option B: Use Android Emulator
```bash
npm run android
```

#### Option C: Use iOS Simulator (macOS only)
```bash
npm run ios
```

#### Option D: Run in Web Browser
```bash
npm run web
```

## First Time Using the App

1. **Onboarding Screen**
   - Choose your preferred currency (NGN, USD, EUR, etc.)
   - Tap "Let's Go!" to continue

2. **Add Your First Transaction**
   - Tap the **+** button in the bottom navigation
   - Select Income or Expense
   - Enter amount and category
   - Tap "Save Transaction"

3. **Create a Savings Goal**
   - Go to **Goals** tab
   - Tap "+ Add Goal"
   - Enter goal name and target amount
   - Track your progress and make deposits

4. **View Analytics**
   - Go to **Analytics** tab
   - See spending breakdown by category
   - Switch between Weekly, Monthly, or All Time views

## Troubleshooting

### Metro bundler won't start?
Clear cache and restart:
```bash
npx expo start -c
```

### App crashes on startup?
Check that all dependencies are installed:
```bash
npm install
```

### Can't see changes?
Make sure to save your files and reload the app:
- **iOS**: Press `Cmd+R` in simulator or shake device
- **Android**: Press `R` twice or shake device
- **Web**: Refresh browser (Cmd/Ctrl + R)

## Tips for Development

- Changes auto-reload when you save files
- Use `console.log()` to debug (visible in terminal)
- Shake your device to open the developer menu
- Press `j` in terminal to open debugger

## Next Steps

- Customize the app theme in `src/constants/theme.ts`
- Add more default categories in `src/database/index.ts`
- Explore the codebase and make it your own!

---

Enjoy using Trakka! 🎉
