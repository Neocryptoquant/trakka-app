# Trakka - Expense Tracking App

A modern expense tracking mobile app built with React Native (Expo) for the Nigerian web3 ecosystem.

## Features

- **Local-First Storage**: All data stored securely on your device using SQLite
- **Expense & Income Tracking**: Manually add transactions with custom categories
- **Savings Goals**: Create and track progress towards your financial goals
- **Analytics**: Visual charts showing spending breakdown by category
- **Multi-Currency Support**: Choose your preferred currency (NGN, USD, EUR, etc.)
- **Web3 Ready**: Placeholder for future Solana wallet integration

## Tech Stack

- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **Database**: SQLite (expo-sqlite)
- **Navigation**: React Navigation (Bottom Tabs)
- **Charts**: react-native-chart-kit
- **Icons**: Expo Vector Icons

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo Go app on your mobile device (for testing)

### Installation

1. Navigate to the app directory:
   ```bash
   cd trakka-app
   ```

2. Dependencies are already installed. If you need to reinstall:
   ```bash
   npm install
   ```

### Running the App

#### Start the development server:
```bash
npm start
```

#### Run on specific platforms:

- **Android**:
  ```bash
  npm run android
  ```

- **iOS** (macOS only):
  ```bash
  npm run ios
  ```

- **Web**:
  ```bash
  npm run web
  ```

#### Using Expo Go:
1. Start the development server with `npm start`
2. Scan the QR code with Expo Go app
3. The app will load on your device

## Project Structure

```
trakka-app/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Button.tsx
│   │   └── Card.tsx
│   ├── constants/         # Theme and constants
│   │   ├── theme.ts
│   │   └── currencies.ts
│   ├── database/          # SQLite database logic
│   │   └── index.ts
│   ├── navigation/        # Navigation configuration
│   │   └── TabNavigator.tsx
│   ├── screens/           # App screens
│   │   ├── OnboardingScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── AddTransactionScreen.tsx
│   │   ├── GoalsScreen.tsx
│   │   ├── AnalyticsScreen.tsx
│   │   └── WalletScreen.tsx
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   └── utils/             # Utility functions
│       ├── dateUtils.ts
│       └── formatUtils.ts
├── App.tsx                # Main app entry point
└── package.json
```

## App Flow

1. **Onboarding**: First-time users select their preferred currency
2. **Home/Dashboard**: View balance, recent transactions, and savings progress
3. **Add Transaction**: Manually add income or expenses with categories
4. **Savings Goals**: Create and manage savings goals with deposit tracking
5. **Analytics**: View spending breakdown with charts and insights
6. **Wallet**: Placeholder for future web3 wallet integration

## Database Schema

### Tables:
- **transactions**: Stores all income and expense transactions
- **categories**: User-defined categories for transactions
- **savings_goals**: Savings goals with progress tracking
- **settings**: User preferences (currency, onboarding status)

## Customization

### Adding New Categories:
Users can add custom categories directly from the "Add Transaction" screen.

### Changing Currency:
Currently set during onboarding. To change later, you'll need to clear app data and re-onboard.

### Colors & Theme:
Edit `src/constants/theme.ts` to customize the app's appearance.

## Future Features (Roadmap)

- [ ] Solana wallet integration
- [ ] Automatic transaction import from blockchain
- [ ] DeFi position tracking
- [ ] Cloud backup/sync
- [ ] Budget alerts and notifications
- [ ] AI-powered spending insights
- [ ] Achievements and gamification

## Troubleshooting

### Database errors:
If you encounter database issues, try clearing the app data or reinstalling.

### Build errors:
Make sure all dependencies are installed:
```bash
npm install
```

### Metro bundler issues:
Clear the cache and restart:
```bash
npx expo start -c
```

## Contributing

This is a personal project. Feel free to fork and customize for your own use!

## License

MIT License - Feel free to use this code for your own projects.

## Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ for the Nigerian web3 community
