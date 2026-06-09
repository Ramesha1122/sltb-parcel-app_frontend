// app/customer/_layout.tsx
// Premium High-Fidelity Navigation Bar Configuration with Exactly 4 Core Tabs

import { Tabs } from 'expo-router';
import { Home, MapPin, Calendar, User } from 'lucide-react-native';
import { Platform } from 'react-native';

export default function CustomerLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#7A0000',   // Active state: SLTB Premium Dark Crimson Maroon
        tabBarInactiveTintColor: '#A1A1AA', // Inactive state: Cool Neutral Gray
        headerShown: false,
        tabBarLabelStyle: {
          fontFamily: 'Poppins-Medium',     
          fontSize: 11,
          fontWeight: '500',
          marginBottom: Platform.OS === 'ios' ? 0 : 6, 
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',       // Pristine white surface
          borderTopWidth: 1,
          borderTopColor: '#E4E4E7',        // Light gray divider line
          height: Platform.OS === 'ios' ? 88 : 65, 
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 0,
          elevation: 5,                     // Android shadow එක My Booking.jpg එකට ගැලපෙන්න සක්‍රීය කළා
          shadowColor: '#000000',
          shadowOpacity: 0.05,
          shadowRadius: 10,
        }
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Home size={24} color={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="track"
        options={{
          title: 'Track',
          tabBarIcon: ({ color }) => <MapPin size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: 'Book',
          tabBarIcon: ({ color }) => <Calendar size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color }) => <User size={24} color={color} strokeWidth={2} />,
        }}
      />

      {/* ==================== 🎯 HIDDEN ROUTING SCREENS ==================== */}
      {/* Keeps screens functional inside layout but completely erases them from the bottom bar layout rendering */}
      
      {/* 🎯 FIXED: My Bookings පේජ් එක මේ ලේඅවුට් එක ඇතුළේ වැඩ කරන අතර, පල්ලෙහා බාර් එකේ අලුත් බටන් එකක් හැදෙන්නේ නැත */}
      <Tabs.Screen
        name="all-bookings"
        options={{
          href: null, // බාර් එකේ බටන් එකක් හැදෙන්නේ නැහැ, හැබැයි පේජ් එක ඇතුළේදී යට බාර් එක පෙනෙනවා!
        }}
      />
      
      <Tabs.Screen
        name="notifications"
        options={{
          href: null,
        }}
      />
      
      <Tabs.Screen
        name="edit-profile"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="help-support"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}