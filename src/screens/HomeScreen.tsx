import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { Card } from '../components/Card';
import {
  getTransactions,
  getSavingsGoals,
  getSettings,
  getTransactionsByDateRange,
} from '../database';
import { Transaction, SavingsGoal } from '../types';
import { formatCurrency, calculatePercentage } from '../utils/formatUtils';
import { formatDateShort, getMonthStart, getMonthEnd } from '../utils/dateUtils';

export const HomeScreen = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [settings, setSettings] = useState({ currencySymbol: '₦', currency: 'NGN' });
  const [monthlyStats, setMonthlyStats] = useState({
    income: 0,
    expense: 0,
    savingsProgress: 0,
    savingsTarget: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadData = () => {
    // Load settings
    const userSettings = getSettings();
    setSettings(userSettings);

    // Load recent transactions
    const allTransactions = getTransactions(10);
    setTransactions(allTransactions);

    // Load goals
    const savingsGoals = getSavingsGoals();
    setGoals(savingsGoals.slice(0, 2)); // Show only first 2 goals

    // Calculate monthly stats
    const monthStart = getMonthStart();
    const monthEnd = getMonthEnd();
    const monthTransactions = getTransactionsByDateRange(monthStart, monthEnd);

    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalTarget = savingsGoals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSaved = savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);

    setMonthlyStats({
      income,
      expense,
      savingsProgress: totalSaved,
      savingsTarget: totalTarget,
    });
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
    setRefreshing(false);
  };

  const savingsPercentage = calculatePercentage(
    monthlyStats.savingsProgress,
    monthlyStats.savingsTarget
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.secondary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hi there!</Text>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>

        {/* Monthly Savings Progress */}
        <Card style={styles.savingsCard}>
          <Text style={styles.cardTitle}>Monthly Savings Progress</Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${Math.min(savingsPercentage, 100)}%` }]} />
            </View>
            <Text style={styles.progressText}>{savingsPercentage}%</Text>
          </View>
          <Text style={styles.savingsAmount}>
            {formatCurrency(monthlyStats.savingsProgress, settings.currencySymbol)} / {formatCurrency(monthlyStats.savingsTarget, settings.currencySymbol)}
          </Text>
        </Card>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Income</Text>
            <Text style={[styles.statValue, { color: colors.success }]}>
              {formatCurrency(monthlyStats.income, settings.currencySymbol)}
            </Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Expenses</Text>
            <Text style={[styles.statValue, { color: colors.error }]}>
              {formatCurrency(monthlyStats.expense, settings.currencySymbol)}
            </Text>
          </Card>
        </View>

        {/* My Goals */}
        {goals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>My Goals</Text>
            {goals.map(goal => (
              <Card key={goal.id} style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <Text style={styles.goalProgress}>
                    {calculatePercentage(goal.currentAmount, goal.targetAmount)}%
                  </Text>
                </View>
                <View style={styles.goalProgressBar}>
                  <View
                    style={[
                      styles.goalProgressFill,
                      {
                        width: `${Math.min(
                          calculatePercentage(goal.currentAmount, goal.targetAmount),
                          100
                        )}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.goalAmount}>
                  {formatCurrency(goal.currentAmount, settings.currencySymbol)} / {formatCurrency(goal.targetAmount, settings.currencySymbol)}
                </Text>
              </Card>
            ))}
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {transactions.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No transactions yet</Text>
              <Text style={styles.emptySubtext}>Tap the + button to add your first transaction</Text>
            </Card>
          ) : (
            transactions.map(transaction => (
              <Card key={transaction.id} style={styles.transactionCard}>
                <View style={styles.transactionLeft}>
                  <View style={[styles.categoryIcon, { backgroundColor: colors.cardLight }]}>
                    <Text style={styles.categoryIconText}>
                      {transaction.category.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.transactionCategory}>{transaction.category}</Text>
                    <Text style={styles.transactionDescription}>{transaction.description}</Text>
                    <Text style={styles.transactionDate}>{formatDateShort(transaction.date)}</Text>
                  </View>
                </View>
                <Text
                  style={[
                    styles.transactionAmount,
                    { color: transaction.type === 'income' ? colors.success : colors.error },
                  ]}
                >
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount, settings.currencySymbol)}
                </Text>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  headerTitle: {
    ...typography.h1,
    color: colors.text,
  },
  savingsCard: {
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 12,
    backgroundColor: colors.cardLight,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginRight: spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.secondary,
  },
  progressText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
  savingsAmount: {
    ...typography.h3,
    color: colors.text,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  statValue: {
    ...typography.h3,
    fontSize: 18,
    fontWeight: '700',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  goalCard: {
    marginBottom: spacing.md,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  goalName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  goalProgress: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
  goalProgressBar: {
    height: 8,
    backgroundColor: colors.cardLight,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  goalProgressFill: {
    height: '100%',
    backgroundColor: colors.secondary,
  },
  goalAmount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  categoryIconText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
  },
  transactionCategory: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  transactionDescription: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  transactionDate: {
    ...typography.small,
    color: colors.textMuted,
  },
  transactionAmount: {
    ...typography.body,
    fontWeight: '700',
  },
});
