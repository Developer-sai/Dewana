// Drawer Navigator - Unified Navigation
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { colors } from '../lib/theme';

// Screens
import { DashboardScreen } from '../screens/DashboardScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { FAQScreen } from '../screens/FAQScreen';
import { ContactScreen } from '../screens/ContactScreen';
import { TermsScreen } from '../screens/TermsScreen';
import { PrivacyScreen } from '../screens/PrivacyScreen';
import { AboutScreen } from '../screens/AboutScreen';

// Custom Drawer
import { CustomDrawerContent } from '../components/CustomDrawerContent';

import type { RootDrawerParamList } from '../types';

const Drawer = createDrawerNavigator<RootDrawerParamList>();

export function DrawerNavigator() {
    const { theme } = useTheme();

    return (
        <Drawer.Navigator
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
                headerShown: false,
                drawerStyle: {
                    backgroundColor: theme.bgPrimary,
                    width: 280,
                },
                drawerActiveBackgroundColor: colors.brandOrange + '15',
                drawerActiveTintColor: colors.brandOrange,
                drawerInactiveTintColor: theme.textSecondary,
                drawerLabelStyle: {
                    fontSize: 15,
                    fontWeight: '500',
                    marginLeft: -8,
                },
                drawerItemStyle: {
                    borderRadius: 12,
                    paddingVertical: 2,
                    marginHorizontal: 8,
                },
            }}
        >
            <Drawer.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    drawerLabel: 'Dashboard',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="grid-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="Notifications"
                component={NotificationsScreen}
                options={{
                    drawerLabel: 'Notifications',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="notifications-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    drawerLabel: 'Profile',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="person-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    drawerLabel: 'Settings',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="settings-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="About"
                component={AboutScreen}
                options={{
                    drawerLabel: 'About',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="information-circle-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="FAQ"
                component={FAQScreen}
                options={{
                    drawerLabel: 'Help & FAQ',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="help-circle-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="Contact"
                component={ContactScreen}
                options={{
                    drawerLabel: 'Contact Us',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="call-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="Terms"
                component={TermsScreen}
                options={{
                    drawerLabel: 'Terms & Conditions',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="document-text-outline" size={size} color={color} />
                    ),
                }}
            />
            <Drawer.Screen
                name="Privacy"
                component={PrivacyScreen}
                options={{
                    drawerLabel: 'Privacy Policy',
                    drawerIcon: ({ color, size }) => (
                        <Ionicons name="shield-checkmark-outline" size={size} color={color} />
                    ),
                }}
            />
        </Drawer.Navigator>
    );
}

export default DrawerNavigator;
