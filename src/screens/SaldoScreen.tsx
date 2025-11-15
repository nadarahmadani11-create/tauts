import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {databaseService} from '../database/database';
import {authService} from '../services/authService';

interface SaldoScreenProps {
  navigation: any;
}

const SaldoScreen: React.FC<SaldoScreenProps> = ({navigation}) => {
  const [balanceDetails, setBalanceDetails] = useState({
    totalMasuk: 0,
    totalKeluar: 0,
    saldo: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const userId = await authService.getCurrentUserId();
      if (!userId) {
        Alert.alert('Error', 'User tidak ditemukan. Silakan login ulang.');
        return;
      }

      await databaseService.initDB();
      const details = await databaseService.getBalanceDetails(userId);
      setBalanceDetails(details);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Gagal memuat data saldo');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });

    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Saldo</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Memuat...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saldo</Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.saldoCard}>
          <View style={styles.saldoIconContainer}>
            <Icon name="account-balance-wallet" size={64} color="#8B4513" />
          </View>
          <Text style={styles.saldoLabel}>Saldo Anda</Text>
          <Text
            style={[
              styles.saldoAmount,
              {color: balanceDetails.saldo >= 0 ? '#8B4513' : '#A0522D'},
            ]}>
            {formatCurrency(balanceDetails.saldo)}
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, {backgroundColor: '#F5E6D3'}]}>
              <Icon name="arrow-downward" size={32} color="#8B4513" />
            </View>
            <Text style={styles.statLabel}>Total Pemasukan</Text>
            <Text style={[styles.statAmount, {color: '#8B4513'}]}>
              {formatCurrency(balanceDetails.totalMasuk)}
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, {backgroundColor: '#F5E6D3'}]}>
              <Icon name="arrow-upward" size={32} color="#A0522D" />
            </View>
            <Text style={styles.statLabel}>Total Pengeluaran</Text>
            <Text style={[styles.statAmount, {color: '#A0522D'}]}>
              {formatCurrency(balanceDetails.totalKeluar)}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Icon name="info" size={20} color="#8B4513" />
            <Text style={styles.infoText}>
              Saldo = Total Pemasukan - Total Pengeluaran
            </Text>
          </View>
        </View>

        {balanceDetails.totalMasuk === 0 && balanceDetails.totalKeluar === 0 && (
          <View style={styles.emptyContainer}>
            <Icon name="account-balance-wallet" size={64} color="#DEB887" />
            <Text style={styles.emptyText}>Belum ada transaksi</Text>
            <Text style={styles.emptySubtext}>
              Mulai tambahkan transaksi untuk melihat saldo
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5E6D3',
  },
  header: {
    backgroundColor: '#8B4513',
    padding: 24,
    paddingTop: 60,
    paddingBottom: 24,
    elevation: 5,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  saldoCard: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 36,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 8,
    borderWidth: 3,
    borderColor: '#DEB887',
  },
  saldoIconContainer: {
    marginBottom: 20,
  },
  saldoLabel: {
    fontSize: 18,
    color: '#654321',
    marginBottom: 12,
    fontWeight: '600',
  },
  saldoAmount: {
    fontSize: 40,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 16,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 18,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.15,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#DEB887',
  },
  statIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  statLabel: {
    fontSize: 13,
    color: '#654321',
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: '600',
  },
  statAmount: {
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: '#DEB887',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    borderLeftWidth: 5,
    borderLeftColor: '#8B4513',
    elevation: 2,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  infoText: {
    flex: 1,
    fontSize: 15,
    color: '#654321',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 19,
    fontWeight: '600',
    color: '#654321',
    marginTop: 18,
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#8B4513',
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default SaldoScreen;

