// app/(counter)/_layout.tsx
// Core Navigation Layout Configuring Bottom Tabs for the Counter Workspace

import { Tabs } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';

export default function CounterLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#80000D',
        tabBarInactiveTintColor: '#666666',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#EBEBEB',
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      {/* 🏠 HOME TAB */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          ),
        }}
      />

      {/* 📦 ALL PARCELS REGISTRY TAB */}
      <Tabs.Screen
        name="parcels"
        options={{
          title: 'Parcels',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons name={focused ? 'dolly' : 'dolly'} size={22} color={color} />
          ),
        }}
      />

      {/* 🔄 RETURN FREIGHT MANAGEMENT TAB */}
      <Tabs.Screen
        name="return"
        options={{
          title: 'Returns',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons name={focused ? 'keyboard-return' : 'keyboard-return'} size={22} color={color} />
          ),
        }}
      />

      {/* 👤 ADMINISTRATIVE PROFILE TAB */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color} />
          ),
        }}
      />

      {/* 🛠️ HIDES INTENDED WORKSPACE SCREENS FROM BOTTOM NAV */}
      <Tabs.Screen name="deliver" options={{ href: null }} />
      <Tabs.Screen name="intake" options={{ href: null }} />
    </Tabs>
  );
}