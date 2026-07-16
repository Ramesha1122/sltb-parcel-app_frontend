// app/(conductor)/account.tsx
// High-Fidelity Conductor Profile Dashboard Synchronized with SLTB Node Core

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Platform,
  Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

// 🎯 TypeScript Types Definition
interface BusProfile {
  busNumber: string;
  numberPlate: string;
  status: string;
  depot: string;
}

interface ConductorProfile {
  fullName: string;
  nic: string;
  contactNumber: string;
  email: string;
  role: string;
  busDetails: BusProfile | null;
}

export default function ConductorAccountScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<ConductorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // 📡 සැබෑ ඩේටාබේස් දත්ත විතරක් ලබා ගන්නා ෆන්ක්ෂන් එක
  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      
      const response = await fetch('http://178.128.20.115:8081/api/parcels/conductor-profile', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setProfile(data.profile);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.log("❌ Profile Connection Error:", error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  // 🚪 Logout Session Handler
  const handleLogoutSequence = async () => {
    Alert.alert("Sign Out", "Are you sure you want to end your active conduction session?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Sign Out", 
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem('userToken');
          router.replace('/(auth)/login'); // 👈 ඔයාගේ ලොගින් පේජ් එකේ පාත් එක දෙන්න
        } 
      }
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.mainContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#80000D" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <StatusBar backgroundColor="#80000D" barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Conductor Profile</Text>
        <TouchableOpacity onPress={fetchProfileData} style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {profile ? (
          <View>
            {/* Avatar & Top Hero Section */}
            <View style={styles.avatarCard}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarLetter}>{profile.fullName.charAt(0).toUpperCase()}</Text>
              </View>
              <Text style={styles.conductorNameText}>{profile.fullName}</Text>
              <Text style={styles.conductorRoleBadge}>{profile.role}</Text>
            </View>

            {/* 👤 PERSONAL DETAILS GRID */}
            <Text style={styles.sectionTitle}>Personal Identity Registry</Text>
            <View style={styles.infoSheetCard}>
              
              <View style={styles.infoRowItem}>
                <View style={styles.leftIconGroup}>
                  <Ionicons name="card-outline" size={20} color="#002072" />
                  <Text style={styles.infoLabel}>NIC NUMBER</Text>
                </View>
                <Text style={styles.infoValueText}>{profile.nic}</Text>
              </View>

              <View style={styles.rowHorizontalLine} />

              <View style={styles.infoRowItem}>
                <View style={styles.leftIconGroup}>
                  <Ionicons name="phone-portrait-outline" size={20} color="#002072" />
                  <Text style={styles.infoLabel}>CONTACT NO</Text>
                </View>
                <Text style={styles.infoValueText}>{profile.contactNumber}</Text>
              </View>

              <View style={styles.rowHorizontalLine} />

              <View style={styles.infoRowItem}>
                <View style={styles.leftIconGroup}>
                  <Ionicons name="mail-outline" size={20} color="#002072" />
                  <Text style={styles.infoLabel}>EMAIL ADDRESS</Text>
                </View>
                <Text style={styles.infoValueText}>{profile.email}</Text>
              </View>
            </View>

            {/* 🚌 ASSIGNED LOGISTICS HARDWARE SECTION */}
            <Text style={styles.sectionTitle}>Assigned Logistics Hardware</Text>
            {profile.busDetails ? (
              <View style={[styles.infoSheetCard, { borderColor: '#5B9A05' }]}>
                
                <View style={styles.infoRowItem}>
                  <View style={styles.leftIconGroup}>
                    <FontAwesome5 name="bus" size={16} color="#5B9A05" />
                    <Text style={[styles.infoLabel, { color: '#5B9A05' }]}>BUS NUMBER</Text>
                  </View>
                  <Text style={styles.infoValueText}>{profile.busDetails.busNumber}</Text>
                </View>

                <View style={styles.rowHorizontalLine} />

                <View style={styles.infoRowItem}>
                  <View style={styles.leftIconGroup}>
                    <MaterialCommunityIcons name="card-bulleted-outline" size={20} color="#5B9A05" />
                    <Text style={[styles.infoLabel, { color: '#5B9A05' }]}>NUMBER PLATE</Text>
                  </View>
                  <Text style={styles.infoValueText}>{profile.busDetails.numberPlate}</Text>
                </View>

                <View style={styles.rowHorizontalLine} />

                <View style={styles.infoRowItem}>
                  <View style={styles.leftIconGroup}>
                    <Ionicons name="business-outline" size={20} color="#5B9A05" />
                    <Text style={[styles.infoLabel, { color: '#5B9A05' }]}>ATTACHED DEPOT</Text>
                  </View>
                  <Text style={styles.infoValueText}>{profile.busDetails.depot}</Text>
                </View>
              </View>
            ) : (
              <View style={styles.noBusWarningBox}>
                <Ionicons name="warning-outline" size={24} color="#F59E0B" />
                <Text style={styles.warningText}>No active SLTB fleet bus currently registered to this profile node.</Text>
              </View>
            )}

            {/* 🚪 SIGN OUT ACTION BUTTON */}
            <TouchableOpacity 
              style={styles.signOutButton} 
              activeOpacity={0.85}
              onPress={handleLogoutSequence}
            >
              <Ionicons name="log-out-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.signOutButtonText}>Terminate Session (Sign Out)</Text>
            </TouchableOpacity>

          </View>
        ) : (
          <View style={styles.errorBox}>
            <Ionicons name="cloud-offline-outline" size={46} color="#9CA3AF" />
            <Text style={styles.errorBoxText}>Failed to sync live profile manifest core node.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { backgroundColor: '#80000D', height: 90, flexDirection: 'row', alignItems: 'center', paddingTop: Platform.OS === 'android' ? 25 : 40, paddingHorizontal: 16, justifyContent: 'space-between' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  refreshButton: { padding: 5 },
  scrollContainer: { flex: 1, paddingHorizontal: 20, marginTop: 15 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#80000D', marginTop: 24, marginBottom: 12, letterSpacing: 0.3 },
  
  avatarCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 22, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 2, marginTop: 10 },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#002072', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  avatarLetter: { fontSize: 36, fontWeight: 'bold', color: '#FFFFFF' },
  conductorNameText: { fontSize: 19, fontWeight: 'bold', color: '#111827' },
  conductorRoleBadge: { backgroundColor: '#EFF6FF', color: '#002072', fontSize: 12, fontWeight: '700', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 12, marginTop: 8, borderWidth: 0.5, borderColor: '#BFDBFE' },
  
  infoSheetCard: { backgroundColor: '#FFFFFF', borderRadius: 22, paddingHorizontal: 20, paddingVertical: 6, borderWidth: 1, borderColor: '#E5E7EB', shadowColor: '#000', shadowOpacity: 0.01, shadowRadius: 10, elevation: 1 },
  infoRowItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  leftIconGroup: { flexDirection: 'row', alignItems: 'center' },
  infoLabel: { fontSize: 11, fontWeight: '700', color: '#002072', marginLeft: 10, letterSpacing: 0.5 },
  infoValueText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  rowHorizontalLine: { height: 1, backgroundColor: '#F3F4F6' },
  
  noBusWarningBox: { flexDirection: 'row', backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', borderRadius: 16, padding: 16, alignItems: 'center' },
  warningText: { flex: 1, color: '#B45309', fontSize: 13, fontWeight: '500', marginLeft: 12, lineHeight: 18 },
  
  signOutButton: { backgroundColor: '#80000D', flexDirection: 'row', height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginTop: 32, marginBottom: 50, shadowColor: '#80000D', shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 },
  signOutButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', letterSpacing: 0.2 },
  
  errorBox: { alignItems: 'center', marginTop: 80 },
  errorBoxText: { color: '#6B7280', fontSize: 14, fontWeight: '500', marginTop: 12 }
});