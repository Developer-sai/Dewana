// Notifications Screen
import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

interface NotificationItem {
    id: string;
    title: string;
    message: string;
    type: 'event_invite' | 'rsvp_alert' | 'reminder' | 'system' | 'event_update';
    created_at: string;
    read: boolean;
    event_id?: string;
}

// Format time ago
const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
};

export function NotificationsScreen() {
    const navigation = useNavigation();
    const { user } = useAuth();
    const { theme } = useTheme();

    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotifications = useCallback(async () => {
        if (!user) return;

        try {
            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (!error && data) {
                setNotifications(data as NotificationItem[]);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useEffect(() => {
        fetchNotifications();

        // Real-time subscription
        if (user) {
            const channel = supabase
                .channel('notifications-channel')
                .on(
                    'postgres_changes',
                    {
                        event: 'INSERT',
                        schema: 'public',
                        table: 'notifications',
                        filter: `user_id=eq.${user.id}`,
                    },
                    (payload) => {
                        const newNotification = payload.new as NotificationItem;
                        setNotifications(prev => [newNotification, ...prev]);
                    }
                )
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        }
    }, [user, fetchNotifications]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchNotifications();
    }, [fetchNotifications]);

    const markAllRead = async () => {
        if (!user) return;

        // Optimistic update
        setNotifications(current => current.map(n => ({ ...n, read: true })));

        await supabase
            .from('notifications')
            .update({ read: true })
            .eq('user_id', user.id)
            .eq('read', false);
    };

    const markSingleRead = async (id: string) => {
        // Optimistic update
        setNotifications(current =>
            current.map(n => (n.id === id ? { ...n, read: true } : n))
        );

        await supabase
            .from('notifications')
            .update({ read: true })
            .eq('id', id);
    };

    const clearAllNotifications = async () => {
        if (!user) return;

        Alert.alert(
            'Clear All Notifications',
            'Are you sure you want to delete all notifications?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        setNotifications([]);
                        await supabase
                            .from('notifications')
                            .delete()
                            .eq('user_id', user.id);
                    },
                },
            ]
        );
    };

    const getIcon = (type: string): string => {
        switch (type) {
            case 'rsvp_alert':
                return 'happy-outline';
            case 'event_invite':
                return 'calendar-outline';
            case 'reminder':
                return 'alarm-outline';
            case 'event_update':
                return 'refresh-outline';
            default:
                return 'information-circle-outline';
        }
    };

    const getIconColor = (type: string): string => {
        switch (type) {
            case 'rsvp_alert':
                return colors.brandMagenta;
            case 'event_invite':
                return colors.brandOrange;
            case 'reminder':
                return colors.brandGold;
            case 'event_update':
                return colors.brandBlue;
            default:
                return colors.brandEmerald;
        }
    };

    const hasUnread = notifications.some(n => !n.read);

    if (loading) {
        return <LoadingSpinner fullScreen message="Loading notifications..." />;
    }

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
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Notifications</Text>

                {/* Actions */}
                <View style={styles.headerActions}>
                    {hasUnread && (
                        <TouchableOpacity onPress={markAllRead} style={styles.headerAction}>
                            <Ionicons name="checkmark-done-outline" size={22} color={colors.brandOrange} />
                        </TouchableOpacity>
                    )}
                    {notifications.length > 0 && (
                        <TouchableOpacity onPress={clearAllNotifications} style={styles.headerAction}>
                            <Ionicons name="trash-outline" size={22} color={colors.error} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.brandOrange}
                    />
                }
            >
                {notifications.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={[styles.emptyIcon, { backgroundColor: theme.bgSecondary }]}>
                            <Ionicons name="notifications-off-outline" size={48} color={theme.textTertiary} />
                        </View>
                        <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                            No notifications yet
                        </Text>
                        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                            You'll receive notifications about your events, RSVPs, and updates here.
                        </Text>
                    </View>
                ) : (
                    notifications.map((notification) => {
                        const iconColor = getIconColor(notification.type);
                        return (
                            <TouchableOpacity
                                key={notification.id}
                                style={[
                                    styles.notificationCard,
                                    { backgroundColor: theme.card, borderColor: theme.cardBorder },
                                    !notification.read && { borderLeftColor: colors.brandOrange, borderLeftWidth: 3 },
                                ]}
                                onPress={() => !notification.read && markSingleRead(notification.id)}
                                activeOpacity={0.8}
                            >
                                <View style={[styles.notificationIcon, { backgroundColor: iconColor + '15' }]}>
                                    <Ionicons name={getIcon(notification.type) as any} size={22} color={iconColor} />
                                </View>

                                <View style={styles.notificationContent}>
                                    <Text style={[styles.notificationTitle, { color: theme.textPrimary }]}>
                                        {notification.title}
                                    </Text>
                                    <Text style={[styles.notificationMessage, { color: theme.textSecondary }]} numberOfLines={2}>
                                        {notification.message}
                                    </Text>
                                    <Text style={[styles.notificationTime, { color: theme.textTertiary }]}>
                                        {formatTimeAgo(notification.created_at)}
                                    </Text>
                                </View>

                                {!notification.read && (
                                    <View style={[styles.unreadDot, { backgroundColor: colors.brandOrange }]} />
                                )}
                            </TouchableOpacity>
                        );
                    })
                )}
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
        flex: 1,
        fontSize: fontSize['2xl'],
        fontWeight: '700',
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerAction: {
        padding: spacing.sm,
        marginLeft: spacing.sm,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing['4xl'],
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing['5xl'],
        paddingHorizontal: spacing.xl,
    },
    emptyIcon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xl,
    },
    emptyTitle: {
        fontSize: fontSize.xl,
        fontWeight: '600',
        marginBottom: spacing.md,
    },
    emptyText: {
        fontSize: fontSize.base,
        textAlign: 'center',
        lineHeight: 22,
    },
    notificationCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
        borderWidth: 1,
    },
    notificationIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    notificationContent: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: fontSize.base,
        fontWeight: '600',
        marginBottom: 4,
    },
    notificationMessage: {
        fontSize: fontSize.sm,
        lineHeight: 20,
        marginBottom: 4,
    },
    notificationTime: {
        fontSize: fontSize.xs,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginTop: 6,
    },
});

export default NotificationsScreen;
