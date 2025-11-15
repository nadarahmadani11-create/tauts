import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {databaseService} from '../database/database';
import {authService} from '../services/authService';
import {Transaction} from '../types';

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({navigation}) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [balanceDetails, setBalanceDetails] = useState({
    totalMasuk: 0,
    totalKeluar: 0,
    saldo: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState<string>('');
  const [userPhoto, setUserPhoto] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const userId = await authService.getCurrentUserId();
      if (!userId) {
        Alert.alert('Error', 'User tidak ditemukan. Silakan login ulang.');
        return;
      }

      await databaseService.initDB();
      const [transactionsData, balanceData, detailsData, userData] = await Promise.all([
        databaseService.getAllTransactions(userId),
        databaseService.getBalance(userId),
        databaseService.getBalanceDetails(userId),
        authService.getCurrentUser(),
      ]);
      setTransactions(transactionsData);
      setBalance(balanceData);
      setBalanceDetails(detailsData);
      if (userData) {
        setUserName(userData.nama2210010 || '');
        setUserPhoto(userData.foto_profil2210010 || null);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      Alert.alert('Error', 'Gagal memuat data');
    }
  }, []);

  useEffect(() => {
    loadData();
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

  const handleDelete = async (id: number) => {
    const userId = await authService.getCurrentUserId();
    if (!userId) {
      Alert.alert('Error', 'User tidak ditemukan');
      return;
    }

    Alert.alert(
      'Hapus Transaksi',
      'Apakah Anda yakin ingin menghapus transaksi ini?',
      [
        {text: 'Batal', style: 'cancel'},
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await databaseService.deleteTransaction(id, userId);
              await loadData();
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus transaksi');
            }
          },
        },
      ]
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };


  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Selamat Pagi';
    } else if (hour < 17) {
      return 'Selamat Siang';
    } else if (hour < 20) {
      return 'Selamat Sore';
    } else {
      return 'Selamat Malam';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greetingText}>{getGreeting()}</Text>
            <Text style={styles.headerTitle}>
              {userName ? `Selamat Datang, ${userName}` : 'Catatan Keuangan'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.headerIcon}
            onPress={() => navigation.navigate('Profile')}>
            {userPhoto ? (
              <Image source={{uri: userPhoto}} style={styles.headerProfileImage} />
            ) : (
              <Image
                source={require('../../assets/nada.png')}
                style={styles.headerProfileImage}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.balanceCard}>
          <View style={styles.balanceTopSection}>
            <View style={styles.balanceHeaderRow}>
              <View style={styles.balanceIconCircle}>
                <Icon name="account-balance-wallet" size={36} color="#fff" />
              </View>
              <Text style={styles.balanceTitle}>Saldo Anda</Text>
            </View>
            <Text
              style={[
                styles.balanceAmount,
                {color: balance >= 0 ? '#8B4513' : '#A0522D'},
              ]}>
              {formatCurrency(balance)}
            </Text>
          </View>
          <View style={styles.balanceBottomSection}>
            <View style={[styles.balanceStatBox, styles.incomeBox]}>
              <View style={styles.balanceStatIcon}>
                <Icon name="arrow-downward" size={24} color="#fff" />
              </View>
              <View style={styles.balanceStatContent}>
                <Text style={styles.balanceStatLabel}>Pemasukan</Text>
                <Text style={styles.balanceStatValue}>
                  {formatCurrency(balanceDetails.totalMasuk)}
                </Text>
              </View>
            </View>
            <View style={[styles.balanceStatBox, styles.expenseBox]}>
              <View style={styles.balanceStatIcon}>
                <Icon name="arrow-upward" size={24} color="#fff" />
              </View>
              <View style={styles.balanceStatContent}>
                <Text style={styles.balanceStatLabel}>Pengeluaran</Text>
                <Text style={styles.balanceStatValue}>
                  {formatCurrency(balanceDetails.totalKeluar)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Aksi Cepat</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={[styles.quickActionCard, styles.incomeCard]}
              onPress={() =>
                navigation.navigate('AddTransaction', {defaultType: 'masuk'})
              }>
              <View style={styles.quickActionTop}>
                <View style={styles.quickActionIconWrapper}>
                  <Icon name="add-circle" size={40} color="#fff" />
                </View>
              </View>
              <View style={styles.quickActionBottom}>
                <Text style={styles.quickActionTitle}>Pemasukan</Text>
                <Text style={styles.quickActionSubtitle}>Tambah</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickActionCard, styles.expenseCard]}
              onPress={() =>
                navigation.navigate('AddTransaction', {defaultType: 'keluar'})
              }>
              <View style={styles.quickActionTop}>
                <View style={styles.quickActionIconWrapper}>
                  <Icon name="remove-circle" size={40} color="#fff" />
                </View>
              </View>
              <View style={styles.quickActionBottom}>
                <Text style={styles.quickActionTitle}>Pengeluaran</Text>
                <Text style={styles.quickActionSubtitle}>Tambah</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Statistik Keuangan</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, styles.statCardIncome]}>
              <View style={styles.statCardInner}>
                <View style={styles.statIconCircle}>
                  <Icon name="trending-up" size={36} color="#fff" />
                </View>
                <Text style={styles.statLabel}>Total Pemasukan</Text>
                <Text style={[styles.statAmount, {color: '#8B4513'}]}>
                  {formatCurrency(balanceDetails.totalMasuk)}
                </Text>
              </View>
            </View>
            <View style={[styles.statCard, styles.statCardExpense]}>
              <View style={styles.statCardInner}>
                <View style={styles.statIconCircle}>
                  <Icon name="trending-down" size={36} color="#fff" />
                </View>
                <Text style={styles.statLabel}>Total Pengeluaran</Text>
                <Text style={[styles.statAmount, {color: '#A0522D'}]}>
                  {formatCurrency(balanceDetails.totalKeluar)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Menu Grid */}
        <View style={styles.menuContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.menuScroll}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('Saldo')}>
              <View style={[styles.menuIconContainer, styles.menuIconSaldo]}>
                <Icon name="account-balance-wallet" size={28} color="#fff" />
              </View>
              <Text style={styles.menuText}>Saldo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('Profile')}>
              <View style={[styles.menuIconContainer, styles.menuIconProfile]}>
                <Icon name="person" size={28} color="#fff" />
              </View>
              <Text style={styles.menuText}>Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('AddTransaction')}>
              <View style={[styles.menuIconContainer, styles.menuIconAdd]}>
                <Icon name="add-circle" size={28} color="#fff" />
              </View>
              <Text style={styles.menuText}>Tambah</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('Saldo')}>
              <View style={[styles.menuIconContainer, styles.menuIconReport]}>
                <Icon name="analytics" size={28} color="#fff" />
              </View>
              <Text style={styles.menuText}>Laporan</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Transactions List */}
        <View style={styles.transactionsHeader}>
          <Text style={styles.transactionsTitle}>Transaksi Terbaru</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddTransaction')}>
            <Icon name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {transactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="account-balance-wallet" size={64} color="#DEB887" />
            <Text style={styles.emptyText}>Belum ada transaksi</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate('AddTransaction')}>
              <Text style={styles.emptyButtonText}>Tambah Transaksi</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {transactions.slice(0, 5).map(item => {
              const isMasuk = item.status2210010 === 'masuk';
              const amount = isMasuk ? item.uang2210010 : -item.uang2210010;
              return (
                <TouchableOpacity
                  key={item.id2210010}
                  style={styles.transactionItem}
                  onPress={() =>
                    navigation.navigate('AddTransaction', {
                      transactionId: item.id2210010,
                    })
                  }>
                  <View style={styles.transactionContent}>
                    <View style={styles.transactionLeft}>
                      <View
                        style={[
                          styles.transactionIconCircle,
                          isMasuk ? styles.transactionIconIncome : styles.transactionIconExpense,
                        ]}>
                        <Icon
                          name={isMasuk ? 'arrow-downward' : 'arrow-upward'}
                          size={22}
                          color="#fff"
                        />
                      </View>
                      <View style={styles.transactionInfo}>
                        <Text style={styles.transactionDescription}>
                          {item.keterangan2210010}
                        </Text>
                        <View style={styles.transactionMeta}>
                          <Icon name="calendar-today" size={14} color="#8B4513" />
                          <Text style={styles.transactionDate}>
                            {formatDate(item.tanggal2210010)}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.transactionRight}>
                      <View style={styles.transactionAmountContainer}>
                        <Text
                          style={[
                            styles.transactionAmount,
                            {color: isMasuk ? '#8B4513' : '#A0522D'},
                          ]}>
                          {isMasuk ? '+' : '-'}
                          {formatCurrency(Math.abs(amount))}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleDelete(item.id2210010)}
                        style={styles.deleteButton}>
                        <Icon name="delete-outline" size={22} color="#A0522D" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
            {transactions.length > 5 && (
              <TouchableOpacity
                style={styles.viewAllButton}
                onPress={() => {
                  // Scroll to show all transactions or navigate to a full list
                }}>
                <Text style={styles.viewAllText}>
                  Lihat Semua ({transactions.length})
                </Text>
              </TouchableOpacity>
            )}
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingText: {
    fontSize: 16,
    color: '#DEB887',
    fontWeight: '600',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden',
  },
  headerProfileImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  scrollView: {
    flex: 1,
  },
  balanceCard: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 28,
    elevation: 6,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.25,
    shadowRadius: 10,
    borderWidth: 3,
    borderColor: '#DEB887',
    overflow: 'hidden',
  },
  balanceTopSection: {
    backgroundColor: '#F5E6D3',
    padding: 24,
    borderBottomWidth: 3,
    borderBottomColor: '#DEB887',
  },
  balanceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  balanceIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  balanceTitle: {
    fontSize: 16,
    color: '#654321',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  balanceBottomSection: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  balanceStatBox: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    elevation: 3,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  incomeBox: {
    backgroundColor: '#F5E6D3',
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  expenseBox: {
    backgroundColor: '#F5E6D3',
    borderWidth: 2,
    borderColor: '#A0522D',
  },
  balanceStatIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceStatContent: {
    flex: 1,
  },
  balanceStatLabel: {
    fontSize: 12,
    color: '#654321',
    fontWeight: '600',
    marginBottom: 4,
  },
  balanceStatValue: {
    fontSize: 16,
    color: '#654321',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#654321',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  quickActionsContainer: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 22,
    elevation: 5,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 6,
    borderWidth: 3,
    overflow: 'hidden',
  },
  incomeCard: {
    borderColor: '#8B4513',
  },
  expenseCard: {
    borderColor: '#A0522D',
  },
  quickActionTop: {
    backgroundColor: '#F5E6D3',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#DEB887',
  },
  quickActionIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  quickActionBottom: {
    padding: 18,
    alignItems: 'center',
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#654321',
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 13,
    color: '#8B4513',
    fontWeight: '600',
  },
  incomeIconBg: {
    backgroundColor: '#8B4513',
  },
  expenseIconBg: {
    backgroundColor: '#A0522D',
  },
  statsContainer: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 22,
    elevation: 5,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 6,
    borderWidth: 3,
    overflow: 'hidden',
  },
  statCardIncome: {
    borderColor: '#8B4513',
  },
  statCardExpense: {
    borderColor: '#A0522D',
  },
  statCardInner: {
    padding: 20,
    alignItems: 'center',
  },
  statIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  statLabel: {
    fontSize: 13,
    color: '#654321',
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  statAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  menuContainer: {
    marginBottom: 24,
  },
  menuScroll: {
    paddingHorizontal: 20,
  },
  menuItem: {
    width: 100,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.15,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#DEB887',
    marginRight: 12,
  },
  menuIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  menuIconSaldo: {
    backgroundColor: '#8B4513',
  },
  menuIconProfile: {
    backgroundColor: '#A0522D',
  },
  menuIconAdd: {
    backgroundColor: '#D2691E',
  },
  menuIconReport: {
    backgroundColor: '#CD853F',
  },
  menuText: {
    fontSize: 12,
    color: '#654321',
    fontWeight: '700',
    textAlign: 'center',
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  transactionsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#654321',
    letterSpacing: 0.3,
  },
  addButton: {
    backgroundColor: '#8B4513',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  transactionsList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  transactionItem: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 14,
    elevation: 5,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 6,
    borderWidth: 2,
    borderColor: '#DEB887',
    overflow: 'hidden',
  },
  transactionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 16,
  },
  transactionIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  transactionIconIncome: {
    backgroundColor: '#8B4513',
  },
  transactionIconExpense: {
    backgroundColor: '#A0522D',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  transactionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  transactionDate: {
    fontSize: 13,
    color: '#8B4513',
    fontWeight: '600',
  },
  transactionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F5E6D3',
  },
  viewAllButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
    elevation: 3,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#DEB887',
  },
  viewAllText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8B4513',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 17,
    color: '#654321',
    marginTop: 16,
    marginBottom: 24,
    fontWeight: '500',
  },
  emptyButton: {
    backgroundColor: '#8B4513',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HomeScreen;

