// Check-In Screen - QR scanning and guest management
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

interface Event {
    id: string;
    event_name: string;
}

interface RSVP {
    id: string;
    guest_name: string;
    guest_email: string | null;
    guest_phone: string | null;
    num_guests: number;
    checked_in: boolean;
    checked_in_at: string | null;
    status: string;
}

export function CheckInScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { user } = useAuth();
    const { theme } = useTheme();

    const eventId = (route.params as any)?.eventId;

    const [event, setEvent] = useState<Event | null>(null);
    const [rsvps, setRsvps] = useState<RSVP[]>([]);
    const [loading, setLoading] = useState(true);
    const [scanning, setScanning] = useState(false);
    const [permission, requestPermission] = useCameraPermissions();
    const [searchTerm, setSearchTerm] = useState('');
    const [scanned, setScanned] = useState(false);

    // Stats
    const totalGuests = rsvps.filter(r => r.status === 'yes').reduce((sum, r) => sum + r.num_guests, 0);
    const checkedInCount = rsvps.filter(r => r.checked_in).reduce((sum, r) => sum + r.num_guests, 0);
    const pendingCount = totalGuests - checkedInCount;

    const fetchEventAndRSVPs = useCallback(async () => {
        if (!eventId || !user) return;

        const { data: eventData, error: eventError } = await supabase
            .from('events')
            .select('id, event_name')
            .eq('id', eventId)
            .eq('user_id', user.id)
            .single();

        if (eventError || !eventData) {
            Alert.alert('Error', 'Event not found or you do not have permission.');
            (navigation as any).navigate('Dashboard');
            return;
        }

        setEvent(eventData);
        await fetchRSVPs();
        setLoading(false);
    }, [eventId, user, navigation]);

    const fetchRSVPs = async () => {
        const { data, error } = await supabase
            .from('rsvps')
            .select('*')
            .eq('event_id', eventId)
            .order('submitted_at', { ascending: false });

        if (!error && data) {
            setRsvps(data);
        }
    };

    useEffect(() => {
        fetchEventAndRSVPs();
    }, [fetchEventAndRSVPs]);

    const handleCheckIn = async (rsvpId: string) => {
        // Verify RSVP
        const { data: rsvpData, error: fetchError } = await supabase
            .from('rsvps')
            .select('id, guest_name, event_id, checked_in')
            .eq('id', rsvpId)
            .single();

        if (fetchError || !rsvpData) {
            Alert.alert('Guest Not Found', 'This ticket does not match any RSVP.');
            return;
        }

        if (rsvpData.event_id !== eventId) {
            Alert.alert('Wrong Event', 'This ticket is for a different event.');
            return;
        }

        if (rsvpData.checked_in) {
            Alert.alert('Already Checked In', `${rsvpData.guest_name} has already been checked in.`);
            return;
        }

        // Check in
        const { error } = await supabase
            .from('rsvps')
            .update({
                checked_in: true,
                checked_in_at: new Date().toISOString(),
            })
            .eq('id', rsvpId);

        if (error) {
            Alert.alert('Error', 'Failed to check in guest.');
            return;
        }

        Alert.alert('Success! 🎉', `${rsvpData.guest_name} has been checked in.`);
        await fetchRSVPs();
    };

    const handleBarcodeScanned = async (data: string) => {
        if (scanned) return;
        setScanned(true);

        try {
            // Check if it's an event URL (wrong QR)
            if (data.startsWith('http') || data.includes('/event/')) {
                Alert.alert(
                    'Wrong QR Code',
                    'This is the Event Invitation QR. Please ask the guest to show their Entry Ticket QR code.',
                    [{ text: 'OK', onPress: () => setScanned(false) }]
                );
                return;
            }

            const parsed = JSON.parse(data);
            if (parsed.rsvpId) {
                await handleCheckIn(parsed.rsvpId);
                setScanning(false);
                setScanned(false);
            } else {
                throw new Error('Invalid format');
            }
        } catch (error) {
            Alert.alert(
                'Invalid Ticket',
                'This QR code is not a valid guest entry ticket.',
                [{ text: 'OK', onPress: () => setScanned(false) }]
            );
        }
    };

    const startScanning = async () => {
        if (!permission?.granted) {
            const result = await requestPermission();
            if (!result.granted) {
                Alert.alert('Camera Permission', 'Please allow camera access to scan QR codes.');
                return;
            }
        }
        setScanning(true);
    };

    const filteredRSVPs = rsvps.filter(
        rsvp =>
            rsvp.status === 'yes' &&
            (rsvp.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                rsvp.guest_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                rsvp.guest_phone?.includes(searchTerm))
    );

    if (loading) {
        return <LoadingSpinner fullScreen message="Loading check-in..." />;
    }

    if (!event) return null;

    return (
        <View style={[styles.container, { backgroundColor: theme.bgPrimary }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.bgPrimary }]}>
                <TouchableOpacity onPress={() => (navigation as any).goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Guest Check-In</Text>
                    <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>{event.event_name}</Text>
                </View>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
                <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <View style={[styles.statIcon, { backgroundColor: colors.brandOrange + '15' }]}>
                        <Ionicons name="people-outline" size={20} color={colors.brandOrange} />
                    </View>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>{totalGuests}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <View style={[styles.statIcon, { backgroundColor: colors.success + '15' }]}>
                        <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
                    </View>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>{checkedInCount}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Arrived</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <View style={[styles.statIcon, { backgroundColor: colors.brandGold + '15' }]}>
                        <Ionicons name="time-outline" size={20} color={colors.brandGold} />
                    </View>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>{pendingCount}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Pending</Text>
                </View>
            </View>

            {/* Scanner Section */}
            {scanning ? (
                <View style={styles.scannerContainer}>
                    <CameraView
                        style={styles.scanner}
                        barcodeScannerSettings={{
                            barcodeTypes: ['qr'],
                        }}
                        onBarcodeScanned={scanned ? undefined : ({ data }) => handleBarcodeScanned(data)}
                    />
                    <View style={styles.scannerOverlay}>
                        <View style={styles.scannerFrame} />
                    </View>
                    <TouchableOpacity
                        style={[styles.stopScanButton, { backgroundColor: theme.bgPrimary }]}
                        onPress={() => { setScanning(false); setScanned(false); }}
                    >
                        <Text style={[styles.stopScanText, { color: theme.textPrimary }]}>Stop Scanning</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <TouchableOpacity
                    style={[styles.scanButton, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                    onPress={startScanning}
                >
                    <View style={[styles.scanButtonIcon, { backgroundColor: colors.brandOrange }]}>
                        <Ionicons name="qr-code-outline" size={32} color="#FFF" />
                    </View>
                    <Text style={[styles.scanButtonTitle, { color: theme.textPrimary }]}>Scan Guest QR Code</Text>
                    <Text style={[styles.scanButtonSubtitle, { color: theme.textSecondary }]}>
                        Point camera at guest's ticket QR
                    </Text>
                </TouchableOpacity>
            )}

            {/* Guest List */}
            <View style={[styles.guestListContainer, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <View style={styles.guestListHeader}>
                    <Text style={[styles.guestListTitle, { color: theme.textPrimary }]}>Guest List</Text>
                    <View style={[styles.searchBar, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
                        <Ionicons name="search-outline" size={18} color={theme.textTertiary} />
                        <TextInput
                            style={[styles.searchInput, { color: theme.textPrimary }]}
                            value={searchTerm}
                            onChangeText={setSearchTerm}
                            placeholder="Search guests..."
                            placeholderTextColor={theme.textTertiary}
                        />
                    </View>
                </View>

                <FlatList
                    data={filteredRSVPs}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <View style={[styles.guestRow, { borderBottomColor: theme.border }]}>
                            <View style={styles.guestInfo}>
                                <Text style={[styles.guestName, { color: theme.textPrimary }]}>{item.guest_name}</Text>
                                <Text style={[styles.guestMeta, { color: theme.textSecondary }]}>
                                    {item.num_guests} guest{item.num_guests > 1 ? 's' : ''}
                                </Text>
                            </View>
                            {item.checked_in ? (
                                <View style={[styles.checkedInBadge, { backgroundColor: colors.success + '15' }]}>
                                    <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                                    <Text style={[styles.checkedInText, { color: colors.success }]}>Arrived</Text>
                                </View>
                            ) : (
                                <TouchableOpacity
                                    style={[styles.checkInButton]}
                                    onPress={() => handleCheckIn(item.id)}
                                >
                                    <Text style={styles.checkInButtonText}>Check In</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                    ListEmptyComponent={
                        <View style={styles.emptyList}>
                            <Text style={[styles.emptyListText, { color: theme.textTertiary }]}>
                                No confirmed guests found
                            </Text>
                        </View>
                    }
                    style={styles.guestList}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
    },
    backButton: { padding: spacing.sm },
    headerContent: { marginLeft: spacing.md },
    headerTitle: { fontSize: fontSize.xl, fontWeight: '700' },
    headerSubtitle: { fontSize: fontSize.sm, marginTop: 2 },
    statsRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.sm, marginBottom: spacing.md },
    statCard: {
        flex: 1,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        alignItems: 'center',
    },
    statIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
    statValue: { fontSize: fontSize.xl, fontWeight: '700' },
    statLabel: { fontSize: fontSize.xs },
    scannerContainer: { height: 280, marginHorizontal: spacing.lg, borderRadius: borderRadius.xl, overflow: 'hidden', marginBottom: spacing.md },
    scanner: { flex: 1 },
    scannerOverlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scannerFrame: {
        width: 200,
        height: 200,
        borderWidth: 2,
        borderColor: colors.brandOrange,
        borderRadius: borderRadius.lg,
        backgroundColor: 'transparent',
    },
    stopScanButton: {
        position: 'absolute',
        bottom: spacing.md,
        alignSelf: 'center',
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
    },
    stopScanText: { fontWeight: '600' },
    scanButton: {
        marginHorizontal: spacing.lg,
        padding: spacing.xl,
        borderRadius: borderRadius.xl,
        borderWidth: 1,
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    scanButtonIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
    },
    scanButtonTitle: { fontSize: fontSize.lg, fontWeight: '600' },
    scanButtonSubtitle: { fontSize: fontSize.sm, marginTop: 4 },
    guestListContainer: {
        flex: 1,
        marginHorizontal: spacing.lg,
        borderRadius: borderRadius.xl,
        borderWidth: 1,
        marginBottom: spacing.lg,
    },
    guestListHeader: { padding: spacing.md, borderBottomWidth: 1, borderBottomColor: 'transparent' },
    guestListTitle: { fontSize: fontSize.lg, fontWeight: '600', marginBottom: spacing.sm },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    searchInput: { flex: 1, marginLeft: spacing.sm, fontSize: fontSize.base },
    guestList: { flex: 1 },
    guestRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
    },
    guestInfo: { flex: 1 },
    guestName: { fontSize: fontSize.base, fontWeight: '500' },
    guestMeta: { fontSize: fontSize.sm, marginTop: 2 },
    checkedInBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    checkedInText: { fontSize: fontSize.sm, fontWeight: '500', marginLeft: 4 },
    checkInButton: {
        backgroundColor: colors.brandOrange,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.lg,
    },
    checkInButtonText: { color: '#FFF', fontSize: fontSize.sm, fontWeight: '600' },
    emptyList: { padding: spacing.xl, alignItems: 'center' },
    emptyListText: { fontSize: fontSize.base },
});

export default CheckInScreen;
