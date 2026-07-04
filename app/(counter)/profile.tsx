// app/(counter)/profile.tsx
// High-Fidelity Counter Staff Profile Management Interface with Async Session Clearance

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  StatusBar
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

interface UserProfile {
  nic: string;
  fullName: string;
  email: string;
  contactNumber: string;
  role: string;
  depot: string | null;
}

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Synchronizes logged-in user details from local device cache layers
  const loadUserData = async () => {
    try {
      setLoading(true);
      const userDetailsString = await AsyncStorage.getItem('userDetails');
      if (userDetailsString) {
        setUser(JSON.parse(userDetailsString));
      }
    } catch (error) {
      console.log("❌ Profile Cache Read Fault:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  // Flushes hardware authorization headers and secure session configurations on sign-out
  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['userToken', 'userDetails']);
      router.replace('/(auth)/login' as any);
    } catch (error) {
      console.log("❌ Authentication De-authorization Fault:", error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#80000D" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#80000D" barStyle="light-content" translucent={true} />

      {/* Header Container */}
      <View style={styles.header}>
        <Text style={styles.headerText}>My Profile</Text>
      </View>

      <View style={styles.content}>
        {/* Profile Avatar Graphic Display */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={54} color="#80000D" />
          </View>
          <Text style={styles.profileName}>{user?.fullName || 'SLTB Officer'}</Text>
          <Text style={styles.profileRole}>{user?.role || 'Counter Staff'}</Text>
        </View>

        {/* User Information Document Cards */}
        <View style={styles.infoCard}>
          {/* NIC Row */}
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="card-account-details-outline" size={22} color="#80000D" />
            <View style={styles.textBlock}>
              <Text style={styles.infoLabel}>National Identity Card (NIC)</Text>
              <Text style={styles.infoValue}>{user?.nic || 'N/A'}</Text>
            </View>
          </View>

          {/* Email Row */}
          <View style={[styles.infoRow, styles.borderTop]}>
            <Ionicons name="mail-outline" size={22} color="#80000D" />
            <View style={styles.textBlock}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>{user?.email || 'N/A'}</Text>
            </View>
          </View>

          {/* Contact Row */}
          <View style={[styles.infoRow, styles.borderTop]}>
            <Ionicons name="call-outline" size={22} color="#80000D" />
            <View style={styles.textBlock}>
              <Text style={styles.infoLabel}>Contact Number</Text>
              <Text style={styles.infoValue}>{user?.contactNumber || 'N/A'}</Text>
            </View>
          </View>

          {/* Depot Branch Assignment Row */}
          <View style={[styles.infoRow, styles.borderTop]}>
            <Ionicons name="location-outline" size={22} color="#80000D" />
            <View style={styles.textBlock}>
              <Text style={styles.infoLabel}>Assigned Branch Station</Text>
              <Text style={styles.infoValue}>{user?.depot || 'General Depot'}</Text>
            </View>
          </View>
        </View>

        {/* Action Button: Session Sign Out Handler */}
        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={22} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { 
    backgroundColor: '#80000D', 
    height: Platform.OS === 'android' ? 82 : 94, 
    justifyContent: 'center', 
    paddingLeft: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 32,
  },
  headerText: { color: '#FFFFFF', fontSize: 19, fontWeight: 'bold', letterSpacing: 0.3 },
  content: { flex: 1, paddingHorizontal: 20, alignItems: 'center', paddingTop: 24 },
  
  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatarCircle: { width: 104, height: 104, borderRadius: 52, backgroundColor: '#FFF5F5', justifyContent: 'center', alignItems: 'center', marginBottom: 14, borderWidth: 1, borderColor: '#FFEAEA', elevation: 1, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 4 },
  profileName: { fontSize: 19, fontWeight: '700', color: '#111111', textAlign: 'center' },
  profileRole: { fontSize: 13, color: '#666666', fontWeight: '500', marginTop: 2 },

  infoCard: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', paddingHorizontal: 18, paddingVertical: 6, borderWidth: 1, borderColor: '#F0F0F0', elevation: 2, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 6, marginBottom: 32 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  borderTop: { borderTopWidth: 1, borderTopColor: '#F4F4F5' },
  textBlock: { marginLeft: 14, flex: 1 },
  infoLabel: { fontSize: 11, color: '#888888', fontWeight: '500' },
  infoValue: { fontSize: 14, color: '#222222', fontWeight: '600', marginTop: 2 },

  logoutButton: { flexDirection: 'row', backgroundColor: '#80000D', height: 52, borderRadius: 26, width: '100%', justifyContent: 'center', alignItems: 'center', shadowColor: '#80000D', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 3 },
  logoutButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', letterSpacing: 0.2 }
});