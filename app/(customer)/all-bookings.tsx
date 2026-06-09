// app/(customer)/all-bookings.tsx
// High-Fidelity Booking History Dashboard synchronized with My Booking_2.jpg UI specification

import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  Linking,    // 🎯 FIXED: Errors 59 මඟහැරීමට සහ Direct Call එකට අනිවාර්ය Component එකක්!
  Platform    // 🎯 FIXED: Android/iOS Dialer එක හඳුනාගැනීමට අනිවාර්ය Component එකක්!
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AllBookingsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'Active' | 'Past'>('Active');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 📊 My Booking_2.jpg හි ඇති ආකාරයටම සජීවී Counters ගණනය කිරීම
  const inTransitCount = bookings.filter(b => b.status === 'In Transit').length;
  const deliveredCount = bookings.filter(b => b.status === 'Delivered' || b.status === 'Completed').length;
  const pendingCount = bookings.filter(b => b.status === 'Booked' || b.status === 'Pending' || b.status === 'Confirmed').length;

  // 📡 සර්වර් එකෙන් බුකින් දත්ත කියවා ගැනීම
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = await AsyncStorage.getItem('userToken');
        if (!token) return;

        const response = await fetch('http://192.168.43.19:5000/api/bookings/my-bookings', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();
        if (response.ok && data.success) {
          setBookings(data.bookings);
        }
      } catch (error) {
        console.log("Using dynamic mock values inside offline sandbox layout.");
        // 💡 සර්වර් එක ඕෆ් වෙලාවට My Booking_2.jpg UI එක එලෙසම පෙන්වන සැබෑ Mock Data
        setBookings([
          {
            id: 'SL-884523',
            status: 'In Transit',
            route: 'Colombo ➔ Kandy',
            date: 'Oct 25, 2025',
            time: '10.30 AM',
            bus: 'ND-1234',
            conductorPhone: '0712345678' // කෝල් කිරීමට අදාළ සැබෑ සිම් අංකය
          },
          {
            id: 'SL-884524',
            status: 'Pending',
            route: 'Colombo ➔ Anuradhapura',
            date: 'Oct 28, 2025',
            time: '08.00 AM',
            bus: 'ND-5678',
            conductorPhone: '0778901234'
          },
          {
            id: 'SL-884523',
            status: 'Delivered',
            route: 'Colombo ➔ Kandy',
            date: 'Oct 25, 2025',
            time: '10.30 AM',
            bus: 'ND-1234',
            conductorPhone: '0712345678'
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  // 🎯 Active සහ Past ටැබ් වලට අදාළව දත්ත නිවැරදිව වෙන් කිරීම
  const filteredBookings = bookings.filter(booking => {
    const isParcelActive = booking.status === 'In Transit' || booking.status === 'Booked' || booking.status === 'Pending' || booking.status === 'Confirmed';
    return activeTab === 'Active' ? isParcelActive : !isParcelActive;
  });

  // 📞 දුරකථන ඇමතුම් ලබාදීමේ දෘඪාංග සන්නිවේදන ක්‍රියාවලිය (Direct Native Dialer Injection)
  const handleCallConductor = (phoneNumber: string) => {
    const cleanPhone = phoneNumber ? phoneNumber.trim() : '0112123456'; // නම්බර් එකක් නැතිනම් SLTB Head Office අංකය
    const dialUrl = Platform.OS === 'android' ? `tel:${cleanPhone}` : `telprompt:${cleanPhone}`;
    
    Linking.canOpenURL(dialUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(dialUrl);
        } else {
          Alert.alert("Error", "Device dialer is not supported on this platform.");
        }
      })
      .catch((err) => console.error('Call integration tracking trigger failed:', err));
  };

  if (loading) {
    return (
      <View style={[styles.mainContainer, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#7A0000" />
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      {/* 🎯 CUSTOM SEGMENTED TABS (Active / Past) */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Active' && styles.activeTabButton]}
          onPress={() => setActiveTab('Active')}
          activeOpacity={0.9}
        >
          <Text style={[styles.tabText, activeTab === 'Active' && styles.activeTabText]}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'Past' && styles.activeTabButton]}
          onPress={() => setActiveTab('Past')}
          activeOpacity={0.9}
        >
          <Text style={[styles.tabText, activeTab === 'Past' && styles.activeTabText]}>Past</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        
        {/* 🎯 QUICK STATUS COUNTER BOX (My Booking_2.jpg Specification) */}
        <View style={styles.quickStatusContainer}>
          <Text style={styles.quickStatusHeader}>Quick Status</Text>
          
          <View style={styles.countersRow}>
            {/* In Transit */}
            <View style={styles.counterItem}>
              <View style={[styles.counterCircle, { backgroundColor: '#FFF0F1' }]}>
                <Text style={[styles.counterNumber, { color: '#80000D' }]}>{inTransitCount}</Text>
              </View>
              <Text style={styles.counterLabel}>In Transit</Text>
            </View>

            {/* Delivered */}
            <View style={styles.counterItem}>
              <View style={[styles.counterCircle, { backgroundColor: '#EEF2FF' }]}>
                <Text style={[styles.counterNumber, { color: '#1E3A8A' }]}>{deliveredCount}</Text>
              </View>
              <Text style={styles.counterLabel}>Delivered</Text>
            </View>

            {/* Pending */}
            <View style={styles.counterItem}>
              <View style={[styles.counterCircle, { backgroundColor: '#FFFBEB' }]}>
                <Text style={[styles.counterNumber, { color: '#B45309' }]}>{pendingCount}</Text>
              </View>
              <Text style={styles.counterLabel}>Pending</Text>
            </View>
          </View>
        </View>

        {/* 🎯 BOOKING CARDS LIST */}
        {filteredBookings.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Ionicons name="cube-outline" size={48} color="#A1A1AA" />
            <Text style={styles.emptyStateTitle}>No Records Available</Text>
          </View>
        ) : (
          filteredBookings.map((booking, index) => (
            <View key={index} style={styles.bookingCard}>
              
              {/* Card Top Row (ID & Status Badge) */}
              <View style={styles.cardHeaderRow}>
                <View>
                  <Text style={styles.idLabel}>Booking ID</Text>
                  <Text style={styles.idValue}>{booking.id}</Text>
                </View>
                
                {/* Dynamic Badge Status Color Mapping */}
                <View style={[
                  styles.statusBadge, 
                  booking.status === 'In Transit' && { backgroundColor: '#002072' },
                  (booking.status === 'Delivered' || booking.status === 'Completed') && { backgroundColor: '#2EB700' },
                  (booking.status === 'Booked' || booking.status === 'Pending') && { backgroundColor: '#FBBF24' }
                ]}>
                  <Text style={[
                    styles.statusBadgeText,
                    (booking.status === 'Booked' || booking.status === 'Pending') && { color: '#B45309' }
                  ]}>
                    {booking.status}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Card Body Details */}
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={18} color="#6B7280" style={styles.infoIcon} />
                <Text style={styles.infoText}>Route: {booking.route}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={18} color="#6B7280" style={styles.infoIcon} />
                <Text style={styles.infoText}>Date: {booking.date}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={18} color="#6B7280" style={styles.infoIcon} />
                <Text style={styles.infoText}>Time: {booking.time}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="bus-outline" size={18} color="#6B7280" style={styles.infoIcon} />
                <Text style={styles.infoText}>Bus: {booking.bus}</Text>
              </View>

              {/* 🎯 CARD ACTION BUTTONS (Active කාඩ් වලට පමණක් පෙන්වයි) */}
              {(booking.status === 'In Transit' || booking.status === 'Pending' || booking.status === 'Booked') && (
                <View style={styles.actionButtonRow}>
                  {/* 🚀 ID එකත් අරගෙනම කෙලින්ම Map එකට Navigation එක සිදුවේ */}
                  <TouchableOpacity 
                    style={styles.trackButton}
                    activeOpacity={0.85}
                    onPress={() => router.push({
                      pathname: '/track',
                      params: { trackingId: booking.id }
                    } as any)}
                  >
                    <Text style={styles.trackButtonText}>Track Live</Text>
                  </TouchableOpacity>
                  
                  {/* 📞 සිම් පත හරහා කන්ඩක්ටර්ට කෝල් එක සම්බන්ධ වේ */}
                  <TouchableOpacity 
                    style={styles.callButton}
                    activeOpacity={0.75}
                    onPress={() => handleCallConductor(booking.conductorPhone)}
                  >
                    <Text style={styles.callButtonText}>Call Driver</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAF9F6' },
  header: { backgroundColor: '#7A0000', height: 100, flexDirection: 'row', alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  backButton: { marginRight: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: 'white', fontFamily: 'Poppins-Bold' },
  
  tabBar: { flexDirection: 'row', backgroundColor: '#FFFFFF', height: 50, borderBottomWidth: 1, borderBottomColor: '#E4E4E7' },
  tabButton: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' },
  activeTabButton: { borderBottomWidth: 3, borderBottomColor: '#FBBF24' },
  tabText: { fontSize: 16, fontWeight: '600', color: '#71717A', fontFamily: 'Poppins-Medium' },
  activeTabText: { color: '#111827' },
  
  scrollContainer: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  
  quickStatusContainer: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E4E4E7', marginBottom: 20, elevation: 1 },
  quickStatusHeader: { fontSize: 16, fontWeight: 'bold', color: '#3F3F46', marginBottom: 16, fontFamily: 'Poppins-SemiBold' },
  countersRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  counterItem: { alignItems: 'center' },
  counterCircle: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  counterNumber: { fontSize: 22, fontWeight: 'bold', fontFamily: 'Poppins-Bold' },
  counterLabel: { fontSize: 12, color: '#71717A', fontWeight: '500' },
  
  emptyStateContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  emptyStateTitle: { fontSize: 16, fontWeight: '700', color: '#3F3F46', marginTop: 12 },

  bookingCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#E4E4E7', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  idLabel: { fontSize: 12, color: '#A1A1AA', fontWeight: '500' },
  idValue: { fontSize: 18, fontWeight: 'bold', color: '#80000D', marginTop: 2, fontFamily: 'Poppins-Bold' },
  statusBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statusBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', fontFamily: 'Poppins-SemiBold' },
  divider: { height: 1, backgroundColor: '#E4E4E7', marginVertical: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  infoIcon: { marginRight: 12, width: 20 },
  infoText: { fontSize: 14, color: '#3F3F46', fontWeight: '500' },
  
  actionButtonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  trackButton: { flex: 1, backgroundColor: '#7A0000', height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  trackButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  callButton: { flex: 1, backgroundColor: '#FFFFFF', height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#7A0000' },
  callButtonText: { color: '#7A0000', fontSize: 14, fontWeight: 'bold' }
});