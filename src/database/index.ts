import * as SQLite from 'expo-sqlite';
import { Transaction, Category, SavingsGoal, UserSettings } from '../types';

const db = SQLite.openDatabaseSync('trakka.db');

export const initDatabase = () => {
  try {
    // Create transactions table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create categories table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        icon TEXT,
        color TEXT
      );
    `);

    // Create savings goals table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS savings_goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        targetAmount REAL NOT NULL,
        currentAmount REAL NOT NULL DEFAULT 0,
        deadline TEXT,
        createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create settings table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY CHECK(id = 1),
        currency TEXT NOT NULL DEFAULT 'NGN',
        currencySymbol TEXT NOT NULL DEFAULT '₦',
        monthlyIncome REAL,
        hasCompletedOnboarding INTEGER DEFAULT 0
      );
    `);

    // Insert default settings if not exists
    const settings = db.getFirstSync('SELECT * FROM settings WHERE id = 1');
    if (!settings) {
      db.runSync(
        'INSERT INTO settings (id, currency, currencySymbol, hasCompletedOnboarding) VALUES (1, ?, ?, ?)',
        ['NGN', '₦', 0]
      );
    }

    // Insert default categories if table is empty
    const categoryCount = db.getFirstSync('SELECT COUNT(*) as count FROM categories') as { count: number };
    if (categoryCount.count === 0) {
      const defaultCategories = [
        { name: 'Food', type: 'expense', color: '#FF6B6B' },
        { name: 'Transport', type: 'expense', color: '#4ECDC4' },
        { name: 'Entertainment', type: 'expense', color: '#FFE66D' },
        { name: 'Data/Airtime', type: 'expense', color: '#A8DADC' },
        { name: 'Shopping', type: 'expense', color: '#F1FAEE' },
        { name: 'Salary', type: 'income', color: '#06D6A0' },
        { name: 'Freelance', type: 'income', color: '#118AB2' },
        { name: 'Other', type: 'expense', color: '#8D99AE' },
      ];

      defaultCategories.forEach(cat => {
        db.runSync(
          'INSERT INTO categories (name, type, color) VALUES (?, ?, ?)',
          [cat.name, cat.type, cat.color]
        );
      });
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

// Transactions
export const addTransaction = (transaction: Omit<Transaction, 'id' | 'createdAt'>): number => {
  const result = db.runSync(
    'INSERT INTO transactions (type, amount, category, description, date) VALUES (?, ?, ?, ?, ?)',
    [transaction.type, transaction.amount, transaction.category, transaction.description, transaction.date]
  );
  return result.lastInsertRowId;
};

export const getTransactions = (limit?: number): Transaction[] => {
  const query = limit
    ? `SELECT * FROM transactions ORDER BY date DESC, createdAt DESC LIMIT ${limit}`
    : 'SELECT * FROM transactions ORDER BY date DESC, createdAt DESC';
  return db.getAllSync(query) as Transaction[];
};

export const getTransactionsByDateRange = (startDate: string, endDate: string): Transaction[] => {
  return db.getAllSync(
    'SELECT * FROM transactions WHERE date >= ? AND date <= ? ORDER BY date DESC',
    [startDate, endDate]
  ) as Transaction[];
};

export const deleteTransaction = (id: number): void => {
  db.runSync('DELETE FROM transactions WHERE id = ?', [id]);
};

// Categories
export const addCategory = (category: Omit<Category, 'id'>): number => {
  const result = db.runSync(
    'INSERT INTO categories (name, type, icon, color) VALUES (?, ?, ?, ?)',
    [category.name, category.type, category.icon || null, category.color || null]
  );
  return result.lastInsertRowId;
};

export const getCategories = (type?: 'income' | 'expense'): Category[] => {
  if (type) {
    return db.getAllSync('SELECT * FROM categories WHERE type = ? ORDER BY name', [type]) as Category[];
  }
  return db.getAllSync('SELECT * FROM categories ORDER BY name') as Category[];
};

export const deleteCategory = (id: number): void => {
  db.runSync('DELETE FROM categories WHERE id = ?', [id]);
};

// Savings Goals
export const addSavingsGoal = (goal: Omit<SavingsGoal, 'id' | 'createdAt'>): number => {
  const result = db.runSync(
    'INSERT INTO savings_goals (name, targetAmount, currentAmount, deadline) VALUES (?, ?, ?, ?)',
    [goal.name, goal.targetAmount, goal.currentAmount, goal.deadline || null]
  );
  return result.lastInsertRowId;
};

export const updateSavingsGoal = (id: number, currentAmount: number): void => {
  db.runSync('UPDATE savings_goals SET currentAmount = ? WHERE id = ?', [currentAmount, id]);
};

export const getSavingsGoals = (): SavingsGoal[] => {
  return db.getAllSync('SELECT * FROM savings_goals ORDER BY createdAt DESC') as SavingsGoal[];
};

export const deleteSavingsGoal = (id: number): void => {
  db.runSync('DELETE FROM savings_goals WHERE id = ?', [id]);
};

// Settings
export const getSettings = (): UserSettings => {
  const settings = db.getFirstSync('SELECT * FROM settings WHERE id = 1') as any;
  return {
    currency: settings.currency,
    currencySymbol: settings.currencySymbol,
    monthlyIncome: settings.monthlyIncome,
    hasCompletedOnboarding: settings.hasCompletedOnboarding === 1,
  };
};

export const updateSettings = (settings: Partial<UserSettings>): void => {
  const updates: string[] = [];
  const values: any[] = [];

  if (settings.currency !== undefined) {
    updates.push('currency = ?');
    values.push(settings.currency);
  }
  if (settings.currencySymbol !== undefined) {
    updates.push('currencySymbol = ?');
    values.push(settings.currencySymbol);
  }
  if (settings.monthlyIncome !== undefined) {
    updates.push('monthlyIncome = ?');
    values.push(settings.monthlyIncome);
  }
  if (settings.hasCompletedOnboarding !== undefined) {
    updates.push('hasCompletedOnboarding = ?');
    values.push(settings.hasCompletedOnboarding ? 1 : 0);
  }

  if (updates.length > 0) {
    db.runSync(`UPDATE settings SET ${updates.join(', ')} WHERE id = 1`, values);
  }
};

export default db;
