import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, borderRadius, typography } from '../constants/theme';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { getSavingsGoals, addSavingsGoal, updateSavingsGoal, deleteSavingsGoal, getSettings } from '../database';
import { SavingsGoal } from '../types';
import { formatCurrency, calculatePercentage } from '../utils/formatUtils';

export const GoalsScreen = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [settings, setSettings] = useState({ currencySymbol: '₦' });
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showDeposit, setShowDeposit] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadData = () => {
    const userSettings = getSettings();
    setSettings(userSettings);

    const savingsGoals = getSavingsGoals();
    setGoals(savingsGoals);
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

  const handleAddGoal = () => {
    if (!newGoalName.trim()) {
      Alert.alert('Error', 'Please enter a goal name');
      return;
    }

    const targetAmount = parseFloat(newGoalTarget);
    if (!targetAmount || targetAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid target amount');
      return;
    }

    try {
      addSavingsGoal({
        name: newGoalName.trim(),
        targetAmount,
        currentAmount: 0,
      });
      setNewGoalName('');
      setNewGoalTarget('');
      setShowAddGoal(false);
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to add goal');
    }
  };

  const handleDeposit = () => {
    if (!selectedGoal) return;

    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const newAmount = selectedGoal.currentAmount + amount;
    if (newAmount > selectedGoal.targetAmount) {
      Alert.alert(
        'Confirm',
        'This deposit exceeds your target. Do you want to continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            onPress: () => {
              updateSavingsGoal(selectedGoal.id, newAmount);
              setDepositAmount('');
              setShowDeposit(false);
              setSelectedGoal(null);
              loadData();
            },
          },
        ]
      );
    } else {
      updateSavingsGoal(selectedGoal.id, newAmount);
      setDepositAmount('');
      setShowDeposit(false);
      setSelectedGoal(null);
      loadData();
    }
  };

  const handleDeleteGoal = (goal: SavingsGoal) => {
    Alert.alert(
      'Delete Goal',
      `Are you sure you want to delete "${goal.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteSavingsGoal(goal.id);
            loadData();
          },
        },
      ]
    );
  };

  const openDepositModal = (goal: SavingsGoal) => {
    setSelectedGoal(goal);
    setShowDeposit(true);
  };

  const activeGoals = goals.filter(g => g.currentAmount < g.targetAmount);
  const completedGoals = goals.filter(g => g.currentAmount >= g.targetAmount);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Savings Goals</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowAddGoal(true)}>
          <Text style={styles.addButtonText}>+ Add Goal</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.secondary} />}
      >
        {/* Active Goals */}
        {activeGoals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Goals</Text>
            {activeGoals.map(goal => (
              <Card key={goal.id} style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <TouchableOpacity onPress={() => handleDeleteGoal(goal)}>
                    <Text style={styles.deleteButton}>×</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${Math.min(calculatePercentage(goal.currentAmount, goal.targetAmount), 100)}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {calculatePercentage(goal.currentAmount, goal.targetAmount)}%
                  </Text>
                </View>

                <Text style={styles.goalAmount}>
                  {formatCurrency(goal.currentAmount, settings.currencySymbol)} / {formatCurrency(goal.targetAmount, settings.currencySymbol)}
                </Text>

                <Button
                  title="Make a Deposit"
                  onPress={() => openDepositModal(goal)}
                  size="small"
                  variant="outline"
                  style={styles.depositButton}
                />
              </Card>
            ))}
          </View>
        )}

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed Goals</Text>
            {completedGoals.map(goal => (
              <Card key={goal.id} style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedBadgeText}>✓ Completed</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleDeleteGoal(goal)}>
                    <Text style={styles.deleteButton}>×</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.goalName}>{goal.name}</Text>
                <Text style={styles.goalAmount}>
                  {formatCurrency(goal.currentAmount, settings.currencySymbol)} / {formatCurrency(goal.targetAmount, settings.currencySymbol)}
                </Text>
              </Card>
            ))}
          </View>
        )}

        {goals.length === 0 && (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyText}>No savings goals yet</Text>
            <Text style={styles.emptySubtext}>Tap "Add Goal" to create your first savings goal</Text>
          </Card>
        )}
      </ScrollView>

      {/* Add Goal Modal */}
      <Modal visible={showAddGoal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New Goal</Text>

            <Text style={styles.inputLabel}>Goal Name</Text>
            <TextInput
              style={styles.modalInput}
              value={newGoalName}
              onChangeText={setNewGoalName}
              placeholder="e.g., New Laptop"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.inputLabel}>Target Amount</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>{settings.currencySymbol}</Text>
              <TextInput
                style={styles.amountInput}
                value={newGoalTarget}
                onChangeText={setNewGoalTarget}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowAddGoal(false);
                  setNewGoalName('');
                  setNewGoalTarget('');
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary]} onPress={handleAddGoal}>
                <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>Create Goal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Deposit Modal */}
      <Modal visible={showDeposit} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Make a Deposit</Text>
            {selectedGoal && (
              <Text style={styles.modalSubtitle}>{selectedGoal.name}</Text>
            )}

            <Text style={styles.inputLabel}>Amount to Deposit</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>{settings.currencySymbol}</Text>
              <TextInput
                style={styles.amountInput}
                value={depositAmount}
                onChangeText={setDepositAmount}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                autoFocus
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowDeposit(false);
                  setDepositAmount('');
                  setSelectedGoal(null);
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonPrimary]} onPress={handleDeposit}>
                <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>Deposit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  addButton: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  addButtonText: {
    ...typography.caption,
    color: colors.background,
    fontWeight: '600',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingTop: 0,
    paddingBottom: spacing.xxl,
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
    flex: 1,
  },
  deleteButton: {
    ...typography.h2,
    color: colors.textMuted,
    marginLeft: spacing.md,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 8,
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
    color: colors.secondary,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
  goalAmount: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  depositButton: {
    marginTop: spacing.sm,
  },
  completedBadge: {
    backgroundColor: colors.success,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  completedBadgeText: {
    ...typography.small,
    color: colors.background,
    fontWeight: '600',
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
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  modalSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  inputLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  modalInput: {
    backgroundColor: colors.cardLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.md,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  currencySymbol: {
    ...typography.h3,
    color: colors.text,
    marginRight: spacing.sm,
  },
  amountInput: {
    ...typography.h3,
    color: colors.text,
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    backgroundColor: colors.cardLight,
  },
  modalButtonPrimary: {
    backgroundColor: colors.secondary,
  },
  modalButtonText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  modalButtonTextPrimary: {
    color: colors.background,
  },
});
