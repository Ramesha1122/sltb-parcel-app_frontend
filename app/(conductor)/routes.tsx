// app/(conductor)/routes.tsx
// High-Fidelity Conductor Route Timeline & Timetable Screen Linked to Bottom Navigation

import React, { useState, useEffect } from 'react'; 
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  SafeAreaView, 
  Platform, 
  StatusBar
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RouteDetailsScreen() {
  const [routeData, setRouteData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchRouteDetails = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch('http://192.168.43.19:5000/api/parcels/conductor-route', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setRouteData(data.routeInfo);
      }
    } catch (error) {
      console.log("Sandbox active for Route Subsystem.");
      setRouteData({
        busNumber: 'WP ND-1320',
        busStatus: 'In Transit',
        routeName: 'Colombo ➔ Matara (Expressway)',
        origin: 'Colombo Bastian Mawatha',
        destination: 'Matara Central Depot',
        departureTime: '06:30 AM',
        arrivalTime: '10:45 AM',
        distance: '160 km',
        fareMultiplier: 'Highway Category'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRouteDetails();
  }, []);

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
        <Text style={styles.headerTitle}>Assigned Route Schedule</Text>
        <TouchableOpacity onPress={fetchRouteDetails} style={styles.refreshBtn}>
          <Ionicons name="refresh" size={22} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* 🚌 BUS TELEMETRY TOP CARD */}
        <View style={styles.busCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.busLabel}>Active Vehicle</Text>
              <Text style={styles.busNumber}>{routeData?.busNumber}</Text>
            </View>
            <View style={[styles.statusBadge, routeData?.busStatus === 'In Transit' ? styles.badgeActive : styles.badgeIdle]}>
              <Text style={styles.badgeText}>{routeData?.busStatus}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <Text style={styles.routeNameText}>{routeData?.routeName}</Text>
        </View>

        {/* 📅 TIMETABLE & JOURNEY TIMELINE */}
        <Text style={styles.sectionTitle}>Journey Waypoints</Text>

        <View style={styles.timelineCard}>
          {/* Start Point */}
          <View style={styles.timelineRow}>
            <View style={styles.leftLineColumn}>
              <View style={styles.circleActive} />
              <View style={styles.verticalLine} />
            </View>
            <View style={styles.rightContentColumn}>
              <Text style={styles.stationName}>{routeData?.origin}</Text>
              <Text style={styles.stationTime}>Departure: {routeData?.departureTime}</Text>
            </View>
          </View>

          {/* Mid Point Simulation */}
          <View style={styles.timelineRow}>
            <View style={styles.leftLineColumn}>
              <View style={[styles.circleActive, {backgroundColor: '#002072'}]} />
              <View style={styles.verticalLine} />
            </View>
            <View style={styles.rightContentColumn}>
              <Text style={styles.stationName}>Galle Interchange Node</Text>
              <Text style={styles.stationTime}>Passing Checkpoint</Text>
            </View>
          </View>

          {/* End Point */}
          <View style={[styles.timelineRow, {minHeight: 50}]}>
            <View style={styles.leftLineColumn}>
              <View style={[styles.circleActive, {backgroundColor: '#2EB700'}]} />
            </View>
            <View style={styles.rightContentColumn}>
              <Text style={styles.stationName}>{routeData?.destination}</Text>
              <Text style={styles.stationTime}>Estimated Arrival: {routeData?.arrivalTime}</Text>
            </View>
          </View>
        </View>

        {/* 📊 ADDITIONAL STATS CARD */}
        <View style={styles.statsCard}>
          <View style={styles.statBox}>
            <Ionicons name="analytics" size={22} color="#80000D" />
            <Text style={styles.statVal}>{routeData?.distance}</Text>
            <Text style={styles.statLabel}>Total Distance</Text>
          </View>
          <View style={styles.vDivider} />
          <View style={styles.statBox}>
            <FontAwesome5 name="road" size={18} color="#002072" />
            <Text style={styles.statVal}>{routeData?.fareMultiplier}</Text>
            <Text style={styles.statLabel}>Route Type</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAF9F6' },
  header: { backgroundColor: '#80000D', height: 90, flexDirection: 'row', alignItems: 'center', paddingTop: Platform.OS === 'android' ? 25 : 40, paddingHorizontal: 20, justifyContent: 'space-between' },
  headerTitle: { fontSize: 19, fontWeight: 'bold', color: 'white' },
  refreshBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-end' },
  container: { flex: 1, padding: 16 },
  busCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#E5E7EB', elevation: 2 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  busLabel: { fontSize: 12, color: '#6B7280' },
  busNumber: { fontSize: 20, fontWeight: 'bold', color: '#80000D', marginTop: 2 },
  statusBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12 },
  badgeActive: { backgroundColor: '#EEF2FF' },
  badgeIdle: { backgroundColor: '#F3F4F6' },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#002072' },
  divider: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 14 },
  routeNameText: { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#374151', marginBottom: 14 },
  timelineCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 20 },
  timelineRow: { flexDirection: 'row', minHeight: 80 },
  leftLineColumn: { alignItems: 'center', width: 30 },
  circleActive: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#80000D', marginTop: 4 },
  verticalLine: { width: 2, backgroundColor: '#E5E7EB', position: 'absolute', top: 18, bottom: -10 },
  rightContentColumn: { flex: 1, marginLeft: 14 },
  stationName: { fontSize: 15, fontWeight: '700', color: '#111827' },
  stationTime: { fontSize: 13, color: '#6B7280', marginTop: 3 },
  statsCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, flexDirection: 'row', borderWidth: 1, borderColor: '#E5E7EB', elevation: 1, marginBottom: 30 }, // 🎯 FIXED FOR HIRUNI: borderWith එක borderWidth ලෙස වෙනස් කරන ලදී!
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 15, fontWeight: 'bold', color: '#111827', marginTop: 6 },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  vDivider: { width: 1, height: 40, backgroundColor: '#E5E7EB', alignSelf: 'center' }
});