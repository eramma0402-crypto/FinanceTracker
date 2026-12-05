
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, ScrollView
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import ApiSettings from './ApiSettings';
import SettingsMenu, {SettingsIcon} from './SettingsMenu';
import SettingsScreen from './SettingsScreen';
import NotificationSettings from './Notifications';

const STORAGE_KEY = 'finance_transactions';

const demoTransactions = [
  {
    id: 1,
    name: 'Salary',
    amount: 1500,
    category: 'Income',
    date: 'December 5, 2026',
    status: 'Completed',
    description: 'Monthly salary payment'
  },
  {
    id: 2,
    name: 'Groceries',
    amount: -50,
    category: 'Shopping',
    date: 'December 6, 2026',
    status: 'Completed',
    description: 'Weekly grocery purchase'
  }
];

export default function App() {
  const [screen, setScreen] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [account, setAccount] = useState(null);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [storedData, setStoredData] = useState('');
  const [storageStatus, setStorageStatus] = useState('Loading...');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);

      if (data !== null) {
        setTransactions(JSON.parse(data));
        setStorageStatus('Data restored from local storage');
      } else {
        setTransactions(demoTransactions);
        setStorageStatus('Demo data - not saved yet');
      }
    } catch (error) {
      setStorageStatus('Unable to load data');
    } finally {
      setReady(true);
    }
  }

  async function saveData() {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
      );

      setStorageStatus('Data saved successfully');
    } catch (error) {
      setStorageStatus('Storage error: ' + error.message);
    }
  }

  async function viewStorage() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);

      setStoredData(
        data ? JSON.stringify(JSON.parse(data), null, 2)
          : 'No saved data'
      );

      navigate('storage');
    } catch (error) {
      setStorageStatus('Unable to read local storage');
    }
  }

  function navigate(next) {
    setScreen(next);
    setMessage('');
    setPassword('');
  }

  function handleSubmit() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage('Enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }

    if (screen === 'signup') {
      if (!username.trim()) {
        setMessage('Enter your username.');
        return;
      }

      setAccount({ username, email, password });
      navigate('login');
      setMessage('Account created successfully!');
    } else {
      if (
        account &&
        account.email === email &&
        account.password === password
      ) {
        navigate('home');
      } else {
        setMessage(
          'Invalid email or password. Please sign up first.'
        );
      }
    }
  }

  function openDetails(item) {
    setSelected(item);
    navigate('detail');
  }

  function money(amount) {
    return '$' + Math.abs(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  const balance = transactions.reduce(
    (total, item) => total + item.amount, 0
  );

  function Button({ title, onPress }) {
    return (
      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
      >
        <Text style={styles.buttonText}>{title}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.content}>

          <View style={styles.logo}>
            <Text style={styles.logoText}>$</Text>
          </View>

          <Text style={styles.brand}>FinanceTracker</Text>

          <Text style={styles.subtitle}>
            Manage your money with confidence
          </Text>

          {screen === 'home' && <SettingsIcon onPress={() => navigate('settings')} />}
          {screen === 'settings' ? <SettingsMenu navigate={navigate} />
          : screen === 'preferences' ? <SettingsScreen onBack={() => navigate('settings')} />
          : screen === 'notifications' ? <><NotificationSettings /><Button title="Back to Settings" onPress={() => navigate('settings')} /></>
          : screen === 'rates' ? <><ApiSettings /><Button title="Back to Settings" onPress={() => navigate('settings')} /></>
          : screen === 'home' ? (
            <>
              <View style={styles.card}>
                <Text style={styles.heading}>
                  Welcome, {account?.username}!
                </Text>

                <Text style={styles.label}>Total Balance</Text>

                <Text style={styles.balance}>
                  {balance < 0 ? '-' : ''}{money(balance)}
                </Text>

                <Text style={styles.storageStatus}>
                  {storageStatus}
                </Text>
              </View>

              <Text style={styles.sectionTitle}>
                Recent Transactions
              </Text>

              {transactions.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.transaction}
                  onPress={() => openDetails(item)}
                >
                  <View style={styles.transactionIcon}>
                    <Text style={styles.iconText}>
                      {item.amount >= 0 ? '+' : '-'}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.transactionName}>
                      {item.name}
                    </Text>
                    <Text style={styles.small}>
                      {item.category}
                    </Text>
                  </View>

                  <Text style={styles.amount}>
                    {item.amount >= 0 ? '+' : '-'}
                    {money(item.amount)}
                  </Text>

                  <Text style={styles.arrow}>›</Text>
                </TouchableOpacity>
              ))}

              {ready && (
                <>
                  <Button title="Save Data" onPress={saveData} />

                  <Button
                    title="View Local Storage"
                    onPress={viewStorage}
                  />

                  <Button
                    title="Restore Saved Data"
                    onPress={loadData}
                  />
                </>
              )}

              <Button
                title="Log Out"
                onPress={() => navigate('login')}
              />
            </>

          ) : screen === 'storage' ? (

            <View style={styles.card}>
              <Text style={styles.heading}>
                Local Storage
              </Text>

              <Text style={styles.storageStatus}>
                AsyncStorage - Saved Data
              </Text>

              <Text style={styles.label}>Storage Key</Text>

              <Text style={styles.detailValue}>
                {STORAGE_KEY}
              </Text>

              <View style={styles.jsonBox}>
                <Text selectable style={styles.jsonText}>
                  {storedData}
                </Text>
              </View>

              <Button
                title="Back to Home"
                onPress={() => navigate('home')}
              />
            </View>

          ) : screen === 'detail' && selected ? (

            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => navigate('home')}
              >
                <Text style={styles.back}>
                  ‹ Back to Home
                </Text>
              </TouchableOpacity>

              <Text style={styles.heading}>
                Transaction Details
              </Text>

              <Text style={styles.detailName}>
                {selected.name}
              </Text>

              <Text style={styles.balance}>
                {selected.amount >= 0 ? '+' : '-'}
                {money(selected.amount)}
              </Text>

              {[
                ['Category', selected.category],
                ['Date', selected.date],
                ['Status', selected.status],
                ['Description', selected.description]
              ].map(([label, value]) => (
                <View key={label} style={styles.detailRow}>
                  <Text style={styles.small}>{label}</Text>
                  <Text style={styles.detailValue}>{value}</Text>
                </View>
              ))}

              <Button
                title="Back to Home"
                onPress={() => navigate('home')}
              />
            </View>

          ) : (

            <View style={styles.card}>
              <Text style={styles.heading}>
                {screen === 'login'
                  ? 'Welcome Back'
                  : 'Create Account'}
              </Text>

              {screen === 'signup' && (
                <>
                  <Text style={styles.label}>Username</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your username"
                    value={username}
                    onChangeText={setUsername}
                  />
                </>
              )}

              <Text style={styles.label}>Email</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <Text style={styles.label}>Password</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              {!!message && (
                <Text style={[
                  styles.message,
                  message.includes('successfully') &&
                  { color: '#16A34A' }
                ]}>
                  {message}
                </Text>
              )}

              <Button
                title={screen === 'login' ? 'Log In' : 'Sign Up'}
                onPress={handleSubmit}
              />

              <TouchableOpacity
                onPress={() =>
                  navigate(screen === 'login' ? 'signup' : 'login')
                }
              >
                <Text style={styles.link}>
                  {screen === 'login'
                    ? "Don't have an account? Sign Up"
                    : 'Already have an account? Log In'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.footer}>
            FinanceTracker © 2026
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDF4'
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center'
  },
  content: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    padding: 24
  },
  logo: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: '#15803D',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: 'bold'
  },
  brand: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#14532D',
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: '#DCFCE7'
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 24,
    textAlign: 'center'
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    color: '#0F172A',
    fontSize: 14
  },
  button: {
    backgroundColor: '#15803D',
    borderRadius: 10,
    padding: 16,
    marginTop: 12
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16
  },
  link: {
    color: '#15803D',
    textAlign: 'center',
    marginTop: 22,
    fontSize: 13,
    fontWeight: '600'
  },
  message: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: 10
  },
  balance: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#15803D',
    marginVertical: 10
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#14532D',
    marginTop: 22,
    marginBottom: 12
  },
  transaction: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCFCE7'
  },
  transactionIcon: {
    backgroundColor: '#DCFCE7',
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  iconText: {
    color: '#15803D',
    fontSize: 22,
    fontWeight: 'bold'
  },
  transactionName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0F172A'
  },
  small: {
    color: '#64748B',
    fontSize: 12
  },
  amount: {
    color: '#15803D',
    fontSize: 13,
    fontWeight: 'bold'
  },
  arrow: {
    fontSize: 30,
    color: '#15803D',
    marginLeft: 10
  },
  back: {
    color: '#15803D',
    fontWeight: 'bold',
    marginBottom: 22
  },
  detailName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A'
  },
  detailRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  detailValue: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '600',
    marginTop: 5
  },
  storageStatus: {
    color: '#15803D',
    backgroundColor: '#DCFCE7',
    padding: 12,
    borderRadius: 8,
    fontSize: 13,
    marginVertical: 12,
    textAlign: 'center'
  },
  jsonBox: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 10,
    marginTop: 15
  },
  jsonText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 19
  },
  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 25,
    fontSize: 12
  }
});
