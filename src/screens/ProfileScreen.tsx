import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Modal,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {launchImageLibrary, ImagePickerResponse} from 'react-native-image-picker';
import {authService} from '../services/authService';

interface ProfileScreenProps {
  navigation: any;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({navigation}) => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingFoto, setEditingFoto] = useState(false);
  const [editForm, setEditForm] = useState({
    nama: '',
    email: '',
    username: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUser();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUser = async () => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
      if (userData) {
        setEditForm({
          nama: userData.nama2210010 || '',
          email: userData.email2210010 || '',
          username: userData.username2210010 || '',
        });
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImagePicker = () => {
    const options = {
      mediaType: 'photo' as const,
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    launchImageLibrary(options, async (response: ImagePickerResponse) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode) {
        Alert.alert('Error', 'Gagal memilih gambar');
        return;
      }
      if (response.assets && response.assets[0]) {
        const imageUri = response.assets[0].uri;
        if (imageUri) {
          setEditingFoto(true);
          try {
            const result = await authService.updateProfile({
              foto_profil: imageUri,
            });
            if (result.success) {
              await loadUser();
              Alert.alert('Sukses', 'Foto profil berhasil diupdate');
            } else {
              Alert.alert('Error', result.error || 'Gagal update foto profil');
            }
          } catch (error) {
            Alert.alert('Error', 'Gagal update foto profil');
          } finally {
            setEditingFoto(false);
          }
        }
      }
    });
  };

  const handleEditProfile = () => {
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!editForm.nama || !editForm.email || !editForm.username) {
      Alert.alert('Error', 'Harap lengkapi semua field');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email)) {
      Alert.alert('Error', 'Format email tidak valid');
      return;
    }

    setSaving(true);
    try {
      const result = await authService.updateProfile({
        nama: editForm.nama,
        email: editForm.email,
        username: editForm.username,
      });

      if (result.success) {
        await loadUser();
        setEditModalVisible(false);
        Alert.alert('Sukses', 'Profil berhasil diupdate');
      } else {
        Alert.alert('Error', result.error || 'Gagal update profil');
      }
    } catch (error) {
      Alert.alert('Error', 'Terjadi kesalahan saat update profil');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Apakah Anda yakin ingin keluar?',
      [
        {text: 'Batal', style: 'cancel'},
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await authService.logout();
            // Navigation will be handled by AppNavigator based on auth state
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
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
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.profileTopSection}>
            <TouchableOpacity
              style={styles.avatarContainer}
              onPress={handleImagePicker}
              disabled={editingFoto}>
              {user?.foto_profil2210010 ? (
                <Image
                  source={{uri: user.foto_profil2210010}}
                  style={styles.avatarImage}
                />
              ) : (
                <Image
                  source={require('../../assets/nada.png')}
                  style={styles.avatarImage}
                />
              )}
              <View style={styles.editPhotoBadge}>
                <Icon
                  name={editingFoto ? 'hourglass-empty' : 'camera-alt'}
                  size={24}
                  color="#fff"
                />
              </View>
            </TouchableOpacity>
            <Text style={styles.userName}>{user?.nama2210010 || 'User'}</Text>
          </View>
          <View style={styles.profileBottomSection}>
            <View style={styles.userMetaRow}>
              <View style={styles.userMetaCard}>
                <View style={styles.userMetaIcon}>
                  <Icon name="email" size={24} color="#fff" />
                </View>
                <Text style={styles.userEmailLabel}>Email</Text>
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user?.email2210010 || '-'}
                </Text>
              </View>
              <View style={styles.userMetaCard}>
                <View style={styles.userMetaIcon}>
                  <Icon name="account-box" size={24} color="#fff" />
                </View>
                <Text style={styles.userEmailLabel}>Username</Text>
                <Text style={styles.userUsername}>@{user?.username2210010 || '-'}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={handleEditProfile}>
              <Icon name="edit" size={22} color="#fff" />
              <Text style={styles.editButtonText}>Edit Profil</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.sectionHeader}>
            <Icon name="info" size={24} color="#8B4513" />
            <Text style={styles.sectionHeaderText}>Informasi Akun</Text>
          </View>
          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <View style={styles.infoIconWrapper}>
                <Icon name="person" size={32} color="#8B4513" />
              </View>
              <Text style={styles.infoLabel}>Nama</Text>
              <Text style={styles.infoValue}>{user?.nama2210010 || '-'}</Text>
            </View>
            <View style={styles.infoCard}>
              <View style={styles.infoIconWrapper}>
                <Icon name="email" size={32} color="#8B4513" />
              </View>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue} numberOfLines={1}>
                {user?.email2210010 || '-'}
              </Text>
            </View>
            <View style={[styles.infoCard, styles.infoCardFull]}>
              <View style={styles.infoIconWrapper}>
                <Icon name="account-box" size={36} color="#8B4513" />
              </View>
              <View style={styles.infoCardContent}>
                <Text style={styles.infoLabel}>Username</Text>
                <Text style={styles.infoValue}>@{user?.username2210010 || '-'}</Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="logout" size={24} color="#fff" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profil</Text>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                style={styles.closeButton}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nama Lengkap</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.nama}
                  onChangeText={text => setEditForm({...editForm, nama: text})}
                  placeholder="Nama Lengkap"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.email}
                  onChangeText={text => setEditForm({...editForm, email: text})}
                  placeholder="Email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Username</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.username}
                  onChangeText={text =>
                    setEditForm({...editForm, username: text})
                  }
                  placeholder="Username"
                  autoCapitalize="none"
                  placeholderTextColor="#999"
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.cancelButton, saving && styles.buttonDisabled]}
                onPress={() => setEditModalVisible(false)}
                disabled={saving}>
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.buttonDisabled]}
                onPress={handleSaveProfile}
                disabled={saving}>
                <Text style={styles.saveButtonText}>
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  profileCard: {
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
  profileTopSection: {
    backgroundColor: '#F5E6D3',
    padding: 32,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#DEB887',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  avatarImage: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#f0f0f0',
    borderWidth: 5,
    borderColor: '#8B4513',
  },
  avatarPlaceholder: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderColor: '#8B4513',
  },
  editPhotoBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#8B4513',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
    elevation: 6,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#654321',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  profileBottomSection: {
    padding: 24,
  },
  userMetaRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
  },
  userMetaCard: {
    flex: 1,
    backgroundColor: '#F5E6D3',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DEB887',
    elevation: 3,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  userMetaIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  userEmailLabel: {
    fontSize: 12,
    color: '#654321',
    fontWeight: '700',
    marginBottom: 6,
  },
  userEmail: {
    fontSize: 13,
    color: '#8B4513',
    fontWeight: '600',
    textAlign: 'center',
  },
  userUsername: {
    fontSize: 13,
    color: '#A0522D',
    fontWeight: '600',
    textAlign: 'center',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B4513',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 18,
    gap: 12,
    elevation: 5,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#DEB887',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#8B4513',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  infoSection: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.15,
    shadowRadius: 5,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#DEB887',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#F5E6D3',
    gap: 12,
  },
  sectionHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#654321',
    letterSpacing: 0.3,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    gap: 14,
  },
  infoCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#DEB887',
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  infoCardFull: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  infoIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F5E6D3',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#8B4513',
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  infoLabel: {
    fontSize: 13,
    color: '#654321',
    marginBottom: 8,
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '700',
    textAlign: 'center',
  },
  infoCardContent: {
    flex: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#A0522D',
    margin: 20,
    padding: 18,
    borderRadius: 16,
    gap: 10,
    elevation: 4,
    shadowColor: '#654321',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ProfileScreen;

