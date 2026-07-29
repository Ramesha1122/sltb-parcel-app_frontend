// app/conductor/dashboard.tsx
// High-Fidelity Conductor Dashboard with Premium Dynamic Telemetry Progress & Layout Hydration

import React, { useEffect, useState, useCallback } from 'react'; // 🎯 POOLLED FROM WORKSPACE: useCallback පවතී
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ActivityIndicator,
  Platform,
  Alert // 🎯 Alert මොඩියුලය එකතු කරන ලදී
} from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router'; // 🎯 POOLLED FROM WORKSPACE: useFocusEffect පවතී
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../../services/api'; 

export default function ConductorDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [conductorName, setConductorName] = useState('Conductor');
  const [tripData, setTripData] = useState<any>(null);
  
  // 🎯 FIXED FOR HIRUNI: බටන් මාරුවීම ක්ෂණිකව සහ ස්ථාවරව පාලනය කිරීමට Local State එකක් එක් කළා, වෙනත් දත්ත වෙනස් කර නැත!
  const [activeTripStatus, setActiveTripStatus] = useState<string>('IDLE');
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just now');
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const fetchConductorData = async () => {
    try {
      // 🔐 Conductor ගේ විස්තර AsyncStorage එකෙන් කියවා ගැනීම
      const storedUser = await AsyncStorage.getItem('userDetails');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setConductorName(user.fullName || 'Conductor');
      }

      // 📡 බැක්එන්ඩ් සර්වර් එකට කතා කර සැබෑ දත්ත ඇදීම
      const response = await API.get('/api/bookings/conductor/live-trip');
      const data = response.data;
      
      if (data && data.success) {
        setTripData(data.trip); // 🎯 FIXED: අලුත් trip object payload එක කෙලින්ම සෙට් කිරීම
        setIsOnline(true);

        // 🎯 FIXED: බැක්එන්ඩ් එකෙන් ලැබෙන සැබෑ ස්ටේටස් එක ලෝකල් ස්ටේට් එකට සින්ක් කිරීම
        const serverStatus = String(data.trip?.status).trim().toUpperCase();
        setActiveTripStatus(serverStatus);

        const now = new Date();
        const formattedTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        setLastSyncTime(`Today at ${formattedTime}`);
      } else {
        throw new Error("No active trip payload found.");
      }
    } catch (error: any) {
      console.log("📡 Core Sync Warning: Falling back to secured active cache node.", error.message);
      setIsOnline(false);
      setLastSyncTime('Offline Mode (Cached)');
      
      setTripData({
        busNo: 'SLTB-PENDING',
        route: 'Route Matching In Progress',
        loadedParcels: 0,
        totalParcels: 0,
        remainingParcels: 0, 
        totalWeight: '0.0 kg',
        departureTime: '--:--',
        status: 'Idle',
        currentStop: 'Origin Depot',
        origin: 'Origin',
        destination: 'Destination'
      });
    } finally {
      setLoading(false);
    }
  };

  // 🎯 START TRIP ENGINE
  const handleStartTrip = async () => {
    try {
      setLoading(true);
      const response = await API.put('/api/bookings/conductor/start-trip');
      
      if (response.data.success) {
        setActiveTripStatus('IN TRANSIT');
        Alert.alert("🚀 SLTB Support", response.data.message || "Trip started successfully!");
        await fetchConductorData(); 
      }
    } catch (error: any) {
      console.log("❌ Start Trip Error:", error.message);
      Alert.alert("❌ Dispatch Error", error.response?.data?.message || "Could not start the trip engine.");
    } finally {
      setLoading(false);
    }
  };

  // 🏁 CLOSE TRIP ENGINE
  const handleCloseTrip = async () => {
    try {
      setLoading(true);
      const response = await API.put('/api/bookings/conductor/close-trip');
      if (response.data.success) {
        setActiveTripStatus('DELIVERED');
        Alert.alert("🏁 Destination Reached", "Trip concluded! All parcels shifted to ARRIVED status. Handover scanning is now enabled.");
        await fetchConductorData(); 
      }
    } catch (error: any) {
      console.log("❌ Close Trip Error:", error.message);
      Alert.alert("❌ Conclude Error", error.response?.data?.message || "Could not close the trip registry.");
    } finally {
      setLoading(false);
    }
  };

  // 🔐 INTERACTIVE GATEKEEPER NAVIGATION GUARD
  const handleDeliveryNavigationGuard = () => {
    if (activeTripStatus === 'IN TRANSIT' || activeTripStatus === 'IN BUS CARGO') {
      Alert.alert(
        "Handover Gate Locked 🔒",
        "The vehicle is currently in transit. Please click 'Close Trip' once you reach the destination depot to unlock final receiver handover scanning."
      );
    } else {
      router.push('/(conductor)/delivery-scan' as any);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchConductorData();
    }, [])
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#7A0000" />
      </View>
    );
  }

  // 📊 FIXED FOR HIRUNI: සැබෑ ලෙස පටවපු ප්‍රමාණය 0/5, 1/5 ලෙස ලස්සනට වැඩ කරන Math Logic එක
  const total = tripData?.totalParcels !== undefined ? Number(tripData.totalParcels) : 0; // අද දවසේ Assign කළ මුළු ගණන (උදා: 5)
  const loaded = tripData?.loadedParcels !== undefined ? Number(tripData.loadedParcels) : 0; // 🎯 සැබෑ ලෙස QR Scan කර බස් රථයට පැටවූ ප්‍රමාණය (මුලින්ම 0 වේ!)
  const remaining = tripData?.remainingParcels !== undefined ? Number(tripData.remainingParcels) : 0; // 🎯 තවම ස්කෑන් කරන්න ඉතිරි ප්‍රමාණය (මුලින්ම 5 වේ!)
  
  const progressPercent = total > 0 ? Math.round((loaded / total) * 100) : 0; // 🎯 0% සිට නිවැරදිව පිරීගෙන යයි!

  const currentHour = new Date().getHours();
  const greetingText = currentHour < 12 ? 'Good Morning' : currentHour < 17 ? 'Good Afternoon' : 'Good Evening';

  const getStatusTagColor = (status: string) => {
    const cleanStatus = String(status).trim().toUpperCase();
    if (cleanStatus === 'IN TRANSIT' || cleanStatus === 'IN BUS CARGO') return '#7A0000';
    if (cleanStatus === 'ARRIVED' || cleanStatus === 'DELIVERED' || cleanStatus === 'READY') return '#16A34A';
    if (cleanStatus === 'PENDING') return '#FBBF24';
    return '#9CA3AF'; 
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#7A0000" barStyle="light-content" />

      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Home</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* 👋 Greetings Frame */}
        <View style={styles.welcomeRow}>
          <Text style={styles.welcomeText}>{greetingText}, {conductorName.split(' ')[0]}</Text>
          <TouchableOpacity style={styles.notificationContainer} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={26} color="#111111" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>1</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 🚌 CURRENT ROUTE & PARCEL PROGRESS CARD */}
        <View style={styles.mainOperationalCard}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flex: 0.7 }}>
              <Text style={styles.metaLabel}>Current Route</Text>
              <Text style={styles.routeText}>
                {tripData?.origin && tripData?.destination ? `${tripData.origin} ➔ ${tripData.destination}` : tripData?.route || 'No Route Assigned'}
              </Text>
            </View>
            <View style={[styles.inTransitTag, { backgroundColor: getStatusTagColor(activeTripStatus) }]}>
              <Text style={[styles.inTransitTagText, { color: '#FFFFFF' }]}>
                {activeTripStatus === 'DELIVERED' ? 'Arrived' : activeTripStatus}
              </Text>
            </View>
          </View>

          <View style={styles.busInfoRow}>
            <View style={styles.busIconContainer}>
              <FontAwesome5 name="bus" size={16} color="white" />
            </View>
            <View style={styles.metaTextGroup}>
              <Text style={styles.metaLabelSmall}>Bus Number</Text>
              <Text style={styles.metaValueText}>{tripData?.busNo || 'Calculating...'}</Text>
            </View>
          </View>

          <Text style={styles.sectionLabelDivider}>Parcel Progress</Text>

          <View style={styles.metricsTwinRow}>
            <View style={styles.metricItemBox}>
              <View style={[styles.metricIconCircle, { backgroundColor: '#002072' }]}>
                <MaterialCommunityIcons name="cube-outline" size={18} color="white" />
              </View>
              <View>
                <Text style={styles.metaLabelSmall}>Loaded</Text>
                {/* 🎯 FIXED: `0/5` ලෙස ලස්සනට පෙන්වයි */}
                <Text style={styles.metricValueBold}>{loaded}/{total}</Text>
              </View>
            </View>

            <View style={styles.metricItemBox}>
              <View style={[styles.metricIconCircle, { backgroundColor: '#002072' }]}>
                <MaterialCommunityIcons name="clock-outline" size={18} color="white" />
              </View>
              <View>
                <Text style={styles.metaLabelSmall}>Remaining</Text>
                {/* 🎯 FIXED: ඉතිරි ගණන (5) ලෙස ලස්සනට පෙන්වයි */}
                <Text style={styles.metricValueBold}>{remaining}</Text>
              </View>
            </View>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressTextRow}>
              <Text style={styles.progressLabel}>Progress</Text>
              <Text style={styles.progressPercentText}>{progressPercent}% Loaded</Text>
            </View>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>
          </View>
        </View>

        {/* ⚠️ WHAT TO DO NEXT ACTION BANNER */}
        {remaining > 0 && total > 0 && activeTripStatus !== 'DELIVERED' && activeTripStatus !== 'ARRIVED' && (
          <View style={styles.warningActionBanner}>
            <Text style={styles.warningTitle}>What to do next</Text>
            <Text style={styles.warningSubText}>Scan remaining {remaining} parcels before departure</Text>
            <TouchableOpacity 
              style={styles.scanButton} 
              activeOpacity={0.8}
              onPress={() => router.push('/(conductor)/load' as any)} 
            >
              <Text style={styles.scanButtonText}>Scan Now</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 🛠️ QUICK ACTIONS GRID */}
        <Text style={styles.gridSectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGridRow}>
          <TouchableOpacity style={styles.gridActionItem} activeOpacity={0.7} onPress={() => router.push('/(conductor)/load' as any)}>
            <View style={styles.gridAssetFrame}>
              <Text style={{ fontSize: 30 }}>🚚</Text>
            </View>
            <Text style={styles.gridActionLabel}>Load Parcels</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridActionItem} activeOpacity={0.7} onPress={handleDeliveryNavigationGuard}>
            <View style={styles.gridAssetFrame}>
              <Text style={{ fontSize: 30 }}>🤝</Text>
            </View>
            <Text style={styles.gridActionLabel}>Delivery Parcels</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridActionItem} activeOpacity={0.7} onPress={() => router.push('/(conductor)/all-parcels' as any)}>
            <View style={styles.gridAssetFrame}>
              <Text style={{ fontSize: 30 }}>📦</Text>
            </View>
            <Text style={styles.gridActionLabel}>All Parcels</Text>
          </TouchableOpacity>
        </View>

        {/* 📋 ROUTE DETAILS MANIFEST */}
        <View style={styles.routeManifestCard}>
          <Text style={styles.manifestTitle}>Route Details</Text>

          <View style={styles.manifestDataRow}>
            <View style={styles.manifestLeftKeyRow}>
              <MaterialCommunityIcons name="cube-send" size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
              <Text style={styles.manifestKeyText}>Total Parcels</Text>
            </View>
            <Text style={styles.manifestValueText}>{total} parcels</Text>
          </View>

          <View style={styles.manifestDataRow}>
            <View style={styles.manifestLeftKeyRow}>
              <MaterialCommunityIcons name="weight-kilogram" size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
              <Text style={styles.manifestKeyText}>Total Weight</Text>
            </View>
            <Text style={styles.manifestValueText}>{tripData?.totalWeight || '0.0 kg'}</Text>
          </View>

          <View style={styles.manifestDataRow}>
            <View style={styles.manifestLeftKeyRow}>
              <MaterialCommunityIcons name="clock-start" size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
              <Text style={styles.manifestKeyText}>Departure Time</Text>
            </View>
            <Text style={styles.manifestValueText}>{tripData?.departureTime || '--:--'}</Text>
          </View>

          <View style={styles.manifestDataRow}>
            <View style={styles.manifestLeftKeyRow}>
              <Ionicons name="location-outline" size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
              <Text style={styles.manifestKeyText}>Current Stop</Text>
            </View>
            <Text style={styles.manifestValueText}>{tripData?.currentStop || 'Origin Depot'}</Text>
          </View>

          {activeTripStatus === 'IN TRANSIT' || activeTripStatus === 'IN BUS CARGO' ? (
            <TouchableOpacity 
              style={[styles.manageTripButton, { backgroundColor: '#16A34A' }]} 
              activeOpacity={0.85}
              onPress={handleCloseTrip}
            >
              <Text style={styles.manageTripButtonText}>🏁 Close Trip (Arrived)</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[styles.manageTripButton, { backgroundColor: (activeTripStatus === 'ARRIVED' || activeTripStatus === 'DELIVERED') ? '#E5E7EB' : '#7A0000' }]} 
              activeOpacity={0.85}
              onPress={handleStartTrip}
              disabled={activeTripStatus === 'ARRIVED' || activeTripStatus === 'DELIVERED'} 
            >
              <Text style={[styles.manageTripButtonText, { color: (activeTripStatus === 'ARRIVED' || activeTripStatus === 'DELIVERED') ? '#9CA3AF' : '#FFFFFF' }]}>
                {(activeTripStatus === 'ARRIVED' || activeTripStatus === 'DELIVERED') ? '🏁 Route Completed' : '🚀 Start Trip'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 📶 SYSTEM STATUS BANNER */}
        <View style={[styles.systemStatusBanner, { 
          backgroundColor: isOnline ? '#DCFCE7' : '#FEE2E2', 
          borderColor: isOnline ? '#BBF7D0' : '#FCA5A5' 
        }]}>
          <View style={styles.statusBannerLeftRow}>
            <View style={styles.statusSignalIconBox}>
              {isOnline ? (
                <Ionicons name="wifi" size={20} color="#16A34A" />
              ) : (
                <MaterialCommunityIcons name="wifi-off" size={20} color="#DC2626" />
              )}
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.statusBannerTitle, { color: isOnline ? '#16A34A' : '#DC2626' }]}>
                {isOnline ? 'System Online' : 'System Offline'}
              </Text>
              <Text style={[styles.statusBannerSub, { color: isOnline ? '#16A34A' : '#DC2626' }]}>
                Last sync: {lastSyncTime}
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  topHeader: { backgroundColor: '#7A0000', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 20, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  scrollContainer: { paddingHorizontal: 16, paddingBottom: 30 },
  welcomeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 16 },
  welcomeText: { fontSize: 24, fontWeight: '700', color: '#7A0000' },
  notificationContainer: { position: 'relative', padding: 4 },
  badge: { position: 'absolute', top: 0, right: 0, backgroundColor: '#7A0000', borderRadius: 8, width: 16, height: 16, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '700' },
  mainOperationalCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#E5E7EB', shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 12, elevation: 1, marginBottom: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  metaLabel: { fontSize: 12, color: '#9CA3AF', fontWeight: '500' },
  routeText: { fontSize: 18, fontWeight: '700', color: '#002072', marginTop: 4 },
  inTransitTag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, minWidth: 80, alignItems: 'center' },
  inTransitTagText: { fontSize: 11, fontWeight: '700' },
  busInfoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  busIconContainer: { backgroundColor: '#002072', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  metaTextGroup: { marginLeft: 12 },
  metaLabelSmall: { fontSize: 11, color: '#9CA3AF', fontWeight: '500' },
  metaValueText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  sectionLabelDivider: { fontSize: 12, fontWeight: '700', color: '#4B5563', letterSpacing: 0.5, marginVertical: 14 },
  metricsTwinRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metricItemBox: { flex: 0.48, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FAF9F6', borderRadius: 16, padding: 10, borderWidth: 1, borderColor: '#F3F4F6' },
  metricIconCircle: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  metricValueBold: { fontSize: 15, fontWeight: '700', color: '#111827', marginTop: 1 },
  progressSection: { marginTop: 16 },
  progressTextRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  progressLabel: { fontSize: 12, color: '#9CA3AF', fontWeight: '500' },
  progressPercentText: { fontSize: 12, fontWeight: '700', color: '#7A0000' },
  progressBarBackground: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#7A0000', borderRadius: 4 },
  warningActionBanner: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, borderWidth: 1.5, borderColor: '#FBBF24', marginBottom: 20 },
  warningTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  warningSubText: { fontSize: 13, color: '#4B5563', marginTop: 4, marginBottom: 14 },
  scanButton: { backgroundColor: '#FBBF24', borderRadius: 20, paddingVertical: 12, alignItems: 'center' },
  scanButtonText: { color: '#111827', fontSize: 14, fontWeight: '700' },
  gridSectionTitle: { fontSize: 14, fontWeight: '700', color: '#4B5563', marginBottom: 14 },
  actionsGridRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  gridActionItem: { flex: 0.31, backgroundColor: '#FFFFFF', borderRadius: 16, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', elevation: 1 },
  gridAssetFrame: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FAF9F6', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  gridActionLabel: { fontSize: 11, fontWeight: '600', color: '#6B7280', textAlign: 'center' },
  routeManifestCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#E5E7EB', elevation: 1, marginBottom: 16 },
  manifestTitle: { fontSize: 16, fontWeight: '700', color: '#7A0000', marginBottom: 16 },
  manifestDataRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  manifestLeftKeyRow: { flexDirection: 'row', alignItems: 'center' },
  manifestKeyText: { fontSize: 13, color: '#4B5563', fontWeight: '500' },
  manifestValueText: { fontSize: 13, fontWeight: '600', color: '#111827' },
  manageTripButton: { borderRadius: 20, paddingVertical: 14, alignItems: 'center', marginTop: 18 },
  manageTripButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  systemStatusBanner: { borderRadius: 16, padding: 14, borderWidth: 1 },
  statusBannerLeftRow: { flexDirection: 'row', alignItems: 'center' },
  statusSignalIconBox: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  statusBannerTitle: { fontSize: 14, fontWeight: '700' },
  statusBannerSub: { fontSize: 11, opacity: 0.8, marginTop: 1 }
});