import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router'; // 🚨 Profile පිටුවට ආපහු යාම සඳහා router import කිරීම

export default function NotificationScreen() {
  const router = useRouter(); // Expo router instance
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // 1. AsyncStorage මගින් ලොග් වී ඇති යූසර්ගේ NIC එක සහ Token එක කියවීම
  useEffect(() => {
    const authHandshake = async () => {
      try {
        // 🎯 ඔයා Login එකේදී AsyncStorage එකට සේව් කරපු Keys ම මෙතනට පාවිච්චි කරන්න (e.g., 'userId', 'token' හෝ 'nic', 'userToken')
        const storedUserId = await AsyncStorage.getItem('userId'); 
        const storedToken = await AsyncStorage.getItem('token');

        if (storedUserId && storedToken) {
          setUserId(storedUserId);
          setToken(storedToken);
          // දත්ත ලැබුණු පසු නොටිෆිකේෂන් Fetch කිරීම ආරම්භ කරයි
          fetchNotifications(storedUserId, storedToken);
        } else {
          setLoading(false);
          Alert.alert("Session Expired", "Please log in again to view notifications.");
          router.replace('/login'); // Session නැත්නම් Login එකට හරවා යැවීම
        }
      } catch (error) {
        console.error("AsyncStorage read error:", error);
        setLoading(false);
      }
    };

    authHandshake();
  }, []);

  // 2. Fetch Notifications with Bearer Token Authorization
  const fetchNotifications = async (currentUid = userId, currentToken = token) => {
    if (!currentUid || !currentToken) return;

    try {
      const response = await fetch(`http://178.128.20.115:8081/api/notifications/user/${currentUid}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}` // 🔒 Token Handshake එක සිදුකිරීම
        }
      });
      
      const data = await response.json();
      if (response.ok) {
        setNotifications(data);
      } else {
        console.log("Backend error:", data.message);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications(userId, token);
  };

  // 3. Mark notification as read (with Token)
  const handleNotificationPress = async (id: string, isRead: boolean) => {
    if (isRead || !token) return;

    try {
      const response = await fetch(`http://178.128.20.115:8081/api/notifications/read/${id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}` // 🔒 Protected Route නිසා මෙතනටත් Token අවශ්‍ය වේ
        }
      });
      if (response.ok) {
        setNotifications(prev =>
          prev.map(ntf => ntf._id === id ? { ...ntf, isRead: true } : ntf)
        );
      }
    } catch (error) {
      console.error("Error updating notification status:", error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'Booked': return { name: 'cube-outline', color: '#002072', bg: '#EBF1FF' };
      case 'Arrived': return { name: 'map-marker-outline', color: '#2EB700', bg: '#E8FFE5' };
      case 'ReadyForPickup': return { name: 'checkbox-marked-circle-outline', color: '#80000D', bg: '#FFEBEF' };
      case 'Unclaimed': return { name: 'clock-outline', color: '#F59E0B', bg: '#FEF3C7' };
      default: return { name: 'bell-outline', color: '#6B7280', bg: '#F3F4F6' };
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const config = getNotificationIcon(item.type);
    const formattedDate = new Date(item.createdAt).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    return (
      <TouchableOpacity
        style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
        onPress={() => handleNotificationPress(item._id, item.isRead)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconBox, { backgroundColor: config.bg }]}>
          <MaterialCommunityIcons name={config.name as any} size={22} color={config.color} />
        </View>

        <View style={styles.textContainer}>
          <View style={styles.cardHeader}>
            <Text style={[styles.titleText, !item.isRead && styles.unreadTitle]}>{item.title}</Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.messageText} numberOfLines={2}>{item.message}</Text>
          <Text style={styles.dateText}>{formattedDate}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* 100% Corrected Header Layout */}
      <View style={styles.header}>
        {/* 🔙 2. Back Button එකක් එකතු කිරීම (පරිශීලකයා හිරවීම වැලැක්වීමට) */}
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Notifications</Text>
        
        <TouchableOpacity onPress={() => fetchNotifications(userId, token)} style={styles.headerButton}>
          <Ionicons name="refresh" size={22} color="white" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#80000D" />
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="notifications-off-outline" size={80} color="#9CA3AF" />
          <Text style={styles.emptyText}>No notifications yet</Text>
          <Text style={styles.emptySubText}>We'll notify you when something updates regarding your parcels.</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#80000D']} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#80000D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 14,
    backgroundColor: '#80000D',
  },
  headerTitle: { color: 'white', fontSize: 19, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  headerButton: { width: 40, alignItems: 'center', justifyContent: 'center' },

  centerContainer: { flex: 1, backgroundColor: '#F4F5F7', justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#374151', marginTop: 16 },
  emptySubText: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 6, paddingHorizontal: 20 },

  listContainer: { padding: 16, backgroundColor: '#F4F5F7', minHeight: '100%' },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  unreadCard: {
    backgroundColor: '#F8FAFC',
    borderLeftWidth: 4,
    borderLeftColor: '#80000D',
  },
  iconBox: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  textContainer: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titleText: { fontSize: 15, fontWeight: '600', color: '#4B5563' },
  unreadTitle: { color: '#111827', fontWeight: '700' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#80000D' },
  messageText: { fontSize: 13, color: '#6B7280', marginTop: 3, lineHeight: 18 },
  dateText: { fontSize: 11, color: '#9CA3AF', marginTop: 6 },
});