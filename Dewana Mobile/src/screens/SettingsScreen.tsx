// Settings Screen
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

export function SettingsScreen() {
    const navigation = useNavigation();
    const { theme, isDark, toggleTheme } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.bgPrimary }]}>
                <TouchableOpacity
                    onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                    style={styles.menuButton}
                >
                    <Ionicons name="menu" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Settings</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Account Section */}
                <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Account</Text>

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => (navigation as any).navigate('Profile')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconContainer, { backgroundColor: colors.brandOrange + '15' }]}>
                                <Ionicons name="person-outline" size={18} color={colors.brandOrange} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Profile Details</Text>
                                <Text style={[styles.settingDescription, { color: theme.textTertiary }]}>
                                    Manage your name and email
                                </Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
                    </TouchableOpacity>
                </View>

                {/* Preferences Section */}
                <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Preferences</Text>

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={toggleTheme}
                        activeOpacity={0.7}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconContainer, { backgroundColor: colors.brandMagenta + '15' }]}>
                                <Ionicons name="moon-outline" size={18} color={colors.brandMagenta} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Dark Mode</Text>
                                <Text style={[styles.settingDescription, { color: theme.textTertiary }]}>
                                    Adjust appearance
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={isDark}
                            onValueChange={toggleTheme}
                            trackColor={{ false: theme.border, true: colors.brandOrange + '40' }}
                            thumbColor={isDark ? colors.brandOrange : '#f4f3f4'}
                            ios_backgroundColor={theme.border}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => (navigation as any).navigate('Profile')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconContainer, { backgroundColor: colors.brandGold + '15' }]}>
                                <Ionicons name="notifications-outline" size={18} color={colors.brandGold} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Notifications</Text>
                                <Text style={[styles.settingDescription, { color: theme.textTertiary }]}>
                                    Manage push alerts
                                </Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
                    </TouchableOpacity>
                </View>

                {/* Support & Legal Section */}
                <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Support & Legal</Text>

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => (navigation as any).navigate('FAQ')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconContainer, { backgroundColor: theme.bgTertiary }]}>
                                <Ionicons name="help-circle-outline" size={18} color={theme.textSecondary} />
                            </View>
                            <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Help & FAQ</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => (navigation as any).navigate('Contact')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconContainer, { backgroundColor: theme.bgTertiary }]}>
                                <Ionicons name="call-outline" size={18} color={theme.textSecondary} />
                            </View>
                            <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Contact Us</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => (navigation as any).navigate('Terms')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconContainer, { backgroundColor: theme.bgTertiary }]}>
                                <Ionicons name="document-text-outline" size={18} color={theme.textSecondary} />
                            </View>
                            <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>Terms of Service</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
                    </TouchableOpacity>
                </View>

                {/* App Info */}
                <View style={styles.appInfo}>
                    <Text style={[styles.appVersion, { color: theme.textTertiary }]}>
                        Dewana Mobile v1.0.0
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg,
    },
    menuButton: {
        padding: spacing.sm,
        marginRight: spacing.md,
    },
    headerTitle: {
        fontSize: fontSize['2xl'],
        fontWeight: '700',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing['4xl'],
    },
    section: {
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        marginBottom: spacing.lg,
        borderWidth: 1,
    },
    sectionTitle: {
        fontSize: fontSize.lg,
        fontWeight: '600',
        marginBottom: spacing.md,
        paddingHorizontal: spacing.sm,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.sm,
        borderRadius: borderRadius.md,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    settingTextContainer: {
        flex: 1,
    },
    settingLabel: {
        fontSize: fontSize.base,
        fontWeight: '500',
    },
    settingDescription: {
        fontSize: fontSize.xs,
        marginTop: 2,
    },
    appInfo: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
    },
    appVersion: {
        fontSize: fontSize.sm,
    },
});

export default SettingsScreen;
