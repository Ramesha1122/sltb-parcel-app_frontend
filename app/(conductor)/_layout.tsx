// app/(conductor)/_layout.tsx
// Connects all operational pages and hidden sub-stacks to the Layout Matrix correctly

import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';

export default function ConductorLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#7A0000',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          paddingTop: 10,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false,
      }}
    >
      {/* 🏠 1. Home Dashboard පිටුව */}
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* 📦 2. All Parcels පිටුව (🎯 FIXED FOR HIRUNI: Account එකට කලින් පෙනෙන විදිහට ස්ථානගත කළා) */}
      <Tabs.Screen
        name="all-parcels"
        options={{
          title: 'Parcels',
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="boxes" size={20} color={color} />
          ),
        }}
      />

      {/* 👤 3. Account/Profile පිටුව (🎯 FIXED FOR HIRUNI: Parcels වලට පසුව පෙනෙන විදිහට ස්ථානගත කළා) */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* 🚨 4. LOAD PARCELS (HIDDEN STACK SCREEN) */}
      <Tabs.Screen
        name="load" 
        options={{
          href: null, 
          tabBarStyle: { display: 'none' }, 
        }}
      />

      {/* 🤝 5. DELIVERY SCAN (HIDDEN STACK SCREEN) */}
      <Tabs.Screen
        name="delivery-scan" 
        options={{
          href: null, 
          tabBarStyle: { display: 'none' }, 
        }}
      />

      {/* 🔍 6. QR Scanner පිටුව */}
      <Tabs.Screen
        name="scanner"
        options={{
          title: 'Scan',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons name={focused ? "qrcode-scan" : "barcode-scan"} size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}