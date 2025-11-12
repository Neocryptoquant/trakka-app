import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { Card } from '../components/Card';

export const WalletScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Web3 Wallets</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card style={styles.infoCard}>
          <Text style={styles.infoIcon}>🔜</Text>
          <Text style={styles.infoTitle}>Coming Soon!</Text>
          <Text style={styles.infoText}>
            Web3 wallet integration is currently in development. Soon you'll be able to:
          </Text>

          <View style={styles.featuresList}>
            <FeatureItem text="Connect your Solana wallets" />
            <FeatureItem text="View SOL and USDC balances" />
            <FeatureItem text="Auto-import transactions from blockchain" />
            <FeatureItem text="Track DeFi positions and staking" />
            <FeatureItem text="Send and receive crypto" />
          </View>

          <View style={styles.securityNote}>
            <Text style={styles.securityIcon}>🔒</Text>
            <Text style={styles.securityText}>
              We will never ask for your private keys or seed phrase
            </Text>
          </View>
        </Card>

        <Card style={styles.placeholderCard}>
          <View style={styles.walletPlaceholder}>
            <Text style={styles.walletIcon}>👛</Text>
            <Text style={styles.walletLabel}>Main Savings</Text>
            <Text style={styles.walletAddress}>4aB2...E1f9</Text>
            <Text style={styles.walletBalance}>10.5 SOL</Text>
          </View>
        </Card>

        <Card style={styles.placeholderCard}>
          <View style={styles.walletPlaceholder}>
            <Text style={styles.walletIcon}>💰</Text>
            <Text style={styles.walletLabel}>Solana DeFi Wallet</Text>
            <Text style={styles.walletAddress}>GkL5...9hT7</Text>
            <Text style={styles.walletBalance}>2,500.75 USDC</Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

interface FeatureItemProps {
  text: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ text }) => (
  <View style={styles.featureItem}>
    <Text style={styles.featureBullet}>•</Text>
    <Text style={styles.featureText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingTop: 0,
    paddingBottom: spacing.xxl,
  },
  infoCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    marginBottom: spacing.lg,
  },
  infoIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  infoTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  infoText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  featuresList: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  featureBullet: {
    ...typography.body,
    color: colors.secondary,
    marginRight: spacing.sm,
    fontWeight: '700',
  },
  featureText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardLight,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    width: '100%',
  },
  securityIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  securityText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  placeholderCard: {
    marginBottom: spacing.md,
    opacity: 0.5,
  },
  walletPlaceholder: {
    alignItems: 'center',
  },
  walletIcon: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  walletLabel: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  walletAddress: {
    ...typography.caption,
    color: colors.textMuted,
    fontFamily: 'monospace',
    marginBottom: spacing.sm,
  },
  walletBalance: {
    ...typography.h3,
    color: colors.secondary,
  },
});
