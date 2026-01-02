// Custom Drawer Content with Dewana Branding
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
} from 'react-native';
import {
    DrawerContentScrollView,
    DrawerItemList,
    DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';
// LinearGradient from expo-linear-gradient
import { LinearGradient } from 'expo-linear-gradient';

export function CustomDrawerContent(props: DrawerContentComponentProps) {
    const { user, signOut } = useAuth();
    const { theme, isDark } = useTheme();

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error('Sign out error:', error);
        }
    };

    const getInitials = (name?: string | null) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const userName = user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
    const userEmail = user?.email || '';

    return (
        <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
            {/* Header with Branding */}
            <View style={styles.header}>
                {/* Gradient Accent Line */}
                <LinearGradient
                    colors={[colors.brandOrange, colors.brandMagenta]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientLine}
                />

                {/* Logo and Brand */}
                <View style={styles.brandContainer}>
                    <Text style={styles.brandName}>Dewana</Text>
                    <Text style={[styles.brandTagline, { color: theme.textTertiary }]}>
                        Technology meets Tradition
                    </Text>
                </View>

                {/* User Info */}
                {user && (
                    <View style={styles.userInfo}>
                        <View style={[styles.avatar, { backgroundColor: colors.brandOrange + '20' }]}>
                            {user.user_metadata?.avatar_url ? (
                                <Image
                                    source={{ uri: user.user_metadata.avatar_url }}
                                    style={styles.avatarImage}
                                />
                            ) : (
                                <Text style={[styles.avatarText, { color: colors.brandOrange }]}>
                                    {getInitials(userName)}
                                </Text>
                            )}
                        </View>
                        <View style={styles.userTextContainer}>
                            <Text style={[styles.userName, { color: theme.textPrimary }]} numberOfLines={1}>
                                {userName}
                            </Text>
                            <Text style={[styles.userEmail, { color: theme.textSecondary }]} numberOfLines={1}>
                                {userEmail}
                            </Text>
                        </View>
                    </View>
                )}
            </View>

            {/* Navigation Items */}
            <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollContent}>
                <DrawerItemList {...props} />
            </DrawerContentScrollView>

            {/* Footer with Sign Out */}
            <View style={[styles.footer, { borderTopColor: theme.border }]}>
                <TouchableOpacity
                    style={styles.signOutButton}
                    onPress={handleSignOut}
                    activeOpacity={0.7}
                >
                    <Ionicons name="log-out-outline" size={22} color={colors.error} />
                    <Text style={[styles.signOutText, { color: colors.error }]}>
                        Sign Out
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 50,
        paddingBottom: spacing.lg,
        paddingHorizontal: spacing.lg,
    },
    gradientLine: {
        height: 3,
        width: 60,
        borderRadius: 2,
        marginBottom: spacing.lg,
    },
    brandContainer: {
        marginBottom: spacing.xl,
    },
    brandName: {
        fontSize: 32,
        fontWeight: '700',
        color: colors.brandOrange,
    },
    brandTagline: {
        fontSize: fontSize.sm,
        fontStyle: 'italic',
        marginTop: 2,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    avatarText: {
        fontSize: fontSize.lg,
        fontWeight: '600',
    },
    userTextContainer: {
        marginLeft: spacing.md,
        flex: 1,
    },
    userName: {
        fontSize: fontSize.base,
        fontWeight: '600',
    },
    userEmail: {
        fontSize: fontSize.sm,
        marginTop: 2,
    },
    scrollContent: {
        paddingTop: spacing.sm,
    },
    footer: {
        padding: spacing.lg,
        borderTopWidth: 1,
    },
    signOutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.sm,
        borderRadius: borderRadius.md,
    },
    signOutText: {
        fontSize: fontSize.base,
        fontWeight: '500',
        marginLeft: spacing.md,
    },
});

export default CustomDrawerContent;
