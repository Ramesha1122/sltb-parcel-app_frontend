// app/(counter)/index.tsx
// High-Fidelity Counter Staff Dashboard Syncing with Assigned Depot Metrics

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useFocusEffect } from 'expo-router'; 

interface DashboardMetrics {
  receivedToday: number;
  todayExpired: number; // 🎯 FIXED FOR HIRUNI: readyForPickup වෙනුවට අලුත් කී එක එක් කරන ලදී
  unclaimed: number;
  returning: number;
}

export default function CounterDashboardScreen() {
  const router = useRouter(); 
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [depotName, setDepotName] = useState('Loading Counter...');
  const [loading, setLoading] = useState(true);
  
  // 🎯 FIXED FOR HIRUNI: බස් එක පිටත්වීමට පැය 1/2කට කලින් පෙන්වන ලයිව් ඇලර්ට් ස්ටේට් එක
  const [dispatchAlert, setDispatchAlert] = useState<any>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const userDetailsString = await AsyncStorage.getItem('userDetails');
      
      // 🎯 WORKSPACE ISOLATION: Fallback value set safely
      let assignedDepot = 'Matara Depot'; 
      
      if (userDetailsString) {
        const cachedUser = JSON.parse(userDetailsString);
        if (cachedUser.depot) {
          assignedDepot = cachedUser.depot;
        } else if (cachedUser.user && cachedUser.user.depot) {
          assignedDepot = cachedUser.user.depot;
        }
      }

      console.log(`📡 Fetching LIVE Dashboard Metrics for Verified Workspace: ${assignedDepot}`);

      // 🎯 FIXED FOR HIRUNI: Injects Authorization header perfectly for protected dashboard endpoint
      const response = await fetch(`http://178.128.20.115:8081/api/parcels/counter-dashboard?depot=${encodeURIComponent(assignedDepot)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setMetrics(data.metrics);
        setDepotName(data.depotName || assignedDepot);
        // 🎯 FIXED FOR HIRUNI: බැක්එන්ඩ් එකෙන් එන සැබෑම ඇලර්ට් දත්ත මෙතනට සින්ක් කරයි
        setDispatchAlert(data.activeAlert || null);
      }
    } catch (error) {
      console.log("❌ Dashboard Cross-Depot Sync Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [])
  );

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

      <View style={styles.header}>
        <Text style={styles.headerText}>SLTB Parcel Counter</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        <View style={styles.locationRow}>
          <View>
            <Text style={styles.locationSub}>Counter Location</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
              <Ionicons name="location" size={20} color="#80000D" />
              <Text style={styles.locationMain}>{depotName}</Text>
            </View>
          </View>
        </View>

        {/* 🎯 FIXED FOR HIRUNI: SMART RETURN FLEET LOADING REMINDER BANNER */}
        {/* බස් එක යන්න පැය බාගයකට කලින් විතරක් මේ රතු පාට බැනර් එක ඔටෝමැටිකලිම උඩින්ම පැනලා ස්ටාෆ් එකට මතක් කරයි */}
        {dispatchAlert && (
          <View style={styles.alertBannerBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialCommunityIcons name="bus-alert" size={26} color="#D32F2F" style={{ marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.alertBannerTitle}>⏰ Fleet Loading Reminder</Text>
                <Text style={styles.alertBannerDesc}>
                  {dispatchAlert.departureTime} ට පිටත්වන <Text style={{ fontWeight: 'bold' }}>{dispatchAlert.busNumber}</Text> බස් රථයට රිටර්න් පාර්සල් <Text style={{ fontWeight: 'bold', color: '#D32F2F' }}>{dispatchAlert.count}</Text> ක් පැටවීමට මතක් කරමු! (තව මිනිත්තු {dispatchAlert.remainingMinutes} යි)
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.activityCard}>
          <Text style={styles.cardTitle}>Today's Activity</Text>
          <View style={styles.gridRow}>
            <View style={styles.metricBox}>
              <View style={styles.iconCircle}><MaterialCommunityIcons name="cube-outline" size={22} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Received Today</Text>
                <Text style={styles.metricValue}>{metrics?.receivedToday ?? 0}</Text>
              </View>
            </View>
            
            {/* 🎯 FIXED FOR HIRUNI: පරණ Pickup කාඩ් එක වෙනුවට Today Expired කාඩ් එක එක් කිරීම */}
            <View style={styles.metricBox}>
              <View style={[styles.iconCircle, { backgroundColor: '#E65100' }]}><Ionicons name="alert-circle-outline" size={22} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Today Expired</Text>
                <Text style={[styles.metricValue, { color: '#E65100' }]}>{metrics?.todayExpired ?? 0}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.gridRow, { marginTop: 20 }]}>
            <View style={styles.metricBox}>
              <View style={styles.iconCircle}><Ionicons name="warning-outline" size={22} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Unclaimed</Text>
                <Text style={styles.metricValue}>{metrics?.unclaimed ?? 0}</Text>
              </View>
            </View>
            <View style={styles.metricBox}>
              <View style={styles.iconCircle}><FontAwesome5 name="bus" size={16} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Returning</Text>
                <Text style={styles.metricValue}>{metrics?.returning ?? 0}</Text>
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeader}>Quick Actions</Text>
        
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionSquare} onPress={() => router.push('/(counter)/intake')}>
            <View style={[styles.actionIconCircle, { backgroundColor: '#FFF5F5' }]}><MaterialCommunityIcons name="barcode-scan" size={26} color="#80000D" /></View>
            <Text style={styles.actionLabel}>Scan</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionSquare} onPress={() => router.push('/(counter)/deliver')}>
            <View style={[styles.actionIconCircle, { backgroundColor: '#F0F5FF' }]}><Ionicons name="hand-left-outline" size={26} color="#002072" /></View>
            <Text style={styles.actionLabel}>Deliver</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionSquare} 
            onPress={() => router.push({ pathname: '/(counter)/unclaimed', params: { initialTab: 'COLLECTED' } })}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#EAFDF5' }]}><MaterialCommunityIcons name="dolly" size={26} color="#10B981" /></View>
            <Text style={styles.actionLabel}>All Parcels</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.actionsRow, { justifyContent: 'flex-start', gap: 16, marginTop: 14 }]}>
          <TouchableOpacity 
            style={styles.actionSquare}
            onPress={() => router.push({ pathname: '/(counter)/unclaimed', params: { initialTab: 'EXPIRED' } })} 
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#FFFBEB' }]}><Ionicons name="alert-circle-outline" size={26} color="#F59E0B" /></View>
            <Text style={styles.actionLabel}>Expired</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionSquare} 
            onPress={() => router.push({ pathname: '/(counter)/unclaimed', params: { initialTab: 'RETURN' } })}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#F5F3FF' }]}><MaterialCommunityIcons name="keyboard-return" size={26} color="#8B5CF6" /></View>
            <Text style={styles.actionLabel}>Return Parcels</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.returnAlertCard}>
          <Text style={styles.alertTitle}>Today's Return Parcels</Text>
          <Text style={styles.alertSub}>{metrics?.returning ?? 0} parcels to return</Text>
          <TouchableOpacity 
            style={styles.orangeBtn} 
            onPress={() => router.push({ pathname: '/(counter)/unclaimed', params: { initialTab: 'RETURN' } })}
          >
            <Text style={styles.orangeBtnText}>View Return Parcels</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: { backgroundColor: '#80000D', height: Platform.OS === 'android' ? 82 : 94, justifyContent: 'center', paddingLeft: 20, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 32 },
  headerText: { color: '#FFFFFF', fontSize: 19, fontWeight: 'bold', letterSpacing: 0.3 },
  scrollContainer: { flex: 1, paddingHorizontal: 16 },
  locationRow: { marginTop: 16, marginBottom: 15 },
  locationSub: { fontSize: 12, color: '#888888' },
  locationMain: { fontSize: 20, fontWeight: 'bold', color: '#80000D', marginLeft: 4 },
  activityCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#F0F0F0', elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#002072', marginBottom: 15 },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metricBox: { flexDirection: 'row', alignItems: 'center', width: '48%' },
  iconCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#002072', justifyContent: 'center', alignItems: 'center' },
  metricTextWrapper: { marginLeft: 10 },
  metricLabel: { fontSize: 11, color: '#777777', fontWeight: '500' },
  metricValue: { fontSize: 16, fontWeight: 'bold', color: '#222222', marginTop: 1 },
  sectionHeader: { fontSize: 14, fontWeight: '700', color: '#444444', marginTop: 22, marginBottom: 12 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actionSquare: { backgroundColor: '#FFFFFF', width: '30%', borderRadius: 18, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#EBEBEB', elevation: 2, shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 4 },
  actionIconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionLabel: { fontSize: 11, fontWeight: '600', color: '#444444', textAlign: 'center' },
  returnAlertCard: { backgroundColor: '#FFFDF4', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#FFEAA7', marginTop: 20, marginBottom: 35 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: '#333333' },
  alertSub: { fontSize: 12, color: '#666666', marginTop: 2, marginBottom: 15 },
  orangeBtn: { backgroundColor: '#FFB300', height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  orangeBtnText: { color: '#80000D', fontSize: 13, fontWeight: '700' },
  // 🎯 FIXED FOR HIRUNI: NEW STYLES FOR AUTOMATED DISPATCH LOADING REMINDER BANNER
  alertBannerBox: {
    backgroundColor: '#FFEBEE',
    borderWidth: 1.5,
    borderColor: '#EF9A9A',
    borderRadius: 16,
    padding: 14,
    marginTop: 5,
    marginBottom: 18,
    shadowColor: '#D32F2F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2
  },
  alertBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#C62828',
    marginBottom: 2
  },
  alertBannerDesc: {
    fontSize: 12,
    color: '#B71C1C',
    lineHeight: 18
  }
});