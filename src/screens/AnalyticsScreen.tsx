import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart } from 'react-native-chart-kit';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { Card } from '../components/Card';
import { getTransactionsByDateRange, getSettings, getCategories } from '../database';
import { Transaction, CategorySpending } from '../types';
import { formatCurrency, calculatePercentage } from '../utils/formatUtils';
import { getMonthStart, getMonthEnd, getWeekStart, getWeekEnd } from '../utils/dateUtils';

const screenWidth = Dimensions.get('window').width;

type Period = 'week' | 'month' | 'all';

export const AnalyticsScreen = () => {
  const [period, setPeriod] = useState<Period>('month');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState({ currencySymbol: '₦' });
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategorySpending[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = () => {
    const userSettings = getSettings();
    setSettings(userSettings);

    let startDate = '';
    let endDate = '';

    if (period === 'week') {
      startDate = getWeekStart();
      endDate = getWeekEnd();
    } else if (period === 'month') {
      startDate = getMonthStart();
      endDate = getMonthEnd();
    } else {
      // All time - get first transaction date to now
      startDate = '2000-01-01';
      endDate = new Date().toISOString().split('T')[0];
    }

    const periodTransactions = getTransactionsByDateRange(startDate, endDate);
    const expenseTransactions = periodTransactions.filter(t => t.type === 'expense');
    setTransactions(expenseTransactions);

    // Calculate category breakdown
    const categoryMap = new Map<string, { amount: number; count: number }>();
    let total = 0;

    expenseTransactions.forEach(t => {
      const existing = categoryMap.get(t.category) || { amount: 0, count: 0 };
      categoryMap.set(t.category, {
        amount: existing.amount + t.amount,
        count: existing.count + 1,
      });
      total += t.amount;
    });

    setTotalSpent(total);

    // Get category colors
    const allCategories = getCategories();
    const categoryColors = new Map(allCategories.map(c => [c.name, c.color || colors.chartColors[0]]));

    const breakdown: CategorySpending[] = Array.from(categoryMap.entries())
      .map(([category, data], index) => ({
        category,
        amount: data.amount,
        percentage: calculatePercentage(data.amount, total),
        count: data.count,
        color: categoryColors.get(category) || colors.chartColors[index % colors.chartColors.length],
      }))
      .sort((a, b) => b.amount - a.amount);

    setCategoryBreakdown(breakdown);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [period])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
    setRefreshing(false);
  };

  const chartData = categoryBreakdown.map(item => ({
    name: item.category,
    amount: item.amount,
    color: item.color,
    legendFontColor: colors.text,
    legendFontSize: 12,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
      </View>

      {/* Period Toggle */}
      <View style={styles.periodToggle}>
        <TouchableOpacity
          style={[styles.periodButton, period === 'week' && styles.periodButtonActive]}
          onPress={() => setPeriod('week')}
        >
          <Text style={[styles.periodButtonText, period === 'week' && styles.periodButtonTextActive]}>
            Weekly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, period === 'month' && styles.periodButtonActive]}
          onPress={() => setPeriod('month')}
        >
          <Text style={[styles.periodButtonText, period === 'month' && styles.periodButtonTextActive]}>
            Monthly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodButton, period === 'all' && styles.periodButtonActive]}
          onPress={() => setPeriod('all')}
        >
          <Text style={[styles.periodButtonText, period === 'all' && styles.periodButtonTextActive]}>
            All Time
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.secondary} />}
      >
        {categoryBreakdown.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyText}>No data for this period</Text>
            <Text style={styles.emptySubtext}>Add some transactions to see your analytics</Text>
          </Card>
        ) : (
          <>
            {/* Total Spending Card */}
            <Card style={styles.totalCard}>
              <Text style={styles.totalLabel}>Total Spending</Text>
              <Text style={styles.totalAmount}>{formatCurrency(totalSpent, settings.currencySymbol)}</Text>
              <Text style={styles.totalSubtext}>{transactions.length} transactions</Text>
            </Card>

            {/* Pie Chart */}
            {chartData.length > 0 && (
              <Card style={styles.chartCard}>
                <Text style={styles.cardTitle}>Spending by Category</Text>
                <PieChart
                  data={chartData}
                  width={screenWidth - spacing.lg * 4}
                  height={220}
                  chartConfig={{
                    color: (opacity = 1) => `rgba(0, 229, 204, ${opacity})`,
                    labelColor: () => colors.text,
                  }}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="0"
                  hasLegend={false}
                  absolute
                />
              </Card>
            )}

            {/* Category Breakdown */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category Breakdown</Text>
              {categoryBreakdown.map((item, index) => (
                <Card key={index} style={styles.categoryCard}>
                  <View style={styles.categoryRow}>
                    <View style={styles.categoryLeft}>
                      <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                      <View>
                        <Text style={styles.categoryName}>{item.category}</Text>
                        <Text style={styles.categoryCount}>{item.count} transactions</Text>
                      </View>
                    </View>
                    <View style={styles.categoryRight}>
                      <Text style={styles.categoryAmount}>
                        {formatCurrency(item.amount, settings.currencySymbol)}
                      </Text>
                      <Text style={styles.categoryPercentage}>{item.percentage}%</Text>
                    </View>
                  </View>
                  <View style={styles.categoryProgressBar}>
                    <View style={[styles.categoryProgressFill, { width: `${item.percentage}%`, backgroundColor: item.color }]} />
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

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
  periodToggle: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: spacing.xs,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: colors.secondary,
  },
  periodButtonText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  periodButtonTextActive: {
    color: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingTop: 0,
    paddingBottom: spacing.xxl,
  },
  totalCard: {
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingVertical: spacing.lg,
  },
  totalLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  totalAmount: {
    ...typography.h1,
    fontSize: 36,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  totalSubtext: {
    ...typography.caption,
    color: colors.textMuted,
  },
  chartCard: {
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  cardTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.md,
    alignSelf: 'flex-start',
  },
  section: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  categoryCard: {
    marginBottom: spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.md,
  },
  categoryName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  categoryCount: {
    ...typography.small,
    color: colors.textMuted,
  },
  categoryRight: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
  },
  categoryPercentage: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  categoryProgressBar: {
    height: 4,
    backgroundColor: colors.cardLight,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  categoryProgressFill: {
    height: '100%',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.md,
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
});
