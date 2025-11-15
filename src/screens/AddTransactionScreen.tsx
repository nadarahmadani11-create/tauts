import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {launchImageLibrary, ImagePickerResponse} from 'react-native-image-picker';
import {databaseService} from '../database/database';
import {authService} from '../services/authService';
import {Transaction} from '../types';

interface AddTransactionScreenProps {
  navigation: any;
  route: any;
}

const AddTransactionScreen: React.FC<AddTransactionScreenProps> = ({
  navigation,
  route,
}) => {
  const transactionId = route?.params?.transactionId;
  const defaultType = route?.params?.defaultType;
  const isEdit = !!transactionId;

  const [tanggal2210010, setTanggal2210010] = useState<string>('');
  const [uang2210010, setUang2210010] = useState<string>('');
  const [keterangan2210010, setKeterangan2210010] = useState<string>('');
  const [gambar2210010, setGambar2210010] = useState<string | null>(null);
  const [status2210010, setStatus2210010] = useState<'masuk' | 'keluar'>(
    defaultType || 'masuk'
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadTransaction();
    } else {
      // Set default date to today
      const today = new Date().toISOString().split('T')[0];
      setTanggal2210010(today);
      // Set default type if provided
      if (defaultType) {
        setStatus2210010(defaultType);
      }
    }
  }, [isEdit, transactionId, defaultType]);

  const loadTransaction = async () => {
    try {
      const userId = await authService.getCurrentUserId();
      if (!userId) {
        Alert.alert('Error', 'User tidak ditemukan');
        return;
      }

      const transaction = await databaseService.getTransactionById(
        transactionId,
        userId
      );
      if (transaction) {
        setTanggal2210010(transaction.tanggal2210010);
        setUang2210010(transaction.uang2210010.toString());
        setKeterangan2210010(transaction.keterangan2210010);
        setGambar2210010(transaction.gambar2210010);
        setStatus2210010(transaction.status2210010);
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal memuat data transaksi');
    }
  };

  const handleImagePicker = () => {
    const options = {
      mediaType: 'photo' as const,
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode) {
        Alert.alert('Error', 'Gagal memilih gambar');
        return;
      }
      if (response.assets && response.assets[0]) {
        setGambar2210010(response.assets[0].uri || null);
      }
    });
  };

  const handleSave = async () => {
    if (!tanggal2210010 || !uang2210010 || !keterangan2210010) {
      Alert.alert('Error', 'Harap lengkapi semua field');
      return;
    }

    const amount = parseFloat(uang2210010);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Jumlah uang harus lebih dari 0');
      return;
    }

    setLoading(true);
    try {
      const userId = await authService.getCurrentUserId();
      if (!userId) {
        Alert.alert('Error', 'User tidak ditemukan');
        setLoading(false);
        return;
      }

      const transactionData = {
        tanggal2210010,
        uang2210010: amount,
        keterangan2210010,
        gambar2210010,
        status2210010,
      };

      if (isEdit) {
        await databaseService.updateTransaction(transactionId, userId, transactionData);
        Alert.alert('Sukses', 'Transaksi berhasil diupdate', [
          {text: 'OK', onPress: () => navigation.goBack()},
        ]);
      } else {
        await databaseService.addTransaction({
          ...transactionData,
          user_id2210010: userId,
        });
        Alert.alert('Sukses', 'Transaksi berhasil ditambahkan', [
          {text: 'OK', onPress: () => navigation.goBack()},
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan transaksi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEdit ? 'Edit Transaksi' : 'Tambah Transaksi'}
        </Text>
        <View style={{width: 24}} />
      </View>

      <View style={styles.form}>
        <View style={styles.statusContainer}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              status2210010 === 'masuk' && styles.statusButtonActive,
            ]}
            onPress={() => setStatus2210010('masuk')}>
            <Icon
              name="arrow-downward"
              size={20}
              color={status2210010 === 'masuk' ? '#fff' : '#8B4513'}
            />
            <Text
              style={[
                styles.statusButtonText,
                status2210010 === 'masuk' && styles.statusButtonTextActive,
              ]}>
              Pemasukan
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statusButton,
              status2210010 === 'keluar' && styles.statusButtonActive,
            ]}
            onPress={() => setStatus2210010('keluar')}>
            <Icon
              name="arrow-upward"
              size={20}
              color={status2210010 === 'keluar' ? '#fff' : '#A0522D'}
            />
            <Text
              style={[
                styles.statusButtonText,
                status2210010 === 'keluar' && styles.statusButtonTextActive,
              ]}>
              Pengeluaran
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tanggal</Text>
          <TextInput
            style={styles.input}
            value={tanggal2210010}
            onChangeText={setTanggal2210010}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Jumlah Uang</Text>
          <TextInput
            style={styles.input}
            value={uang2210010}
            onChangeText={setUang2210010}
            placeholder="0"
            keyboardType="numeric"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Keterangan</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={keterangan2210010}
            onChangeText={setKeterangan2210010}
            placeholder="Masukkan keterangan"
            multiline
            numberOfLines={4}
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gambar</Text>
          {gambar2210010 && (
            <Image source={{uri: gambar2210010}} style={styles.imagePreview} />
          )}
          <TouchableOpacity
            style={styles.imageButton}
            onPress={handleImagePicker}>
            <Icon
              name={gambar2210010 ? 'edit' : 'add-photo-alternate'}
              size={24}
              color="#8B4513"
            />
            <Text style={styles.imageButtonText}>
              {gambar2210010 ? 'Ganti Gambar' : 'Pilih Gambar'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}>
          <Text style={styles.saveButtonText}>
            {loading ? 'Menyimpan...' : isEdit ? 'Update' : 'Simpan'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5E6D3',
  },
  header: {
    backgroundColor: '#8B4513',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  form: {
    padding: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 28,
    marginTop: 8,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#DEB887',
    gap: 10,
    elevation: 2,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  statusButtonActive: {
    backgroundColor: '#8B4513',
    borderColor: '#654321',
  },
  statusButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#654321',
  },
  statusButtonTextActive: {
    color: '#fff',
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#654321',
    marginBottom: 10,
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#DEB887',
    elevation: 2,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  imagePreview: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    marginBottom: 16,
    resizeMode: 'cover',
    borderWidth: 2,
    borderColor: '#DEB887',
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#8B4513',
    borderStyle: 'dashed',
    gap: 10,
    elevation: 2,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  imageButtonText: {
    fontSize: 16,
    color: '#8B4513',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#8B4513',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 40,
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});

export default AddTransactionScreen;

