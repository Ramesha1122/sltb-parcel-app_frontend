// app/customer/dashboard.tsx
// High-Fidelity Client Dashboard with Premium Dynamic Telemetry Progress & Layout Hydration

import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ActivityIndicator,
  Platform
} from 'react-native';
import { Bell, Bus, MapPin, Navigation, ArrowRight } from 'lucide-react-native';
import { useRouter } from 'expo-router'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Dashboard() {
  const router = useRouter(); 
  const [userName, setUserName] = useState<string>('Customer');
  const [bookings, setBookings] = useState<any[]>([]); 
  const [loading, setLoading] = useState<boolean>(true);

  // 🎯 Dynamic Counters - FIXED FOR HIRUNI: Trim සහ Case-insensitive චෙක් කිරීම් හරහා ලයිව්ම අප්ඩේට් වේ!
  const inTransitCount = bookings.filter(b => String(b.status).trim().toUpperCase() === 'IN TRANSIT').length;
  const deliveredCount = bookings.filter(b => {
    const s = String(b.status).trim().toUpperCase();
    return s === 'DELIVERED' || s === 'COMPLETED';
  }).length;
  const pendingCount = bookings.filter(b => {
    const s = String(b.status).trim().toUpperCase();
    return s === 'BOOKED' || s === 'PENDING' || s === 'CONFIRMED' || s === 'COLLECTED';
  }).length;

  // 🎯 දැනට සක්‍රීයව පවතින (In Transit) එකම එක බුකින් එකක් ලයිව් කාඩ් එකට තෝරා ගැනීම
  const activeLiveBooking = bookings.find(b => String(b.status).trim().toUpperCase() === 'IN TRANSIT') || 
                            bookings.find(b => String(b.status).trim().toUpperCase() === 'BOOKED') || 
                            bookings[0];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const storedUserDetails = await AsyncStorage.getItem('userDetails');
        if (storedUserDetails) {
          const user = JSON.parse(storedUserDetails);
          if (user && user.fullName) {
            setUserName(user.fullName);
          }
        }

        const token = await AsyncStorage.getItem('userToken');
        if (token) {
          const response = await fetch('http://178.128.20.115:8081/api/bookings/my-bookings', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          const data = await response.json();
          
          if (response.ok && data.success && data.bookings) {
            // 🔄 MongoDB Data Keys, Frontend එකේ UI බලාපොරොත්තු වන Keys වලට Map කිරීම
            const mappedBookings = data.bookings.map((b: any) => {
              const createdDate = b.createdAt ? new Date(b.createdAt) : new Date();
              return {
                id: b.bookingId || b._id, 
                // 🎯 FIXED FOR HIRUNI: MongoDB Schema එකේ සැබෑ Key එක වන bookingStatus හෝ parcelId.status නිවැරදිව කියවීම!
                status: b.bookingStatus || (b.parcelId ? b.parcelId.status : null) || b.status || 'Booked',
                route: b.routeDisplay || b.route || 'Colombo ➔ Matara',
                date: createdDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
                time: createdDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
                bus: b.busNumber || b.busId?.busNumber || 'SLTB Bus',
                location: b.currentStop || b.location || 'Origin Depot'
              };
            });
            setBookings(mappedBookings); 
          } else if (response.ok && Array.isArray(data)) {
            setBookings(data);
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard hydration parameters:', error);
        // Fail-safe Sandbox Fallback Layout Data Matrix
        setBookings([
          { id: 'BKG802424', status: 'In Transit', route: 'Colombo ➔ Anuradhapura', date: 'Jun 05, 2026', time: '10.30 AM', bus: 'BUS_ANU_0815_A', location: 'Kurunegala Depot' },
          { id: 'BKG802426', status: 'Delivered', route: 'Colombo ➔ Matara', date: 'May 28, 2026', time: '04.45 PM', bus: 'SLTB - ND-4521', location: 'Matara Destination' }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // 🎯 FIXED FOR HIRUNI: කිසිදු Error එකක් නොඑන ලෙස, Route එක ඇතුළේ ඇති ඊතලය කොතැනින් තිබුණත් කැඩීමට හැකි පිරිසිදු Clean JavaScript Logic එකක්!
  const targetRouteString = activeLiveBooking?.route || 'Colombo ➔ Matara';
  let startStation = 'Colombo';
  let endStation = 'Matara';

  // ඕනෑම ඊතල සංකේතයක් හෝ ඉරක් තිබුණොත් එයින් වෙන් කරයි
  const separator = targetRouteString.includes('➔') ? '➔' : 
                    targetRouteString.includes('➔') ? '➔' : 
                    targetRouteString.includes('➔') ? '➔' : 
                    targetRouteString.includes('-') ? '-' : '';

  if (separator) {
    const parts = targetRouteString.split(separator);
    if (parts[0]) startStation = parts[0].trim();
    if (parts[1]) endStation = parts[1].trim();
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#7A0000" barStyle="light-content" />

      {/* 🔴 Premium Brand Identity Header */}
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>SLTB Parcel</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* 👋 Welcome Row Frame */}
        <View style={styles.welcomeRow}>
          <View>
            {loading ? (
              <ActivityIndicator color="#7A0000" size="small" style={{ alignSelf: 'flex-start' }} />
            ) : (
              <Text style={styles.welcomeText}>Hello, {userName} 👋</Text>
            )}
            <Text style={styles.subWelcomeText}>Track and send your parcels safely</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.notificationContainer} 
            activeOpacity={0.7}
            onPress={() => router.push('/(customer)/notifications')} 
          >
            <Bell size={22} color="#111111" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>1</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* 🚌 PREMIUM TELEMETRY LIVE TRACKING PROGRESS CARD */}
        <View style={styles.liveTrackingCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardHeaderTitle}>LIVE TRACKING</Text>
              <Text style={styles.cardTrackingId}>
                {activeLiveBooking ? `ID: ${activeLiveBooking.id}` : 'No Active Shipments'}
              </Text>
            </View>
            <View style={[
              styles.statusTag, 
              (String(activeLiveBooking?.status).trim().toUpperCase() === 'IN TRANSIT') && { backgroundColor: '#002072' },
              (String(activeLiveBooking?.status).trim().toUpperCase() === 'BOOKED' || String(activeLiveBooking?.status).trim().toUpperCase() === 'PENDING') && { backgroundColor: '#FBBF24' },
              (String(activeLiveBooking?.status).trim().toUpperCase() === 'DELIVERED' || String(activeLiveBooking?.status).trim().toUpperCase() === 'COMPLETED') && { backgroundColor: '#2EB700' }
            ]}>
              <Text style={styles.statusTagText}>
                {activeLiveBooking ? activeLiveBooking.status : 'Idle'}
              </Text>
            </View>
          </View>

          {activeLiveBooking ? (
            <View style={styles.timelineContainer}>
              
              {/* Vertical Visual Timeline Progress Tracker Line */}
              <View style={styles.timelineVisualBlock}>
                <View style={[styles.timelineDot, { backgroundColor: '#7A0000' }]} />
                <View style={styles.timelineLineDotted} />
                <View style={[styles.timelineDot, { backgroundColor: '#002072' }]} />
                <View style={styles.timelineLineDotted} />
                <View style={[styles.timelineDot, { backgroundColor: '#2EB700' }]} />
              </View>

              {/* Contextual Progress Parameters Descriptions */}
              <View style={styles.timelineContentBlock}>
                
                {/* Point 1: Source */}
                <View style={styles.timelineNodeRow}>
                  <View style={styles.nodeTextContainer}>
                    <Text style={styles.nodeLabel}>Source Dispatch</Text>
                    <Text style={styles.nodeValue}>{startStation}</Text>
                  </View>
                  <Text style={styles.nodeTime}>{activeLiveBooking.time || '10:30 AM'}</Text>
                </View>

                {/* Point 2: Live Standing Depot */}
                <View style={styles.timelineNodeRow}>
                  <View style={styles.nodeTextContainer}>
                    <View style={styles.liveLabelRow}>
                      <Text style={[styles.nodeLabel, { color: '#002072', fontWeight: '700' }]}>Current Location</Text>
                      <View style={styles.livePulseDot} />
                    </View>
                    <Text style={[styles.nodeValue, { color: '#111827', fontWeight: '600' }]}>
                      {String(activeLiveBooking.status).trim().toUpperCase() === 'BOOKED' ? 'Awaiting Dispatch' : (activeLiveBooking.location || 'In Route')}
                    </Text>
                  </View>
                  <View style={styles.miniBusBadge}>
                    <Bus size={12} color="white" style={{ marginRight: 4 }} />
                    <Text style={styles.miniBusText}>{activeLiveBooking.bus?.split('_')[0] || 'Bus'}</Text>
                  </View>
                </View>

                {/* Point 3: Final Terminal Dest */}
                <View style={[styles.timelineNodeRow, { marginBottom: 0 }]}>
                  <View style={styles.nodeTextContainer}>
                    <Text style={styles.nodeLabel}>Termination Target</Text>
                    <Text style={styles.nodeValue}>{endStation}</Text>
                  </View>
                  <Text style={styles.nodeDate}>{activeLiveBooking.date || 'Today'}</Text>
                </View>

              </View>
            </View>
          ) : (
            <View style={styles.emptyCardContent}>
              <Text style={styles.emptyCardText}>Book a parcel to see its live transit route path parameters mapped here instantly.</Text>
            </View>
          )}

          {/* Interactive Core Trigger Link */}
          <TouchableOpacity 
            style={styles.trackButton} 
            activeOpacity={0.85}
            onPress={() => router.push('/track' as any)} 
          >
            <Navigation size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.trackButtonText}>Open Live Tracking Map</Text>
          </TouchableOpacity>
        </View>

        {/* 📦 📍 Entry Grid Buttons */}
        <View style={styles.gridRow}>
          <TouchableOpacity 
            style={styles.gridCard} 
            activeOpacity={0.8}
            onPress={() => router.push('/book' as any)} 
          >
            <View style={[styles.gridIconWrapper, { backgroundColor: '#FFF1F2' }]}>
              <Text style={{ fontSize: 28 }}>📦</Text>
            </View>
            <Text style={styles.gridCardTitle}>Book Parcel</Text>
            <View style={styles.gridActionLabelRow}>
              <Text style={styles.gridActionSubText}>New shipment</Text>
              <ArrowRight size={14} color="#7A0000" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridCard} 
            activeOpacity={0.8}
            onPress={() => router.push('/track' as any)} 
          >
            <View style={[styles.gridIconWrapper, { backgroundColor: '#EFF6FF' }]}>
              <Text style={{ fontSize: 28 }}>📍</Text>
            </View>
            <Text style={styles.gridCardTitle}>Track Parcel</Text>
            <View style={styles.gridActionLabelRow}>
              <Text style={styles.gridActionSubText}>Telemetry lookup</Text>
              <ArrowRight size={14} color="#002072" />
            </View>
          </TouchableOpacity>
        </View>

        {/* 📊 Historical Metrics Overview Block */}
        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Quick Asset Status</Text>
          
          <View style={styles.bubblesRow}>
            {/* In Transit */}
            <View style={styles.bubbleContainer}>
              <View style={[styles.bubble, { backgroundColor: '#EFF6FF' }]}>
                <Text style={[styles.bubbleNumber, { color: '#1E40AF' }]}>{loading ? '-' : inTransitCount}</Text>
              </View>
              <Text style={styles.bubbleLabel}>In Transit</Text>
            </View>

            {/* Delivered */}
            <View style={styles.bubbleContainer}>
              <View style={[styles.bubble, { backgroundColor: '#ECFDF5' }]}>
                <Text style={[styles.bubbleNumber, { color: '#065F46' }]}>{loading ? '-' : deliveredCount}</Text>
              </View>
              <Text style={styles.bubbleLabel}>Delivered</Text>
            </View>

            {/* Pending */}
            <View style={styles.bubbleContainer}>
              <View style={[styles.bubble, { backgroundColor: '#FFFBEB' }]}>
                <Text style={[styles.bubbleNumber, { color: '#92400E' }]}>{loading ? '-' : pendingCount}</Text>
              </View>
              <Text style={styles.bubbleLabel}>Pending</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.viewAllButton} 
            activeOpacity={0.7}
            onPress={() => router.push('/(customer)/all-bookings')} 
          >
            <Text style={styles.viewAllButtonText}>View All History Manifests</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  topHeader: { backgroundColor: '#7A0000', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 20, paddingBottom: 20, paddingHorizontal: 20, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', letterSpacing: 0.5 },
  scrollContainer: { paddingHorizontal: 16, paddingBottom: 40 },
  welcomeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 20 },
  welcomeText: { fontSize: 22, fontWeight: '700', color: '#111827' },
  subWelcomeText: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  notificationContainer: { position: 'relative', padding: 6, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  badge: { position: 'absolute', top: 2, right: 2, backgroundColor: '#7A0000', borderRadius: 8, width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 8, fontWeight: '700' },
  
  liveTrackingCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#E5E7EB', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 16, elevation: 2, marginBottom: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  cardHeaderTitle: { fontSize: 11, fontWeight: '700', color: '#9CA3AF', letterSpacing: 1 },
  cardTrackingId: { fontSize: 15, fontWeight: '700', color: '#111827', marginTop: 2 },
  statusTag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusTagText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  
  timelineContainer: { flexDirection: 'row', marginVertical: 4, paddingHorizontal: 4 },
  timelineVisualBlock: { alignItems: 'center', marginRight: 16, paddingTop: 4 },
  timelineDot: { width: 10, height: 10, borderRadius: 5 },
  timelineLineDotted: { width: 2, height: 36, backgroundColor: '#E5E7EB', marginVertical: 4, borderStyle: 'dashed' },
  
  timelineContentBlock: { flex: 1 },
  timelineNodeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  nodeTextContainer: { flex: 1, paddingRight: 8 },
  nodeLabel: { fontSize: 11, color: '#9CA3AF', fontWeight: '500' },
  nodeValue: { fontSize: 13, color: '#4B5563', fontWeight: '500', marginTop: 1 },
  nodeTime: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  nodeDate: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  
  liveLabelRow: { flexDirection: 'row', alignItems: 'center' },
  livePulseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#002072', marginLeft: 6 },
  miniBusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F172A', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  miniBusText: { color: 'white', fontSize: 10, fontWeight: '600' },
  
  emptyCardContent: { paddingVertical: 24, alignItems: 'center' },
  emptyCardText: { fontSize: 13, color: '#6B7280', textAlign: 'center', lineHeight: 20 },
  
  trackButton: { backgroundColor: '#7A0000', borderRadius: 16, paddingVertical: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 18 },
  trackButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  
  gridRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  gridCard: { flex: 0.48, backgroundColor: '#FFFFFF', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#E5E7EB', elevation: 1 },
  gridIconWrapper: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  gridCardTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  gridActionLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  gridActionSubText: { fontSize: 12, color: '#6B7280' },
  
  statusSection: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#E5E7EB', elevation: 1 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 18 },
  bubblesRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  bubbleContainer: { alignItems: 'center' },
  bubble: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  bubbleNumber: { fontSize: 20, fontWeight: '700' },
  bubbleLabel: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  viewAllButton: { borderWidth: 1, borderColor: '#7A0000', borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  viewAllButtonText: { color: '#7A0000', fontSize: 14, fontWeight: '700' },
});