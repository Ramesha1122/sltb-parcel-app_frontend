// app/(conductor)/_layout.tsx
// Connects all operational pages and hidden sub-stacks to the Layout Matrix correctly

import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';

// 🎯 FIXED FOR HIRUNI: ටැබ්ස් වල පිළිවෙළ මාරු වීම වැළැක්වීමට මුලින්ම ප්‍රධාන පිටුව නිශ්චය කිරීම
export const unstable_settings = {
  initialRouteName: 'dashboard',
};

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

      {/* 📦 2. All Parcels පිටුව */}
      <Tabs.Screen
        name="all-parcels"
        options={{
          title: 'Parcels',
          tabBarIcon: ({ color }) => (
            <FontAwesome5 name="boxes" size={20} color={color} />
          ),
        }}
      />

      {/* 🗺️ 3. Assigned Routes පිටුව (🎯 FIXED: දැන් හංගලා තිබුණු Routes පිටුව හරියටම මැදින් මතු කළා!) */}
      <Tabs.Screen
        name="routes"
        options={{
          title: 'Routes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "map" : "map-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* 👤 4. Account/Profile පිටුව */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={24} color={color} />
          ),
        }}
      />

      {/* =============================================================================
          🛑 HIDDEN REGISTERED MATRIX STACKS (යට Nav Bar එකේ බොත්තම් නොපෙනෙන පිටු)
          🎯 FIXED: මෙම පිටු හංගා තිබුණද, ඇප් එක ඇතුළෙන් Push/Redirect කරද්දී ක්‍රෑෂ් නොවේ!
          ============================================================================= */}

      {/* 🚨 A. LOAD PARCELS (Hidden Stack) */}
      <Tabs.Screen
        name="load" 
        options={{
          href: null, 
          tabBarStyle: { display: 'none' }, 
        }}
      />

      {/* 🤝 B. DELIVERY SCAN (Hidden Stack) */}
      <Tabs.Screen
        name="delivery-scan" 
        options={{
          href: null, 
          tabBarStyle: { display: 'none' }, 
        }}
      />

      {/* 🔍 C. QR Scanner පිටුව (Hidden Stack - 🎯 FIXED: දැන් ක්‍රෑෂ් නොවී ඩෑෂ්බෝඩ් එකෙන් ඕපන් වේ!) */}
      <Tabs.Screen
        name="scanner"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}