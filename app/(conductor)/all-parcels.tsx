// app/(conductor)/all-parcels.tsx
// High-Fidelity Conductor Parcel Management Screen matching image_438ad3.png Specification

import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator, 
  Platform, 
  StatusBar,
  SafeAreaView,
  Linking,
  Alert
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AllParcelsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'Today' | 'Upcoming' | 'Past'>('Today');
  const [searchQuery, setSearchQuery] = useState('');
  const [parcels, setParcels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 📡 1. බැක්එන්ඩ් එකෙන් සැබෑ ඩේටාබේස් දත්ත පමණක් ඇදලා ගැනීම
  const fetchConductorParcels = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      
      // 🎯 NOTE: ඔයාගේ PC එකේ දැනට පවතින සැබෑ IP එක 192.168.43.19 නෙමෙයි නම්, එය මෙතනට ආදේශ කරන්න!
      const response = await fetch('http://192.168.43.19:5000/api/parcels/conductor-list', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok && data.success && data.parcels) {
        // ඩේටාබේස් එකෙන්ම එන සැබෑ පාර්සල් ලිස්ට් එක ස්ටේට් එකට සෙට් කිරීම
        setParcels(data.parcels);
      } else {
        console.log("Backend warning: Parcels could not be synchronized.");
      }
    } catch (error: any) {
      console.log("❌ Core Database Sync Error:", error.message);
      Alert.alert("Network Error", "Could not connect to the real-time SLTB database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConductorParcels();
  }, []);

  // 📞 Call Button එක ඔබපු සැනින් Dialer එකට යැවීම
  const handleCallUser = async (phoneNumber: string) => {
    const dialUrl = Platform.OS === 'android' ? `tel:${phoneNumber}` : `telprompt:${phoneNumber}`;
    try {
      await Linking.openURL(dialUrl);
    } catch {
      Alert.alert("Contact User", `Phone Number: ${phoneNumber}`);
    }
  };

  // 🔍 2. REAL-TIME SEARCH & TAB FILTER ENGINE: ඩේටාබේස් එකේ සැබෑ දත්ත ටැබ්ස් වලට වෙන් කිරීම
  const filteredParcels = parcels.filter(p => {
    // බැක්එන්ඩ් එකේ අපි හදපු 'category' (Today/Upcoming/Past) ලොජික් එක මෙතනින් පූට්ටු වේ
    const matchesTab = String(p.category || 'Today').trim().toLowerCase() === activeTab.toLowerCase();
    
    const matchesSearch = 
      String(p._id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(p.senderName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(p.receiverName || '').toLowerCase().includes(searchQuery.toLowerCase());
      
    return matchesTab && matchesSearch;
  });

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

      {/* 🔴 Top Red Navigation Header matching image_438ad3.png */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Parcel</Text>
        <TouchableOpacity onPress={fetchConductorParcels} style={{ padding: 5 }}>
          <Ionicons name="refresh" size={22} color="white" />
        </TouchableOpacity>
      </View>

      {/* 💳 Segments/Tabs: Today | Upcoming | Past */}
      <View style={styles.tabBar}>
        {(['Today', 'Upcoming', 'Past'] as const).map(tab => (
          <TouchableOpacity 
            key={tab}
            style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 🔍 Search Input Box with Filters Icon */}
      <View style={styles.searchSection}>
        <View style={styles.searchWrapper}>
          <Ionicons name="search-outline" size={22} color="#6B7280" style={{ marginRight: 10 }} />
          <TextInput 
            style={styles.textInput}
            placeholder="Search Parcel"
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Ionicons name="options-outline" size={22} color="#111827" />
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionHeader}>{activeTab}'s Parcels ({filteredParcels.length})</Text>

        {/* 📦 Real Database Parcel Cards Generator */}
        {filteredParcels.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyText}>No real database records listed under {activeTab}.</Text>
          </View>
        ) : (
          filteredParcels.map((parcel, index) => {
            const statusUpper = String(parcel.status).trim().toUpperCase();
            const isLoaded = statusUpper === 'LOADED' || statusUpper === 'COLLECTED' || statusUpper === 'IN TRANSIT';
            
            return (
              <View key={index} style={styles.parcelCard}>
                
                {/* ID and Status Row */}
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.idLabel}>Parcel Tracking ID</Text>
                    <Text style={styles.idValue}>{parcel._id}</Text>
                  </View>
                  <View style={[styles.statusBadge, isLoaded ? styles.badgeLoaded : styles.badgePending]}>
                    <Text style={[styles.statusBadgeText, isLoaded ? styles.textLoaded : styles.textPending]}>
                      {parcel.status}
                    </Text>
                  </View>
                </View>

                {/* Route Element */}
                <View style={styles.routeRow}>
                  <Ionicons name="location" size={18} color="#002072" style={{ marginRight: 8 }} />
                  <Text style={styles.routeText}>{parcel.routeDisplay || 'SLTB Assigned Route'}</Text>
                </View>

                {/* Sender / Receiver Twin Cards */}
                <View style={styles.twinFieldsRow}>
                  <View style={styles.infoBox}>
                    <Text style={styles.boxLabel}>Sender</Text>
                    <Text style={styles.boxValue}>{parcel.senderName || 'Walk-in'}</Text>
                  </View>
                  <View style={styles.infoBox}>
                    <Text style={styles.boxLabel}>Receiver</Text>
                    <Text style={styles.boxValue}>{parcel.receiverName || 'Agent'}</Text>
                  </View>
                </View>

                {/* Badges Footer: Cash on Delivery & Fragile tag */}
                <View style={styles.footerBadgesRow}>
                  <View style={styles.codBadge}>
                    <Ionicons name="cash-outline" size={16} color="#6B7280" style={{ marginRight: 6 }} />
                    <Text style={styles.codText}>{parcel.paymentType || 'Cash on Delivery'}</Text>
                  </View>
                  {parcel.isFragile && (
                    <View style={styles.fragileBadge}>
                      <FontAwesome5 name="wine-glass-alt" size={12} color="#F59E0B" style={{ marginRight: 6 }} />
                      <Text style={styles.fragileText}>Fragile</Text>
                    </View>
                  )}
                </View>

                {/* Action Buttons Row */}
                <View style={styles.btnRow}>
                  <View style={styles.viewBtn}>
                    <Text style={styles.viewBtnText}>Active System Log</Text>
                  </View>
                  <TouchableOpacity style={styles.callBtn} onPress={() => handleCallUser(parcel.phone)}>
                    <Ionicons name="call" size={14} color="white" style={{ marginRight: 6 }} />
                    <Text style={styles.callBtnText}>Call</Text>
                  </TouchableOpacity>
                </View>

              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAF9F6' },
  header: { backgroundColor: '#80000D', height: 90, flexDirection: 'row', alignItems: 'center', paddingTop: Platform.OS === 'android' ? 25 : 40, paddingHorizontal: 16, justifyContent: 'space-between' },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white', flex: 1, marginLeft: 10 },
  tabBar: { flexDirection: 'row', backgroundColor: '#FFFFFF', height: 50, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tabButton: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  activeTabButton: { borderBottomWidth: 3, borderBottomColor: '#80000D' },
  tabText: { fontSize: 15, color: '#6B7280', fontWeight: '500' },
  activeTabText: { color: '#80000D', fontWeight: '700' },
  searchSection: { paddingHorizontal: 16, marginTop: 16 },
  searchWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#80000D', borderRadius: 25, paddingHorizontal: 16, height: 48 },
  textInput: { flex: 1, fontSize: 15, color: '#111827' },
  scrollContainer: { flex: 1, paddingHorizontal: 16, marginTop: 14 },
  sectionHeader: { fontSize: 15, fontWeight: 'bold', color: '#374151', marginBottom: 16 },
  parcelCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  idLabel: { fontSize: 11, color: '#9CA3AF' },
  idValue: { fontSize: 16, fontWeight: 'bold', color: '#80000D', marginTop: 2 },
  statusBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  badgeLoaded: { backgroundColor: '#80000D' },
  badgePending: { backgroundColor: '#FBBF24' },
  statusBadgeText: { fontSize: 12, fontWeight: 'bold' },
  textLoaded: { color: '#FFFFFF' },
  textPending: { color: '#78350F' },
  routeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  routeText: { fontSize: 15, fontWeight: 'bold', color: '#002072' },
  twinFieldsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  infoBox: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, padding: 10, marginRight: 8 },
  boxLabel: { fontSize: 11, color: '#9CA3AF' },
  boxValue: { fontSize: 13, fontWeight: '600', color: '#374151', marginTop: 2 },
  footerBadgesRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  codBadge: { flexDirection: 'row', alignItems: 'center', marginRight: 15 },
  codText: { fontSize: 13, color: '#4B5563' },
  fragileBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFBEB', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  fragileText: { fontSize: 12, color: '#D97706', fontWeight: '600' },
  btnRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  viewBtn: { flex: 1.3, backgroundColor: '#E5E7EB', height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  viewBtnText: { color: '#4B5563', fontSize: 13, fontWeight: 'bold' },
  callBtn: { flex: 1, backgroundColor: '#80000D', height: 44, borderRadius: 22, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  callBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', marginTop: 40, paddingHorizontal: 20 },
  emptyText: { color: '#6B7280', marginTop: 10, fontSize: 14, textAlign: 'center' }
});