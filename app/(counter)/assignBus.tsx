// app/(counter)/assignBus.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface BusData {
  _id: string;
  busNumber: string;
  departureTime: string;
}

export default function AssignReturnBusScreen() {
  const router = useRouter();
  const { parcelIds, routeName } = useLocalSearchParams();
  const parsedIds = JSON.parse(parcelIds as string || '[]');

  const [buses, setBuses] = useState<BusData[]>([]);
  const [selectedBusId, setSelectedBusId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 🎯 FIXED FOR HIRUNI: REVERSING THE DEPOTS FOR RETURN FLOW
  // උදා: routeName එක "Matara ➔ Colombo" නම්, පාර්සලය ආපු පාර ඒකයි.
  const routeParts = (routeName as string || "Matara ➔ Colombo").split(' ➔ ');
  const originalOrigin = routeParts[0]?.trim() || "Matara Depot";
  const originalDestination = routeParts[1]?.trim() || "Colombo Depot";

  // 🔄 රිටර්න් එක සිද්ද වෙන්නේ ආපු පාරේ අනිත් පැත්තට නිසා ඩිපෝ මාරු කරමු:
  // Colombo ඉඳන් Matara ට යන බස් ටික තමයි දැන් අපිට ඕනේ!
  const returnOrigin = originalDestination; // Colombo Depot
  const returnDestination = originalOrigin; // Matara Depot

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem('userToken');
        
        // 🎯 FIXED: API එකට පාස් කරන්නේ අනිත් පැත්තට හැරුණු ඩිපෝ දෙක (returnOrigin සහ returnDestination)
        const response = await fetch(
          `http://178.128.20.115:8081/api/parcels/return-buses?origin=${encodeURIComponent(returnOrigin)}&destination=${encodeURIComponent(returnDestination)}`,
          {
            headers: { 'Authorization': `Bearer ${token}` }
          }
        );
        const data = await response.json();
        if (data.success) {
          setBuses(data.buses || []);
        }
      } catch (err) {
        console.log("Error loading buses", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBuses();
  }, []);

  const handleConfirmReturn = async () => {
    if (!selectedBusId) {
      Alert.alert("Selection Required", "Please select a return bus to proceed.");
      return;
    }

    try {
      setSubmitting(true);
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch('http://178.128.20.115:8081/api/parcels/bulk-return', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          parcelIds: parsedIds,
          busId: selectedBusId,
          targetDepot: returnOrigin // දැනට පාර්සලය තියෙන, රිටර්න් එක පටන් ගන්නා ඩිපෝව
        })
      });

      const data = await response.json();
      if (data.success) {
        Alert.alert("Success", "Return protocol fully initiated. Emails dispatched to Conductor and Senders!", [
          { text: "OK", onPress: () => router.push('/(counter)/unclaimed') }
        ]);
      }
    } catch (err) {
      Alert.alert("Error", "Failed to initiate batch return.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#80000D" barStyle="light-content" translucent={true} />
      
      {/* Header matching image_b3c300.png */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Return to Sender</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Route Details Box */}
        <View style={styles.metaSection}>
          <Text style={styles.metaLabel}>Original Route Bounds</Text>
          <View style={styles.routeRow}>
            <Ionicons name="location-sharp" size={16} color="#80000D" style={{ marginRight: 6 }} />
            <Text style={styles.routeText}>{routeName}</Text>
          </View>
          
          <View style={styles.divider} />
          
          {/* 🎯 UX Visualizer: කවුන්ටරේ කෙනාට පැහැදිලි වෙන්න රිටර්න් වෙන පාර වෙනමම පෙන්වමු */}
          <Text style={styles.metaLabel}>Outbound Return Path</Text>
          <View style={styles.routeRow}>
            <Ionicons name="swap-horizontal" size={16} color="#2E7D32" style={{ marginRight: 6 }} />
            <Text style={[styles.routeText, { color: '#2E7D32' }]}>{returnOrigin} ➔ {returnDestination}</Text>
          </View>
          
          <View style={styles.divider} />
          
          <Text style={styles.metaLabel}>All Parcels</Text>
          <View style={styles.parcelCountRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="cube" size={18} color="#FFFFFF" />
            </View>
            <Text style={styles.countText}>{parsedIds.length}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Assign Return Bus</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#80000D" style={{ marginTop: 20 }} />
        ) : buses.length === 0 ? (
          <Text style={styles.emptyText}>No available active return buses mapped for {returnOrigin} ➔ {returnDestination} current timeline.</Text>
        ) : (
          buses.map((bus) => {
            const isSelected = selectedBusId === bus._id;
            return (
              <TouchableOpacity
                key={bus._id}
                activeOpacity={0.8}
                style={[styles.busCard, isSelected && styles.busCardSelected]}
                onPress={() => setSelectedBusId(bus._id)}
              >
                <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                  {isSelected && <View style={styles.radioInner} />}
                </View>
                <View style={styles.busInfo}>
                  <Text style={[styles.busNumberText, isSelected && styles.busNumberTextSelected]}>Bus {bus.busNumber}</Text>
                  <View style={styles.busMetaRow}>
                    <Ionicons name="git-commit-outline" size={12} color="#6B7280" style={{ marginRight: 4 }} />
                    <Text style={styles.busSubText}>{returnOrigin} ➔ {returnDestination}</Text>
                    <Ionicons name="time-outline" size={12} color="#6B7280" style={{ marginLeft: 12, marginRight: 4 }} />
                    <Text style={styles.busSubText}>{bus.departureTime || 'Next Scheduled'}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Action Buttons Frame matching image_b3c300.png layout */}
      <View style={styles.bottomActionDock}>
        <TouchableOpacity 
          style={styles.confirmButton} 
          onPress={handleConfirmReturn}
          disabled={submitting}
        >
          {submitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.confirmButtonText}>Confirm Return</Text>}
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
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
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingLeft: 12,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 32 
  },
  backButton: { padding: 8 },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginLeft: 8 },
  scrollContainer: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  metaSection: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 20 },
  metaLabel: { fontSize: 11, color: '#9CA3AF', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  routeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 12 },
  routeText: { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 12 },
  parcelCountRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  iconContainer: { backgroundColor: '#80000D', padding: 6, borderRadius: 8, marginRight: 10 },
  countText: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#4B5563', marginBottom: 12 },
  busCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 10, elevation: 1 },
  busCardSelected: { borderColor: '#80000D', backgroundColor: '#FFF5F5' },
  radioOuter: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: '#9CA3AF', marginRight: 14, justifyContent: 'center', alignItems: 'center' },
  radioOuterSelected: { borderColor: '#80000D' },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#80000D' },
  busInfo: { flex: 1 },
  busNumberText: { fontSize: 14, fontWeight: '700', color: '#374151' },
  busNumberTextSelected: { color: '#80000D' },
  busMetaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  busSubText: { fontSize: 11, color: '#6B7280', fontWeight: '500' },
  emptyText: { textAlign: 'center', color: '#6B7280', fontSize: 13, marginTop: 20 },
  bottomActionDock: { padding: 20, backgroundColor: '#FAFAFA' },
  confirmButton: { backgroundColor: '#80000D', height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  confirmButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  cancelButton: { backgroundColor: '#E5E7EB', height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  cancelButtonText: { color: '#4B5563', fontSize: 14, fontWeight: 'bold' }
});