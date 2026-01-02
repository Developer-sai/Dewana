// Dashboard Screen - User's Events
import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Image,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';
import type { Event } from '../types';

// Event type emoji mapper
const getEventTypeEmoji = (type: string): string => {
    const emojiMap: Record<string, string> = {
        wedding: '💒',
        birthday: '🎂',
        corporate: '💼',
        party: '🎉',
        festival: '🪔',
        graduation: '🎓',
        'baby-shower': '👶',
        anniversary: '💕',
        other: '🎊',
    };
    return emojiMap[type?.toLowerCase()] || '🎊';
};

// Format date
const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

// Get event status
const getEventStatus = (startDate: string, endDate: string | null): string => {
    const now = new Date();
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : start;

    if (now >= start && now <= end) return 'Live';
    if (now < start) return 'Upcoming';
    return 'Completed';
};

export function DashboardScreen() {
    const navigation = useNavigation<any>();
    const { user } = useAuth();
    const { theme } = useTheme();

    const [events, setEvents] = useState<Event[]>([]);
    const [attendingEvents, setAttendingEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'hosting' | 'attending'>('hosting');

    const fetchEvents = useCallback(async () => {
        if (!user) return;

        try {
            // Fetch hosted events
            const { data: hostedData, error: hostedError } = await supabase
                .from('events')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (!hostedError && hostedData) {
                setEvents(hostedData);
            }

            // Fetch attending events
            if (user.email) {
                const { data: rsvpData, error: rsvpError } = await supabase
                    .from('rsvps')
                    .select('event_id')
                    .ilike('guest_email', user.email);

                if (!rsvpError && rsvpData && rsvpData.length > 0) {
                    const eventIds = rsvpData.map(r => r.event_id);
                    const { data: attendingData } = await supabase
                        .from('events')
                        .select('*')
                        .in('id', eventIds)
                        .order('start_date', { ascending: true });

                    if (attendingData) {
                        setAttendingEvents(attendingData);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchEvents();
    }, [fetchEvents]);

    const handleEventPress = (event: Event) => {
        if (activeTab === 'hosting') {
            // Show action menu for hosted events
            Alert.alert(
                event.event_name,
                'What would you like to do?',
                [
                    { text: 'View Event', onPress: () => navigation.navigate('EventView', { eventId: event.id }) },
                    { text: 'Edit Event', onPress: () => navigation.navigate('EditEvent', { eventId: event.id }) },
                    { text: 'Check-In Guests', onPress: () => navigation.navigate('CheckIn', { eventId: event.id }) },
                    { text: 'Cancel', style: 'cancel' },
                ]
            );
        } else {
            // Navigate to view for attending events
            navigation.navigate('EventView', { eventId: event.id });
        }
    };

    const handleCreateEvent = () => {
        navigation.navigate('CreateEvent');
    };

    const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'Friend';
    const displayEvents = activeTab === 'hosting' ? events : attendingEvents;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Live':
                return { bg: 'rgba(239, 68, 68, 0.1)', text: '#EF4444' };
            case 'Upcoming':
                return { bg: 'rgba(59, 130, 246, 0.1)', text: '#3B82F6' };
            case 'Completed':
                return { bg: 'rgba(107, 114, 128, 0.1)', text: '#6B7280' };
            default:
                return { bg: 'rgba(107, 114, 128, 0.1)', text: '#6B7280' };
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen message="Loading your events..." />;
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
                <View style={styles.headerTitleContainer}>
                    <Text style={[styles.greeting, { color: theme.textSecondary }]}>Namaste,</Text>
                    <Text style={[styles.userName, { color: colors.brandOrange }]}>{userName}</Text>
                </View>
                <TouchableOpacity style={styles.addButton} onPress={handleCreateEvent}>
                    <Ionicons name="add-circle" size={32} color={colors.brandOrange} />
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={[styles.tabContainer, { borderBottomColor: theme.border }]}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'hosting' && styles.activeTab]}
                    onPress={() => setActiveTab('hosting')}
                >
                    <Text style={[
                        styles.tabText,
                        { color: activeTab === 'hosting' ? colors.brandOrange : theme.textSecondary }
                    ]}>
                        Hosting
                    </Text>
                    <View style={[styles.badge, { backgroundColor: colors.brandOrange + '20' }]}>
                        <Text style={[styles.badgeText, { color: colors.brandOrange }]}>{events.length}</Text>
                    </View>
                    {activeTab === 'hosting' && <View style={[styles.tabIndicator, { backgroundColor: colors.brandOrange }]} />}
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, activeTab === 'attending' && styles.activeTab]}
                    onPress={() => setActiveTab('attending')}
                >
                    <Text style={[
                        styles.tabText,
                        { color: activeTab === 'attending' ? colors.brandMagenta : theme.textSecondary }
                    ]}>
                        Attending
                    </Text>
                    <View style={[styles.badge, { backgroundColor: colors.brandMagenta + '20' }]}>
                        <Text style={[styles.badgeText, { color: colors.brandMagenta }]}>{attendingEvents.length}</Text>
                    </View>
                    {activeTab === 'attending' && <View style={[styles.tabIndicator, { backgroundColor: colors.brandMagenta }]} />}
                </TouchableOpacity>
            </View>

            {/* Events List */}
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
                {displayEvents.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={[styles.emptyIcon, { backgroundColor: theme.bgSecondary }]}>
                            <Ionicons
                                name={activeTab === 'hosting' ? 'sparkles' : 'calendar'}
                                size={32}
                                color={activeTab === 'hosting' ? colors.brandOrange : colors.brandMagenta}
                            />
                        </View>
                        <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                            {activeTab === 'hosting' ? 'Host Your First Celebration' : 'No Upcoming Events'}
                        </Text>
                        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                            {activeTab === 'hosting'
                                ? 'Create stunning invitations for weddings, birthdays, and parties in minutes.'
                                : "You haven't RSVP'd to any events yet."}
                        </Text>
                        {activeTab === 'hosting' && (
                            <TouchableOpacity
                                style={styles.createButton}
                                onPress={handleCreateEvent}
                            >
                                <Ionicons name="add" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                                <Text style={styles.createButtonText}>Create Event</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                ) : (
                    displayEvents.map((event) => {
                        const status = getEventStatus(event.start_date, event.end_date);
                        const statusColors = getStatusColor(status);

                        return (
                            <TouchableOpacity
                                key={event.id}
                                style={[styles.eventCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                                onPress={() => handleEventPress(event)}
                                activeOpacity={0.8}
                            >
                                {/* Event Image */}
                                <View style={styles.eventImageContainer}>
                                    {event.cover_image_url ? (
                                        <Image source={{ uri: event.cover_image_url }} style={styles.eventImage} />
                                    ) : (
                                        <View style={[styles.eventPlaceholder, { backgroundColor: theme.bgTertiary }]}>
                                            <Text style={styles.eventEmoji}>{getEventTypeEmoji(event.event_type)}</Text>
                                        </View>
                                    )}
                                    <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
                                        <Text style={[styles.statusText, { color: statusColors.text }]}>{status}</Text>
                                    </View>
                                </View>

                                {/* Event Info */}
                                <View style={styles.eventInfo}>
                                    <Text style={[styles.eventName, { color: theme.textPrimary }]} numberOfLines={1}>
                                        {event.event_name}
                                    </Text>
                                    <View style={styles.eventDetails}>
                                        <Ionicons name="calendar-outline" size={14} color={colors.brandOrange} />
                                        <Text style={[styles.eventDate, { color: theme.textSecondary }]}>
                                            {formatDate(event.start_date)}
                                        </Text>
                                    </View>
                                    {activeTab === 'hosting' && (
                                        <View style={styles.actionRow}>
                                            <View style={[styles.viewCount, { backgroundColor: theme.bgTertiary }]}>
                                                <Ionicons name="eye-outline" size={12} color={theme.textTertiary} />
                                                <Text style={[styles.viewCountText, { color: theme.textTertiary }]}>
                                                    {event.view_count || 0}
                                                </Text>
                                            </View>
                                            <TouchableOpacity
                                                style={[styles.quickAction, { backgroundColor: colors.brandOrange + '15' }]}
                                                onPress={() => navigation.navigate('EditEvent', { eventId: event.id })}
                                            >
                                                <Ionicons name="pencil" size={12} color={colors.brandOrange} />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.quickAction, { backgroundColor: colors.brandMagenta + '15' }]}
                                                onPress={() => navigation.navigate('CheckIn', { eventId: event.id })}
                                            >
                                                <Ionicons name="qr-code" size={12} color={colors.brandMagenta} />
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>

                                {/* Arrow */}
                                <Ionicons name="chevron-forward" size={20} color={theme.textTertiary} />
                            </TouchableOpacity>
                        );
                    })
                )}
            </ScrollView>

            {/* Floating Create Button */}
            {activeTab === 'hosting' && events.length > 0 && (
                <TouchableOpacity style={styles.fab} onPress={handleCreateEvent}>
                    <Ionicons name="add" size={28} color="#FFF" />
                </TouchableOpacity>
            )}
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
    headerTitleContainer: {
        flex: 1,
    },
    greeting: {
        fontSize: fontSize.base,
    },
    userName: {
        fontSize: fontSize['2xl'],
        fontWeight: '700',
    },
    addButton: {
        padding: spacing.sm,
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        borderBottomWidth: 1,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.md,
        marginRight: spacing.xl,
        position: 'relative',
    },
    activeTab: {},
    tabText: {
        fontSize: fontSize.base,
        fontWeight: '500',
    },
    badge: {
        marginLeft: spacing.sm,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.full,
    },
    badgeText: {
        fontSize: fontSize.xs,
        fontWeight: '600',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        borderRadius: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 100,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing['5xl'],
        paddingHorizontal: spacing.xl,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xl,
    },
    emptyTitle: {
        fontSize: fontSize.xl,
        fontWeight: '600',
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    emptyText: {
        fontSize: fontSize.base,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: spacing.xl,
    },
    createButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.brandOrange,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: borderRadius.lg,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: fontSize.base,
        fontWeight: '600',
    },
    eventCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        borderRadius: borderRadius.xl,
        marginBottom: spacing.md,
        borderWidth: 1,
    },
    eventImageContainer: {
        width: 80,
        height: 80,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        position: 'relative',
    },
    eventImage: {
        width: '100%',
        height: '100%',
    },
    eventPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    eventEmoji: {
        fontSize: 32,
    },
    statusBadge: {
        position: 'absolute',
        top: spacing.xs,
        right: spacing.xs,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '600',
    },
    eventInfo: {
        flex: 1,
        marginLeft: spacing.md,
    },
    eventName: {
        fontSize: fontSize.base,
        fontWeight: '600',
        marginBottom: spacing.xs,
    },
    eventDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.xs,
    },
    eventDate: {
        fontSize: fontSize.sm,
        marginLeft: spacing.xs,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    viewCount: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
    },
    viewCountText: {
        fontSize: fontSize.xs,
        marginLeft: spacing.xs,
    },
    quickAction: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.brandOrange,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: colors.brandOrange,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
});

export default DashboardScreen;
