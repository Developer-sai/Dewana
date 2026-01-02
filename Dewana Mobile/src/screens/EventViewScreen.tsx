// Event View Screen - Public event page with RSVP
import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    Alert,
    Share,
    Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, DrawerActions } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

interface Event {
    id: string;
    event_name: string;
    event_type: string;
    description: string | null;
    host_names: string | null;
    start_date: string;
    venue_name: string | null;
    venue_address: string | null;
    dress_code: string | null;
    cover_image_url: string | null;
    rsvp_enabled: boolean;
    status: string;
    slug: string;
    sub_events?: SubEvent[];
}

interface SubEvent {
    id: string;
    name: string;
    date_time: string;
    location_name: string | null;
}

interface RSVPForm {
    guest_name: string;
    guest_email: string;
    status: 'yes' | 'no' | 'maybe';
    num_guests: number;
    message: string;
}

const getEventTypeEmoji = (type: string): string => {
    const emojiMap: Record<string, string> = {
        wedding: '🎊',
        birthday: '🎂',
        festival: '🪔',
        graduation: '🎓',
        'baby-shower': '👶',
        corporate: '💼',
        other: '🎉',
    };
    return emojiMap[type?.toLowerCase()] || '🎉';
};

const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
};

export function EventViewScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { user } = useAuth();
    const { theme } = useTheme();

    const eventId = (route.params as any)?.eventId;
    const eventSlug = (route.params as any)?.slug;

    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [submittingRSVP, setSubmittingRSVP] = useState(false);
    const [existingRSVP, setExistingRSVP] = useState<any>(null);
    const [rsvpForm, setRsvpForm] = useState<RSVPForm>({
        guest_name: '',
        guest_email: '',
        status: 'yes',
        num_guests: 1,
        message: '',
    });

    const fetchEvent = useCallback(async () => {
        let query = supabase.from('events').select('*, sub_events(*)');

        if (eventSlug) {
            query = query.eq('slug', eventSlug);
        } else if (eventId) {
            query = query.eq('id', eventId);
        } else {
            setLoading(false);
            return;
        }

        const { data, error } = await query.single();

        if (error || !data) {
            Alert.alert('Event Not Found', "This event doesn't exist.");
            (navigation as any).navigate('Dashboard');
            return;
        }

        // Sort sub-events
        if (data.sub_events) {
            data.sub_events.sort((a: SubEvent, b: SubEvent) =>
                new Date(a.date_time).getTime() - new Date(b.date_time).getTime()
            );
        }

        setEvent(data);
        setLoading(false);

        // Track view
        try {
            await supabase.from('event_views').insert({ event_id: data.id });
            await supabase.rpc('increment_view_count', { event_id: data.id });
        } catch (e) { }
    }, [eventId, eventSlug, navigation]);

    useEffect(() => {
        fetchEvent();
    }, [fetchEvent]);

    useEffect(() => {
        if (user) {
            setRsvpForm(prev => ({
                ...prev,
                guest_name: user.user_metadata?.name || user.user_metadata?.full_name || prev.guest_name,
                guest_email: user.email || prev.guest_email,
            }));
            checkExistingRSVP();
        }
    }, [user, event]);

    const checkExistingRSVP = async () => {
        if (!user?.email || !event?.id) return;
        const { data } = await supabase
            .from('rsvps')
            .select('*')
            .eq('event_id', event.id)
            .ilike('guest_email', user.email)
            .limit(1)
            .maybeSingle();
        if (data) setExistingRSVP(data);
    };

    const handleRSVPSubmit = async () => {
        if (!event) return;
        if (!rsvpForm.guest_name || !rsvpForm.guest_email) {
            Alert.alert('Required', 'Please fill in your name and email.');
            return;
        }

        setSubmittingRSVP(true);

        try {
            const { data, error } = await supabase.rpc('create_guest_rsvp', {
                p_event_id: event.id,
                p_guest_name: rsvpForm.guest_name,
                p_guest_email: rsvpForm.guest_email.toLowerCase(),
                p_guest_phone: null,
                p_status: rsvpForm.status,
                p_num_guests: rsvpForm.num_guests,
                p_message: rsvpForm.message || null,
            });

            if (error) throw error;

            // Notify guest
            if (user) {
                await supabase.from('notifications').insert({
                    user_id: user.id,
                    title: 'RSVP Submitted Successfully! ✅',
                    message: `You're all set for "${event.event_name}".`,
                    type: 'system',
                    event_id: event.id,
                });
            }

            Alert.alert('RSVP Received! 🎉', "You're on the list!");
            setExistingRSVP({ id: data, ...rsvpForm });
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to submit RSVP');
        } finally {
            setSubmittingRSVP(false);
        }
    };

    const handleShare = async () => {
        if (!event) return;
        try {
            await Share.share({
                title: event.event_name,
                message: `You're invited to ${event.event_name}! Check it out on Dewana.`,
                url: `https://dewana.com/event/${event.slug}`,
            });
        } catch (error) { }
    };

    const openMaps = () => {
        if (!event?.venue_name && !event?.venue_address) return;
        const query = encodeURIComponent(`${event.venue_name || ''} ${event.venue_address || ''}`);
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    };

    if (loading) {
        return <LoadingSpinner fullScreen message="Loading event..." />;
    }

    if (!event) return null;

    return (
        <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: 'transparent' }]}>
                <TouchableOpacity
                    onPress={() => (navigation as any).navigate('Dashboard')}
                    style={[styles.backButton, { backgroundColor: theme.bgPrimary + 'CC' }]}
                >
                    <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={handleShare}
                    style={[styles.shareButton, { backgroundColor: theme.bgPrimary + 'CC' }]}
                >
                    <Ionicons name="share-outline" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Hero Image */}
                <View style={styles.heroSection}>
                    {event.cover_image_url ? (
                        <Image source={{ uri: event.cover_image_url }} style={styles.heroImage} />
                    ) : (
                        <View style={[styles.heroPlaceholder, { backgroundColor: colors.brandOrange + '20' }]}>
                            <Text style={styles.heroEmoji}>{getEventTypeEmoji(event.event_type)}</Text>
                        </View>
                    )}
                    <View style={styles.heroOverlay} />
                    <View style={styles.heroContent}>
                        <View style={[styles.eventTypeBadge, { backgroundColor: colors.white + '30' }]}>
                            <Text style={styles.eventTypeBadgeText}>{event.event_type.toUpperCase()}</Text>
                        </View>
                        <Text style={styles.heroTitle}>{event.event_name}</Text>
                        {event.host_names && (
                            <Text style={styles.heroHost}>Hosted by {event.host_names}</Text>
                        )}
                    </View>
                </View>

                {/* Event Details Card */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    {/* Date & Time */}
                    <View style={styles.detailRow}>
                        <View style={[styles.detailIcon, { backgroundColor: colors.brandOrange + '15' }]}>
                            <Ionicons name="calendar-outline" size={22} color={colors.brandOrange} />
                        </View>
                        <View style={styles.detailContent}>
                            <Text style={[styles.detailLabel, { color: theme.textPrimary }]}>Date & Time</Text>
                            <Text style={[styles.detailValue, { color: theme.textSecondary }]}>
                                {formatDate(event.start_date)}
                            </Text>
                        </View>
                    </View>

                    {/* Venue */}
                    <TouchableOpacity style={styles.detailRow} onPress={openMaps}>
                        <View style={[styles.detailIcon, { backgroundColor: colors.brandMagenta + '15' }]}>
                            <Ionicons name="location-outline" size={22} color={colors.brandMagenta} />
                        </View>
                        <View style={styles.detailContent}>
                            <Text style={[styles.detailLabel, { color: theme.textPrimary }]}>Venue</Text>
                            <Text style={[styles.detailValue, { color: theme.textSecondary }]}>
                                {event.venue_name || 'TBA'}
                            </Text>
                            {event.venue_address && (
                                <Text style={[styles.detailSubValue, { color: theme.textTertiary }]}>
                                    {event.venue_address}
                                </Text>
                            )}
                            {event.venue_name && (
                                <Text style={[styles.viewMapLink, { color: colors.brandOrange }]}>
                                    View on Maps →
                                </Text>
                            )}
                        </View>
                    </TouchableOpacity>

                    {/* Dress Code */}
                    {event.dress_code && (
                        <View style={styles.detailRow}>
                            <View style={[styles.detailIcon, { backgroundColor: colors.brandGold + '15' }]}>
                                <Ionicons name="shirt-outline" size={22} color={colors.brandGold} />
                            </View>
                            <View style={styles.detailContent}>
                                <Text style={[styles.detailLabel, { color: theme.textPrimary }]}>Dress Code</Text>
                                <Text style={[styles.detailValue, { color: theme.textSecondary }]}>
                                    {event.dress_code}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* Description */}
                    {event.description && (
                        <View style={[styles.descriptionBox, { backgroundColor: theme.bgSecondary }]}>
                            <Text style={[styles.descriptionLabel, { color: theme.textTertiary }]}>
                                MESSAGE FROM HOST
                            </Text>
                            <Text style={[styles.descriptionText, { color: theme.textPrimary }]}>
                                "{event.description}"
                            </Text>
                        </View>
                    )}
                </View>

                {/* Itinerary */}
                {event.sub_events && event.sub_events.length > 0 && (
                    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="time-outline" size={22} color={colors.brandGold} />
                            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Itinerary</Text>
                        </View>

                        {event.sub_events.map((subEvent, index) => (
                            <View key={subEvent.id} style={styles.timelineItem}>
                                <View style={[styles.timelineDot, { backgroundColor: colors.brandOrange }]} />
                                <View style={[styles.timelineCard, { backgroundColor: theme.bgSecondary }]}>
                                    <Text style={[styles.timelineTitle, { color: colors.brandOrange }]}>
                                        {subEvent.name}
                                    </Text>
                                    <View style={styles.timelineMetaRow}>
                                        <Ionicons name="calendar-outline" size={12} color={theme.textTertiary} />
                                        <Text style={[styles.timelineMetaText, { color: theme.textSecondary }]}>
                                            {new Date(subEvent.date_time).toLocaleDateString()}
                                        </Text>
                                        <Ionicons name="time-outline" size={12} color={theme.textTertiary} style={{ marginLeft: 12 }} />
                                        <Text style={[styles.timelineMetaText, { color: theme.textSecondary }]}>
                                            {new Date(subEvent.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Text>
                                    </View>
                                    {subEvent.location_name && (
                                        <View style={styles.timelineMetaRow}>
                                            <Ionicons name="location-outline" size={12} color={theme.textTertiary} />
                                            <Text style={[styles.timelineMetaText, { color: theme.textSecondary }]}>
                                                {subEvent.location_name}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* RSVP Section */}
                <View style={[styles.rsvpCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <View style={[styles.rsvpIcon, { backgroundColor: colors.brandMagenta + '15' }]}>
                        <Ionicons name="heart" size={28} color={colors.brandMagenta} />
                    </View>
                    <Text style={[styles.rsvpTitle, { color: theme.textPrimary }]}>RSVP</Text>
                    <Text style={[styles.rsvpSubtitle, { color: theme.textSecondary }]}>
                        Please let us know if you'll be joining our celebration.
                    </Text>

                    {existingRSVP ? (
                        <View style={[styles.rsvpConfirmed, { backgroundColor: colors.success + '15' }]}>
                            <Ionicons name="checkmark-circle" size={40} color={colors.success} />
                            <Text style={[styles.rsvpConfirmedTitle, { color: colors.success }]}>
                                Response Recorded
                            </Text>
                            <Text style={[styles.rsvpConfirmedText, { color: theme.textSecondary }]}>
                                You're attending: {existingRSVP.status.toUpperCase()}
                                {existingRSVP.status === 'yes' && ` with ${existingRSVP.num_guests} guest(s)`}
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.rsvpForm}>
                            <TextInput
                                style={[styles.rsvpInput, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                                value={rsvpForm.guest_name}
                                onChangeText={(v) => setRsvpForm(prev => ({ ...prev, guest_name: v }))}
                                placeholder="Your Name *"
                                placeholderTextColor={theme.textTertiary}
                            />
                            <TextInput
                                style={[styles.rsvpInput, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                                value={rsvpForm.guest_email}
                                onChangeText={(v) => setRsvpForm(prev => ({ ...prev, guest_email: v }))}
                                placeholder="Email *"
                                placeholderTextColor={theme.textTertiary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!user?.email}
                            />

                            <Text style={[styles.rsvpLabel, { color: theme.textSecondary }]}>Will you attend?</Text>
                            <View style={styles.rsvpStatusRow}>
                                {(['yes', 'maybe', 'no'] as const).map(option => (
                                    <TouchableOpacity
                                        key={option}
                                        style={[
                                            styles.rsvpStatusButton,
                                            { backgroundColor: theme.bgSecondary, borderColor: theme.border },
                                            rsvpForm.status === option && { backgroundColor: colors.brandOrange, borderColor: colors.brandOrange },
                                        ]}
                                        onPress={() => setRsvpForm(prev => ({ ...prev, status: option }))}
                                    >
                                        <Text style={[
                                            styles.rsvpStatusText,
                                            { color: theme.textPrimary },
                                            rsvpForm.status === option && { color: '#FFF' },
                                        ]}>
                                            {option.charAt(0).toUpperCase() + option.slice(1)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {rsvpForm.status === 'yes' && (
                                <View style={styles.guestCountRow}>
                                    <Text style={[styles.rsvpLabel, { color: theme.textSecondary }]}>Total guests (including you)</Text>
                                    <View style={styles.guestCounter}>
                                        <TouchableOpacity
                                            style={[styles.counterButton, { backgroundColor: theme.bgSecondary }]}
                                            onPress={() => setRsvpForm(prev => ({ ...prev, num_guests: Math.max(1, prev.num_guests - 1) }))}
                                        >
                                            <Ionicons name="remove" size={20} color={theme.textPrimary} />
                                        </TouchableOpacity>
                                        <Text style={[styles.counterValue, { color: theme.textPrimary }]}>{rsvpForm.num_guests}</Text>
                                        <TouchableOpacity
                                            style={[styles.counterButton, { backgroundColor: theme.bgSecondary }]}
                                            onPress={() => setRsvpForm(prev => ({ ...prev, num_guests: Math.min(10, prev.num_guests + 1) }))}
                                        >
                                            <Ionicons name="add" size={20} color={theme.textPrimary} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            )}

                            <TextInput
                                style={[styles.rsvpInput, styles.rsvpTextArea, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                                value={rsvpForm.message}
                                onChangeText={(v) => setRsvpForm(prev => ({ ...prev, message: v }))}
                                placeholder="Any message for the host? (Optional)"
                                placeholderTextColor={theme.textTertiary}
                                multiline
                                numberOfLines={3}
                            />

                            <TouchableOpacity
                                style={[styles.rsvpSubmitButton, submittingRSVP && { opacity: 0.6 }]}
                                onPress={handleRSVPSubmit}
                                disabled={submittingRSVP}
                            >
                                {submittingRSVP ? (
                                    <LoadingSpinner size="small" />
                                ) : (
                                    <Text style={styles.rsvpSubmitText}>Confirm Attendance</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingHorizontal: spacing.lg,
    },
    backButton: { padding: spacing.sm, borderRadius: borderRadius.full },
    shareButton: { padding: spacing.sm, borderRadius: borderRadius.full },
    scrollView: { flex: 1 },
    scrollContent: { paddingBottom: spacing['4xl'] },
    heroSection: { height: 350, position: 'relative' },
    heroImage: { width: '100%', height: '100%' },
    heroPlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
    heroEmoji: { fontSize: 80, opacity: 0.3 },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    heroContent: { position: 'absolute', bottom: spacing.xl, left: spacing.lg, right: spacing.lg },
    eventTypeBadge: { alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full, marginBottom: spacing.sm },
    eventTypeBadgeText: { color: '#FFF', fontSize: fontSize.xs, fontWeight: '600', letterSpacing: 1 },
    heroTitle: { color: '#FFF', fontSize: fontSize['3xl'], fontWeight: '700' },
    heroHost: { color: 'rgba(255,255,255,0.8)', fontSize: fontSize.base, marginTop: spacing.xs },
    card: { margin: spacing.lg, marginTop: -40, borderRadius: borderRadius.xl, padding: spacing.lg, borderWidth: 1 },
    detailRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.lg },
    detailIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
    detailContent: { flex: 1 },
    detailLabel: { fontSize: fontSize.base, fontWeight: '600', marginBottom: 2 },
    detailValue: { fontSize: fontSize.base },
    detailSubValue: { fontSize: fontSize.sm, marginTop: 2 },
    viewMapLink: { fontSize: fontSize.sm, fontWeight: '600', marginTop: spacing.xs },
    descriptionBox: { padding: spacing.md, borderRadius: borderRadius.lg, marginTop: spacing.md },
    descriptionLabel: { fontSize: fontSize.xs, fontWeight: '600', letterSpacing: 1, marginBottom: spacing.sm },
    descriptionText: { fontSize: fontSize.base, fontStyle: 'italic', lineHeight: 24 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
    sectionTitle: { fontSize: fontSize.xl, fontWeight: '700', marginLeft: spacing.sm },
    timelineItem: { flexDirection: 'row', marginBottom: spacing.md, paddingLeft: spacing.xs },
    timelineDot: { width: 12, height: 12, borderRadius: 6, marginTop: 6, marginRight: spacing.md },
    timelineCard: { flex: 1, padding: spacing.md, borderRadius: borderRadius.lg },
    timelineTitle: { fontSize: fontSize.base, fontWeight: '600', marginBottom: spacing.xs },
    timelineMetaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    timelineMetaText: { fontSize: fontSize.sm, marginLeft: 4 },
    rsvpCard: { margin: spacing.lg, borderRadius: borderRadius.xl, padding: spacing.xl, borderWidth: 1, alignItems: 'center' },
    rsvpIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
    rsvpTitle: { fontSize: fontSize['2xl'], fontWeight: '700' },
    rsvpSubtitle: { fontSize: fontSize.base, textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.xl },
    rsvpConfirmed: { padding: spacing.xl, borderRadius: borderRadius.xl, alignItems: 'center', width: '100%' },
    rsvpConfirmedTitle: { fontSize: fontSize.xl, fontWeight: '700', marginTop: spacing.md },
    rsvpConfirmedText: { fontSize: fontSize.base, marginTop: spacing.sm },
    rsvpForm: { width: '100%' },
    rsvpInput: { borderWidth: 1, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.md, fontSize: fontSize.base },
    rsvpTextArea: { minHeight: 80, textAlignVertical: 'top' },
    rsvpLabel: { fontSize: fontSize.sm, fontWeight: '500', marginBottom: spacing.sm },
    rsvpStatusRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
    rsvpStatusButton: { flex: 1, paddingVertical: spacing.md, borderRadius: borderRadius.lg, borderWidth: 1, alignItems: 'center' },
    rsvpStatusText: { fontSize: fontSize.base, fontWeight: '500' },
    guestCountRow: { marginBottom: spacing.lg },
    guestCounter: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
    counterButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    counterValue: { fontSize: fontSize.xl, fontWeight: '600', marginHorizontal: spacing.xl },
    rsvpSubmitButton: { backgroundColor: colors.brandOrange, paddingVertical: spacing.lg, borderRadius: borderRadius.lg, alignItems: 'center' },
    rsvpSubmitText: { color: '#FFF', fontSize: fontSize.base, fontWeight: '600' },
});

export default EventViewScreen;
