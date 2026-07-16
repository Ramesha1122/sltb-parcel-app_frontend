// app/(conductor)/routes.tsx
// High-Fidelity Assigned Shifts Matrix with Triple Insight Cards & Actionable Depot Contacts

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  Linking, // 👈 direct call එකක් ගන්න එකතු කළා
  Alert
} from 'react-native';
import { Ionicons, FontAwesome5, Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

// 🎯 TypeScript Structure එක අර්ථ දැක්වීම (No More Errors)
interface ConductorShift {
  departureTime: string;
  arrivalTime: string;
  routeNumber: string;
  routeDisplay: string;
  status: string;
  origin: string;
  destination: string;
  assignedCount: number;
  deliveredCount: number;
  notDeliveredCount: number;
}

export default function AssignedShiftsScreen() {
  const router = useRouter();
  const [routesList, setRoutesList] = useState<ConductorShift[]>([]);
  const [activeShiftIndex, setActiveShiftIndex] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // 📡 බැක්එන්ඩ් එකෙන් සැබෑ ඩේටාබේස් දත්ත පමණක් ලබා ගැනීම
  const fetchShiftData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      
      const response = await fetch('http://178.128.20.115:8081/api/parcels/conductor-route', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok && data.success && data.routes) {
        setRoutesList(data.routes);
      } else {
        setRoutesList([]);
      }
    } catch (error) {
      console.log("❌ Database Connection Error: Cannot fetch live shifts.", error);
      setRoutesList([]); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShiftData();
  }, []);

  // 📞 ඩිපෝ එකට Call එකක් ගන්නා ප්‍රධාන ලොජික් එක
  const handleDepotCall = (number: string, station: string) => {
    Alert.alert(
      "Connect to Depot",
      `Do you want to call ${station} Parcel Counter?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Call Now", onPress: () => Linking.openURL(`tel:${number}`) }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.mainContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#80000D" />
      </View>
    );
  }

  const currentShift: ConductorShift | null = routesList[activeShiftIndex] || null;

  // 🔄 රවුට් එක අනුව සැබෑ ඩිපෝ ෆෝන් නම්බර්ස් වෙන් කිරීම
  const isColomboOrigin = currentShift?.origin?.toLowerCase().includes('colombo');
  const originDepotName = isColomboOrigin ? "Colombo Depot" : "Matara Depot";
  const originDepotPhone = isColomboOrigin ? "0112324523" : "0412222271";
  
  const destDepotName = isColomboOrigin ? "Matara Depot" : "Colombo Depot";
  const destDepotPhone = isColomboOrigin ? "0412222271" : "0112324523";

  return (
    <SafeAreaView style={styles.mainContainer}>
      <StatusBar backgroundColor="#80000D" barStyle="light-content" />

      {/* 🔴 Top Header Matching image_59737f.png Specification */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Today’s Assign Shifts</Text>
        <TouchableOpacity onPress={fetchShiftData} style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* 💳 1. DYNAMIC SEGMENTED TAB BAR */}
      <View style={styles.segmentedTabBar}>
        {routesList.length > 0 ? (
          routesList.map((shift, index) => {
            const isSelected = activeShiftIndex === index;
            return (
              <TouchableOpacity
                key={index}
                activeOpacity={0.8}
                style={[styles.segmentTab, isSelected && styles.activeSegmentTab]}
                onPress={() => setActiveShiftIndex(index)}
              >
                <Text style={[styles.segmentTabText, isSelected ? styles.activeTabText : styles.inactiveTabText]}>
                  {shift.departureTime}
                </Text>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.segmentTab}>
            <Text style={styles.inactiveTabText}>No Shifts</Text>
          </View>
        )}
        <View style={styles.emptySegmentSpacer} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {currentShift ? (
          <View>
            {/* 🏷️ 2. MAIN ROUTE INFOCARD */}
            <View style={styles.routeCard}>
              <View style={styles.cardHeaderRow}>
                <View>
                  <Text style={styles.routeLabel}>Route</Text>
                  <Text style={styles.routeNumberText}>{currentShift.routeNumber}</Text>
                </View>
                <View style={[
                  styles.statusBadge, 
                  currentShift.status === 'Completed' ? styles.badgeCompleted : styles.badgeActive
                ]}>
                  <Text style={styles.statusBadgeText}>{currentShift.status}</Text>
                </View>
              </View>

              <View style={styles.cardDivider} />

              <View style={styles.locationDisplayRow}>
                <Ionicons name="location-outline" size={20} color="#002072" style={{ marginRight: 10 }} />
                <Text style={styles.locationDisplayText}>{currentShift.routeDisplay}</Text>
              </View>
            </View>

            {/* 🗺️ 3. VERTICAL TIMELINE DESIGN */}
            <Text style={styles.sectionHeaderTitle}>Route Journey Tracking</Text>
            
            <View style={styles.timelineBox}>
              <View style={styles.verticalTimelineLine} />

              {/* Node 1: Origin Stop */}
              <View style={styles.timelineItemRow}>
                <View style={styles.busIconOuterRing}>
                  <FontAwesome5 name="bus" size={16} color="#002072" />
                </View>
                <View style={styles.timelineDetailsBody}>
                  <Text style={styles.stationNameText}>{currentShift.origin}</Text>
                  <Text style={styles.stationTimeText}>{currentShift.departureTime}</Text>
                </View>
              </View>

              {/* Node 2: Destination Stop */}
              <View style={styles.timelineItemRow}>
                <View style={styles.pinIconOuterRing}>
                  <Ionicons name="location-sharp" size={16} color="#002072" />
                </View>
                <View style={styles.timelineDetailsBody}>
                  <Text style={styles.stationNameText}>{currentShift.destination}</Text>
                  <Text style={styles.stationTimeText}>{currentShift.arrivalTime}</Text>
                </View>
              </View>
            </View>

            {/* 📊 4. BOTTOM INSIGHT TRIPLE CARDS WITH SPEC-COLORS */}
            <Text style={styles.sectionHeaderTitle}>Route Parcel Details</Text>
            
            <View style={styles.tripleInsightRow}>
              {/* Card A: Assigned */}
              <View style={styles.insightStatsCard}>
                <Text style={styles.insightBoxLabelText}>Assigned</Text>
                <Text style={[styles.insightStatsCounterNumber, { color: '#002072' }]}>
                  {currentShift.assignedCount}
                </Text>
              </View>

              {/* Card B: Delivered */}
              <View style={styles.insightStatsCard}>
                <Text style={styles.insightBoxLabelText}>Delivered</Text>
                <Text style={[styles.insightStatsCounterNumber, { color: '#5B9A05' }]}>
                  {currentShift.deliveredCount}
                </Text>
              </View>

              {/* Card C: Not Delivered */}
              <View style={styles.insightStatsCard}>
                <Text style={styles.insightBoxLabelText}>Not Delivered</Text>
                <Text style={[styles.insightStatsCounterNumber, { color: '#80000D' }]}>
                  {currentShift.notDeliveredCount}
                </Text>
              </View>
            </View>

            {/* 📞 5. 🎯 NEW DYNAMIC FEATURE: VIEW ROUTE CONTACTS BUTTON */}
            {/* 👈 ඔයා ඉල්ලපු සුපිරිම බටන් එක මෙතනට ප්ලග් කලා හිරුනි! */}
            <Text style={styles.sectionHeaderTitle}>Depot Communications</Text>
            <View style={styles.contactActionContainer}>
              <TouchableOpacity 
                style={styles.routeContactButton}
                activeOpacity={0.85}
                onPress={() => handleDepotCall(destDepotPhone, destDepotName)}
              >
                <Feather name="phone-call" size={16} color="#FFFFFF" style={{ marginRight: 10 }} />
                <Text style={styles.routeContactButtonText}>Call {destDepotName} Counter</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.routeContactButton, { backgroundColor: '#F59E0B', marginTop: 10 }]}
                activeOpacity={0.85}
                onPress={() => handleDepotCall(originDepotPhone, originDepotName)}
              >
                <Feather name="phone-call" size={16} color="#111827" style={{ marginRight: 10 }} />
                <Text style={[styles.routeContactButtonText, { color: '#111827' }]}>Call {originDepotName} Counter</Text>
              </TouchableOpacity>
            </View>

          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="bus-outline" size={50} color="#9CA3AF" />
            <Text style={styles.emptyText}>No live database shifts found for today.</Text>
            <Text style={styles.emptySubText}>Please verify that your backend server is up and the Route document has registered departure times.</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { backgroundColor: '#80000D', height: 90, flexDirection: 'row', alignItems: 'center', paddingTop: Platform.OS === 'android' ? 25 : 40, paddingHorizontal: 16 },
  backButton: { padding: 5, marginRight: 10 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white', flex: 1 },
  refreshButton: { padding: 5 },
  segmentedTabBar: { flexDirection: 'row', backgroundColor: '#FFFFFF', height: 52, borderBottomWidth: 1.5, borderBottomColor: '#E5E7EB' },
  segmentTab: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRightWidth: 1, borderRightColor: '#E5E7EB' },
  activeSegmentTab: { borderBottomWidth: 3.5, borderBottomColor: '#F59E0B' },
  segmentTabText: { fontSize: 15, fontWeight: '700' },
  activeTabText: { color: '#111827' },
  inactiveTabText: { color: '#9CA3AF' },
  emptySegmentSpacer: { flex: 1 },
  scrollContainer: { flex: 1, paddingHorizontal: 20, marginTop: 22 },
  sectionHeaderTitle: { fontSize: 16, fontWeight: 'bold', color: '#80000D', marginTop: 26, marginBottom: 16 },
  routeCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 20, borderWidth: 1, borderColor: '#E5E7EB', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 3, marginTop: 5 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  routeLabel: { fontSize: 12, color: '#9CA3AF', fontWeight: '500' },
  routeNumberText: { fontSize: 16, fontWeight: 'bold', color: '#80000D', marginTop: 4 },
  statusBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12 },
  badgeCompleted: { backgroundColor: '#5B9A05' }, 
  badgeActive: { backgroundColor: '#F59E0B' },
  statusBadgeText: { fontSize: 12, color: '#FFFFFF', fontWeight: 'bold' },
  cardDivider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 16 },
  locationDisplayRow: { flexDirection: 'row', alignItems: 'center' },
  locationDisplayText: { fontSize: 17, fontWeight: 'bold', color: '#002072' },
  timelineBox: { paddingLeft: 10, position: 'relative', marginVertical: 5 },
  verticalTimelineLine: { position: 'absolute', left: 29, top: 25, bottom: 25, width: 2, backgroundColor: '#D1D5DB' },
  timelineItemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  busIconOuterRing: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: '#002072', justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF', zIndex: 3 },
  pinIconOuterRing: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center', zIndex: 3 },
  timelineDetailsBody: { marginLeft: 18 },
  stationNameText: { fontSize: 16, fontWeight: 'bold', color: '#002072' },
  stationTimeText: { fontSize: 13, color: '#6B7280', marginTop: 3 },
  tripleInsightRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, marginBottom: 16 },
  insightStatsCard: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#C8C8C8', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginHorizontal: 5 },
  insightBoxLabelText: { fontSize: 12, color: '#6B7280', fontWeight: '500', textAlign: 'center' },
  insightStatsCounterNumber: { fontSize: 22, fontWeight: 'bold', marginTop: 8 },
  
  // 📞 NEW CONTACT ACTIONS BUTTON STYLES SHEET
  contactActionContainer: { marginBottom: 40 },
  routeContactButton: { backgroundColor: '#002072', flexDirection: 'row', height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  routeContactButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 60, paddingHorizontal: 20 },
  emptyText: { fontSize: 16, fontWeight: 'bold', color: '#4B5563', marginTop: 12, textAlign: 'center' },
  emptySubText: { fontSize: 13, color: '#9CA3AF', marginTop: 6, textAlign: 'center' }
});