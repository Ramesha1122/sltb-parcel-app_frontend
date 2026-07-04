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
  readyForPickup: number;
  unclaimed: number;
  returning: number;
}

export default function CounterDashboardScreen() {
  const router = useRouter(); 
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [depotName, setDepotName] = useState('Loading Counter...');
  const [loading, setLoading] = useState(true);

  // Fetches live database records mapped specifically to the logged-in administrator's depot branch
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const userDetailsString = await AsyncStorage.getItem('userDetails');
      let assignedDepot = 'Matara Depot';
      
      if (userDetailsString) {
        const cachedUser = JSON.parse(userDetailsString);
        if (cachedUser.depot) {
          assignedDepot = cachedUser.depot;
        }
      }

      const response = await fetch(`http://192.168.43.19:5000/api/parcels/counter-dashboard?depot=${encodeURIComponent(assignedDepot)}`, {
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
      }
    } catch (error) {
      console.log("❌ Dashboard Sync Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🎯 FIXED FOR HIRUNI: Triggers data synchronization every single time this dashboard focus viewport changes active states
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
      {/* Translucent hardware status bar config */}
      <StatusBar backgroundColor="#80000D" barStyle="light-content" translucent={true} />

      {/* Header Container with native hardware padding integration */}
      <View style={styles.header}>
        <Text style={styles.headerText}>SLTB Parcel Counter</Text>
      </View>

      {/* Main Content Layout Block */}
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Branch Workspace Geolocation Panel */}
        <View style={styles.locationRow}>
          <View>
            <Text style={styles.locationSub}>Counter Location</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
              <Ionicons name="location" size={20} color="#80000D" />
              <Text style={styles.locationMain}>{depotName}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.notificationBadge}>
            <Ionicons name="notifications-outline" size={24} color="#80000D" />
            <View style={styles.badgeDot}><Text style={styles.badgeText}>1</Text></View>
          </TouchableOpacity>
        </View>

        {/* Real-time Telemetry Metrics Grid Overview */}
        <View style={styles.activityCard}>
          <Text style={styles.cardTitle}>Today's Activity</Text>
          
          <View style={styles.gridRow}>
            {/* Box 1: Inward Cargo Received */}
            <View style={styles.metricBox}>
              <View style={styles.iconCircle}><MaterialCommunityIcons name="cube-outline" size={22} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Received Today</Text>
                <Text style={styles.metricValue}>{metrics?.receivedToday ?? 0}</Text>
              </View>
            </View>
            {/* Box 2: Verified Cargo Holding Pending Dispatch */}
            <View style={styles.metricBox}>
              <View style={styles.iconCircle}><Ionicons name="time-outline" size={22} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Ready for Pickup</Text>
                <Text style={styles.metricValue}>{metrics?.readyForPickup ?? 0}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.gridRow, { marginTop: 20 }]}>
            {/* Box 3: Overdue Unclaimed Freight Cargo */}
            <View style={styles.metricBox}>
              <View style={styles.iconCircle}><Ionicons name="warning-outline" size={22} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Unclaimed</Text>
                <Text style={styles.metricValue}>{metrics?.unclaimed ?? 0}</Text>
              </View>
            </View>
            {/* Box 4: Return Freight Processing Route Logs */}
            <View style={styles.metricBox}>
              <View style={styles.iconCircle}><FontAwesome5 name="bus" size={16} color="#FFFFFF" /></View>
              <View style={styles.metricTextWrapper}>
                <Text style={styles.metricLabel}>Returning</Text>
                <Text style={styles.metricValue}>{metrics?.returning ?? 0}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Administrative Dashboard Quick Action Triggers */}
        <Text style={styles.sectionHeader}>Quick Actions</Text>
        
        <View style={styles.actionsRow}>
          {/* Action Trigger Node: Barcode Scanning Engine */}
          <TouchableOpacity 
            style={styles.actionSquare} 
            onPress={() => router.push('/(counter)/intake' as any)}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#FFF5F5' }]}>
              <MaterialCommunityIcons name="barcode-scan" size={26} color="#80000D" />
            </View>
            <Text style={styles.actionLabel}>Scan Parcels</Text>
          </TouchableOpacity>

          {/* Action Trigger Node: Security OTP Verification Handover UI */}
          <TouchableOpacity 
            style={styles.actionSquare}
            onPress={() => router.push('/(counter)/deliver' as any)}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#F0F5FF' }]}>
              <Ionicons name="hand-left-outline" size={26} color="#002072" />
            </View>
            <Text style={styles.actionLabel}>Delivery Parcels</Text>
          </TouchableOpacity>

          {/* Action Trigger Node: General Freight Registry Tables */}
          <TouchableOpacity 
            style={styles.actionSquare}
            onPress={() => router.push('/(counter)/parcels' as any)}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#EAFDF5' }]}>
              <MaterialCommunityIcons name="dolly" size={26} color="#10B981" />
            </View>
            <Text style={styles.actionLabel}>All Parcels</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.actionsRow, { justifyContent: 'flex-start', gap: 16, marginTop: 14 }]}>
          {/* Action Trigger Node: Isolated Unclaimed Freight Filter */}
          <TouchableOpacity 
            style={styles.actionSquare}
            onPress={() => router.push('/(counter)/parcels' as any)} 
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#FFFBEB' }]}>
              <Ionicons name="alert-circle-outline" size={26} color="#F59E0B" />
            </View>
            <Text style={styles.actionLabel}>Unclaimed</Text>
          </TouchableOpacity>

          {/* Action Trigger Node: Return Routing System Maps */}
          <TouchableOpacity 
            style={styles.actionSquare}
            onPress={() => router.push('/(counter)/return' as any)}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#F5F3FF' }]}>
              <MaterialCommunityIcons name="keyboard-return" size={26} color="#8B5CF6" />
            </View>
            <Text style={styles.actionLabel}>Return Parcels</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Warning Card: Return Freight Cargo Alerts */}
        <View style={styles.returnAlertCard}>
          <Text style={styles.alertTitle}>Today's Return Parcels</Text>
          <Text style={styles.alertSub}>2 parcels to return</Text>
          
          <View style={styles.alertDetailRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <View style={styles.yellowIconCircle}><Ionicons name="time" size={18} color="#80000D" /></View>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.alertDetailLabel}>Time</Text>
                <Text style={styles.alertDetailValue}>2.00pm</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <View style={styles.yellowIconCircle}><Ionicons name="swap-horizontal" size={18} color="#80000D" /></View>
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.alertDetailLabel}>Route</Text>
                <Text style={styles.alertDetailValue}>Matara-Colombo</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.orangeBtn}
            onPress={() => router.push('/(counter)/return' as any)} 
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
  header: { 
    backgroundColor: '#80000D', 
    height: Platform.OS === 'android' ? 82 : 94, 
    justifyContent: 'center', 
    paddingLeft: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 32,
  },
  headerText: { color: '#FFFFFF', fontSize: 19, fontWeight: 'bold', letterSpacing: 0.3 },
  scrollContainer: { flex: 1, paddingHorizontal: 16 },
  locationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, marginBottom: 15 },
  locationSub: { fontSize: 12, color: '#888888' },
  locationMain: { fontSize: 20, fontWeight: 'bold', color: '#80000D', marginLeft: 4 },
  notificationBadge: { position: 'relative', padding: 4 },
  badgeDot: { position: 'absolute', right: 2, top: 2, backgroundColor: '#80000D', width: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: 'white', fontSize: 9, fontWeight: 'bold' },
  activityCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#F0F0F0', elevation: 2, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#002072', marginBottom: 15 },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metricBox: { flexDirection: 'row', alignItems: 'center', width: '48%' },
  iconCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#002072', justifyContent: 'center', alignItems: 'center' },
  metricTextWrapper: { marginLeft: 10 },
  metricLabel: { fontSize: 11, color: '#777777', fontWeight: '500' },
  metricValue: { fontSize: 16, fontWeight: 'bold', color: '#222222', marginTop: 1 },
  sectionHeader: { fontSize: 14, fontWeight: '700', color: '#444444', marginTop: 22, marginBottom: 12 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actionSquare: { 
    backgroundColor: '#FFFFFF', 
    width: '30%', 
    borderRadius: 18, 
    paddingVertical: 14, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#EBEBEB', 
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4
  },
  actionIconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionLabel: { fontSize: 11, fontWeight: '600', color: '#444444', textAlign: 'center' },
  returnAlertCard: { backgroundColor: '#FFFDF4', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#FFEAA7', marginTop: 20, marginBottom: 35 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: '#333333' },
  alertSub: { fontSize: 12, color: '#666666', marginTop: 2, marginBottom: 15 },
  alertDetailRow: { flexDirection: 'row', marginBottom: 16 },
  yellowIconCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFD32D', justifyContent: 'center', alignItems: 'center' },
  alertDetailLabel: { fontSize: 10, color: '#888888' },
  alertDetailValue: { fontSize: 13, fontWeight: '700', color: '#333333' },
  orangeBtn: { backgroundColor: '#FFB300', height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  orangeBtnText: { color: '#80000D', fontSize: 13, fontWeight: '700' }
});