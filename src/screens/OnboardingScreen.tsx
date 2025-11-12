import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { currencies, Currency } from '../constants/currencies';
import { updateSettings } from '../database';

interface OnboardingScreenProps {
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(currencies[0]); // Default to NGN

  const handleComplete = () => {
    updateSettings({
      currency: selectedCurrency.code,
      currencySymbol: selectedCurrency.symbol,
      hasCompletedOnboarding: true,
    });
    onComplete();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>T</Text>
          </View>
          <Text style={styles.title}>Welcome to Trakka</Text>
          <Text style={styles.subtitle}>Achieve Your Financial Goals, the Smart Way</Text>
        </View>

        {/* Features */}
        <View style={styles.featuresContainer}>
          <FeatureItem
            icon="📊"
            title="Real Analytics"
            description="Track spending, set limits, and achieve goals with data-driven insights"
          />
          <FeatureItem
            icon="🎯"
            title="Saving Goals"
            description="Create personalized savings goals and track your progress"
          />
          <FeatureItem
            icon="🏆"
            title="Stay Motivated"
            description="Earn badges for milestones and achievements"
          />
        </View>

        {/* Currency Selection */}
        <View style={styles.currencySection}>
          <Text style={styles.sectionTitle}>Select Your Currency</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencyScroll}>
            {currencies.map((currency) => (
              <TouchableOpacity
                key={currency.code}
                style={[
                  styles.currencyCard,
                  selectedCurrency.code === currency.code && styles.currencyCardSelected,
                ]}
                onPress={() => setSelectedCurrency(currency)}
              >
                <Text style={styles.currencyFlag}>{currency.flag}</Text>
                <Text style={styles.currencyCode}>{currency.code}</Text>
                <Text style={styles.currencySymbol}>{currency.symbol}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* CTA Button */}
        <View style={styles.ctaContainer}>
          <Button title="Let's Go!" onPress={handleComplete} size="large" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

interface FeatureItemProps {
  icon: string;
  title: string;
  description: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ icon, title, description }) => (
  <Card style={styles.featureCard}>
    <Text style={styles.featureIcon}>{icon}</Text>
    <Text style={styles.featureTitle}>{title}</Text>
    <Text style={styles.featureDescription}>{description}</Text>
  </Card>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.xxl,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  logoText: {
    ...typography.h1,
    fontSize: 64,
    color: colors.background,
    fontWeight: '800',
  },
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  featuresContainer: {
    marginBottom: spacing.xl,
  },
  featureCard: {
    marginBottom: spacing.md,
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  featureIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  featureTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  featureDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  currencySection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  currencyScroll: {
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  currencyCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginRight: spacing.md,
    alignItems: 'center',
    minWidth: 80,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  currencyCardSelected: {
    borderColor: colors.secondary,
    backgroundColor: colors.cardLight,
  },
  currencyFlag: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  currencyCode: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  currencySymbol: {
    ...typography.small,
    color: colors.textSecondary,
  },
  ctaContainer: {
    marginTop: spacing.lg,
  },
});
