// app/(customer)/profile.tsx
// High-Fidelity Booking History Dashboard synchronized with My Booking_2.jpg UI specification

import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  Modal, // 🎯 Custom Pop-up එක සඳහා Modal එක් කරන ලදී
  Image  // 📸 Profile picture එක පෙන්වීමට Image එක් කරන ලදී
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // 🎯 Logout Modal එක ඕපන්/ක්ලෝස් කරන ස්ටේට් එක
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken'); 

        console.log("Current Saved Token:", token); 

        if (!token) {
          Alert.alert("Session Expired", "Please log in again.");
          router.replace('/(auth)/login');
          return;
        }

        const response = await fetch('http://178.128.20.115:8081/api/auth/profile', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`, 
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setUserData(data.user); 
        } else {
          console.log("Profile Fetch Error:", data.message);
          router.replace('/(auth)/login'); 
        }
      } catch (error) {
        console.log("Server unreachable. Displaying layout empty states.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  // 🎯 FIXED FOR HIRUNI: UI Specification එකට අනුව 'Transaction History' එක 'Booking History' ලෙස මාරු කර පිරිසිදුව පූට්ටු කරන ලදී!
  const accountItems = [
    { id: '1', title: 'Booking History', sub: 'View All transaction deliveries', icon: 'history', path: '/(customer)/all-bookings' },
    { id: '2', title: 'Notifications', sub: 'Manage alert & Updates', icon: 'notifications-none', path: '/(customer)/notifications' },
    { id: '3', title: 'Edit Profile', sub: 'Edit profile infomation', icon: 'edit', path: '/(customer)/edit-profile' },
  ];

  const supportItems = [
    { id: '4', title: 'Language', sub: 'English (Default)', icon: 'g-translate', path: '/(customer)/language' },
    { id: '5', title: 'Help & Support', sub: 'FAQ & Contact Us', icon: 'info-outline', path: '/(customer)/help-support' },
    { id: '6', title: 'Log Out', sub: 'Sign Out this Account', icon: 'logout', path: '/(auth)/login', isLogOut: true },
  ];

  // 🎯 Navigation පාලනය (Logout එක ක්ලික් කළොත් අපේ Custom Modal එක පෙන්වයි)
  const handleNavigation = async (item: any) => {
    if (item.isLogOut) {
      setIsLogoutModalVisible(true); // 👈 Custom Pop-up එක විවෘත කිරීම
    } else {
      router.push(item.path);
    }
  };

  // 🎯 රතු පාට Logout බටන් එක එබූ විට සිදුවන සැබෑ ක්‍රියාවලිය
  const confirmLogout = async () => {
    setIsLogoutModalVisible(false); // Modal එක වසා දැමීම
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userDetails');
      router.replace('/(auth)/login' as any); // වින්‍යාසගත ලොගින් එකට රීඩිරෙක්ට් කිරීම
    } catch (error) {
      console.log("Error clearing session during logout:", error);
    }
  };

  const renderItem = (item: any) => (
    <TouchableOpacity key={item.id} style={styles.menuCard} onPress={() => handleNavigation(item)}>
      <View style={styles.menuIconContainer}>
        <MaterialIcons name={item.icon} size={24} color="#6B7280" />
      </View>
      <View style={styles.menuTextContainer}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuSub}>{item.sub}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color="#D1D5DB" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.mainContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#7A0000" />
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Setting</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {userData?.profilePicture ? (
              <Image source={{ uri: userData.profilePicture }} style={styles.avatarImage} />
            ) : (
              <Ionicons name="person-outline" size={32} color="white" />
            )}
          </View>
          <View style={styles.profileDetails}>
            <Text style={styles.profileName}>{userData?.fullName || 'Selash Thewsiha'}</Text>
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={14} color="#6B7280" style={styles.infoIcon} />
              <Text style={styles.profileInfo}>{userData?.contactNumber || '+94 77 123 4567'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="mail-outline" size={14} color="#6B7280" style={styles.infoIcon} />
              <Text style={styles.profileInfo}>{userData?.email || 'johndoe@gmail.com'}</Text>
            </View>
          </View>
        </View>

        {/* Account Section */}
        <Text style={styles.sectionTitle}>Account</Text>
        {accountItems.map(renderItem)}

        {/* Support Section */}
        <Text style={styles.sectionTitle}>Support</Text>
        {supportItems.map(renderItem)}
        
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ==================== 🎯 PREMIUM CUSTOM LOGOUT MODAL (Log out.jpg) ==================== */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isLogoutModalVisible}
        onRequestClose={() => setIsLogoutModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalText}>
              Are you sure you want to logout?
            </Text>
            
            <View style={styles.modalButtonRow}>
              {/* Cancel Button */}
              <TouchableOpacity 
                style={styles.modalCancelButton} 
                onPress={() => setIsLogoutModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              {/* Logout Button (SLTB Dark Maroon) */}
              <TouchableOpacity 
                style={styles.modalConfirmButton} 
                onPress={confirmLogout}
                activeOpacity={0.7}
              >
                <Text style={styles.modalConfirmButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAF9F6' },
  header: { backgroundColor: '#7A0000', height: 100, flexDirection: 'row', alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  backButton: { marginRight: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: 'white' },
  scrollContainer: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  profileCard: { backgroundColor: 'white', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  avatarContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#7A0000', justifyContent: 'center', alignItems: 'center', marginRight: 20, overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%', borderRadius: 30 },
  profileDetails: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: 'bold', color: '#7A0000', marginBottom: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  infoIcon: { marginRight: 6 },
  profileInfo: { fontSize: 14, color: '#4B5563' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 15, marginTop: 5 },
  menuCard: { backgroundColor: 'white', borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  menuIconContainer: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuTextContainer: { flex: 1 },
  menuTitle: { fontSize: 15, fontWeight: '600', color: '#374151' },
  menuSub: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },

  // Custom Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.44)', 
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: '#F4F4F5', 
    borderRadius: 32, 
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    width: '85%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  modalText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 19,
    fontWeight: '600',
    color: '#111111',
    textAlign: 'center',
    marginBottom: 35,
    lineHeight: 26,
    paddingHorizontal: 10,
  },
  modalButtonRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#D4D4D8', 
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalCancelButtonText: {
    fontFamily: 'Poppins-Medium',
    color: '#4B5563',
    fontSize: 15,
    fontWeight: '600',
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: '#7A0000', 
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalConfirmButtonText: {
    fontFamily: 'Poppins-Medium',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});