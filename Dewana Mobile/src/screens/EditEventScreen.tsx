// Edit Event Screen - Modify existing event
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, DrawerActions } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

const eventTypes = [
    { id: 'wedding', name: 'Wedding', emoji: '🎊' },
    { id: 'birthday', name: 'Birthday', emoji: '🎂' },
    { id: 'festival', name: 'Festival', emoji: '🪔' },
    { id: 'graduation', name: 'Graduation', emoji: '🎓' },
    { id: 'baby-shower', name: 'Baby Shower', emoji: '👶' },
    { id: 'corporate', name: 'Corporate', emoji: '💼' },
    { id: 'other', name: 'Other', emoji: '🎉' },
];

interface FormData {
    eventType: string;
    eventName: string;
    hostNames: string;
    description: string;
    startDate: string;
    startTime: string;
    venueName: string;
    venueAddress: string;
    dressCode: string;
    status: string;
}

export function EditEventScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { user } = useAuth();
    const { theme } = useTheme();

    const eventId = (route.params as any)?.eventId;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [originalCoverUrl, setOriginalCoverUrl] = useState<string | null>(null);

    const [formData, setFormData] = useState<FormData>({
        eventType: '',
        eventName: '',
        hostNames: '',
        description: '',
        startDate: '',
        startTime: '',
        venueName: '',
        venueAddress: '',
        dressCode: '',
        status: 'published',
    });

    const fetchEvent = useCallback(async () => {
        if (!eventId || !user) return;

        const { data, error } = await supabase
            .from('events')
            .select('*')
            .eq('id', eventId)
            .eq('user_id', user.id)
            .single();

        if (error || !data) {
            Alert.alert('Error', 'Event not found or you do not have permission.');
            (navigation as any).navigate('Dashboard');
            return;
        }

        const startDate = new Date(data.start_date);
        const dateStr = startDate.toISOString().split('T')[0];
        const timeStr = startDate.toTimeString().substring(0, 5);

        setFormData({
            eventType: data.event_type || '',
            eventName: data.event_name || '',
            hostNames: data.host_names || '',
            description: data.description || '',
            startDate: dateStr,
            startTime: timeStr,
            venueName: data.venue_name || '',
            venueAddress: data.venue_address || '',
            dressCode: data.dress_code || '',
            status: data.status || 'published',
        });

        setOriginalCoverUrl(data.cover_image_url);
        setCoverImage(data.cover_image_url);
        setLoading(false);
    }, [eventId, user, navigation]);

    useEffect(() => {
        fetchEvent();
    }, [fetchEvent]);

    const updateFormData = (field: keyof FormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.8,
        });

        if (!result.canceled) {
            setCoverImage(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!user || !eventId) return;
        if (!formData.eventName || !formData.startDate) {
            Alert.alert('Required', 'Please fill in event name and date.');
            return;
        }

        setSaving(true);

        try {
            // Upload new cover image if changed
            let coverImageUrl = originalCoverUrl;
            if (coverImage && coverImage !== originalCoverUrl && !coverImage.startsWith('http')) {
                const fileName = `${user.id}/${Date.now()}.jpg`;
                const response = await fetch(coverImage);
                const blob = await response.blob();

                const { error: uploadError } = await supabase.storage
                    .from('event-covers')
                    .upload(fileName, blob, { contentType: 'image/jpeg' });

                if (!uploadError) {
                    const { data } = supabase.storage.from('event-covers').getPublicUrl(fileName);
                    coverImageUrl = data.publicUrl;
                }
            }

            const startDateTime = formData.startTime
                ? `${formData.startDate}T${formData.startTime}:00`
                : `${formData.startDate}T12:00:00`;

            const { error: updateError } = await supabase
                .from('events')
                .update({
                    event_type: formData.eventType,
                    event_name: formData.eventName,
                    host_names: formData.hostNames || null,
                    description: formData.description || null,
                    start_date: startDateTime,
                    venue_name: formData.venueName || null,
                    venue_address: formData.venueAddress || null,
                    dress_code: formData.dressCode || null,
                    cover_image_url: coverImageUrl,
                    status: formData.status,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', eventId);

            if (updateError) throw updateError;

            Alert.alert('Success!', 'Event updated successfully.', [
                { text: 'OK', onPress: () => (navigation as any).navigate('Dashboard') }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to update event');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Event',
            'Are you sure you want to delete this event? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const { error } = await supabase.from('events').delete().eq('id', eventId);
                            if (error) throw error;
                            Alert.alert('Deleted', 'Event has been deleted.');
                            (navigation as any).navigate('Dashboard');
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to delete event');
                        }
                    },
                },
            ]
        );
    };

    if (loading) {
        return <LoadingSpinner fullScreen message="Loading event..." />;
    }

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.bgPrimary }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.bgPrimary }]}>
                <TouchableOpacity
                    onPress={() => (navigation as any).goBack()}
                    style={styles.menuButton}
                >
                    <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Edit Event</Text>
                <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
                    <Ionicons name="trash-outline" size={22} color={colors.error} />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Event Type */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Event Type</Text>
                <View style={styles.eventTypeGrid}>
                    {eventTypes.map(type => (
                        <TouchableOpacity
                            key={type.id}
                            style={[
                                styles.eventTypeCard,
                                { backgroundColor: theme.card, borderColor: formData.eventType === type.id ? colors.brandOrange : theme.border },
                                formData.eventType === type.id && styles.eventTypeCardSelected,
                            ]}
                            onPress={() => updateFormData('eventType', type.id)}
                        >
                            <Text style={styles.eventTypeEmoji}>{type.emoji}</Text>
                            <Text style={[styles.eventTypeName, { color: theme.textPrimary }]}>{type.name}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Event Name */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Event Name *</Text>
                <TextInput
                    style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                    value={formData.eventName}
                    onChangeText={(v) => updateFormData('eventName', v)}
                    placeholder="Event name"
                    placeholderTextColor={theme.textTertiary}
                />

                {/* Host Names */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Host Name(s)</Text>
                <TextInput
                    style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                    value={formData.hostNames}
                    onChangeText={(v) => updateFormData('hostNames', v)}
                    placeholder="Host names"
                    placeholderTextColor={theme.textTertiary}
                />

                {/* Date & Time */}
                <View style={styles.row}>
                    <View style={styles.halfInput}>
                        <Text style={[styles.label, { color: theme.textSecondary }]}>Date *</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.startDate}
                            onChangeText={(v) => updateFormData('startDate', v)}
                            placeholder="YYYY-MM-DD"
                            placeholderTextColor={theme.textTertiary}
                        />
                    </View>
                    <View style={styles.halfInput}>
                        <Text style={[styles.label, { color: theme.textSecondary }]}>Time</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.startTime}
                            onChangeText={(v) => updateFormData('startTime', v)}
                            placeholder="HH:MM"
                            placeholderTextColor={theme.textTertiary}
                        />
                    </View>
                </View>

                {/* Venue */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Venue Name</Text>
                <TextInput
                    style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                    value={formData.venueName}
                    onChangeText={(v) => updateFormData('venueName', v)}
                    placeholder="Venue name"
                    placeholderTextColor={theme.textTertiary}
                />

                <Text style={[styles.label, { color: theme.textSecondary }]}>Venue Address</Text>
                <TextInput
                    style={[styles.input, styles.textArea, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                    value={formData.venueAddress}
                    onChangeText={(v) => updateFormData('venueAddress', v)}
                    placeholder="Full address"
                    placeholderTextColor={theme.textTertiary}
                    multiline
                    numberOfLines={3}
                />

                {/* Description */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Description</Text>
                <TextInput
                    style={[styles.input, styles.textArea, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                    value={formData.description}
                    onChangeText={(v) => updateFormData('description', v)}
                    placeholder="Event description"
                    placeholderTextColor={theme.textTertiary}
                    multiline
                    numberOfLines={4}
                />

                {/* Cover Image */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Cover Photo</Text>
                <TouchableOpacity
                    style={[styles.imagePickerCard, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}
                    onPress={pickImage}
                >
                    {coverImage ? (
                        <Image source={{ uri: coverImage }} style={styles.coverImage} />
                    ) : (
                        <View style={styles.imagePickerContent}>
                            <Ionicons name="image-outline" size={40} color={theme.textTertiary} />
                            <Text style={[styles.imagePickerText, { color: theme.textTertiary }]}>
                                Tap to upload cover image
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>

                {/* Dress Code */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Dress Code</Text>
                <TextInput
                    style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                    value={formData.dressCode}
                    onChangeText={(v) => updateFormData('dressCode', v)}
                    placeholder="Dress code"
                    placeholderTextColor={theme.textTertiary}
                />

                {/* Status Toggle */}
                <Text style={[styles.label, { color: theme.textSecondary }]}>Status</Text>
                <View style={styles.statusRow}>
                    <TouchableOpacity
                        style={[
                            styles.statusButton,
                            { backgroundColor: theme.bgSecondary, borderColor: theme.border },
                            formData.status === 'published' && { backgroundColor: colors.brandOrange, borderColor: colors.brandOrange },
                        ]}
                        onPress={() => updateFormData('status', 'published')}
                    >
                        <Text style={[styles.statusText, { color: theme.textPrimary }, formData.status === 'published' && { color: '#FFF' }]}>
                            Published
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.statusButton,
                            { backgroundColor: theme.bgSecondary, borderColor: theme.border },
                            formData.status === 'draft' && { backgroundColor: colors.brandMagenta, borderColor: colors.brandMagenta },
                        ]}
                        onPress={() => updateFormData('status', 'draft')}
                    >
                        <Text style={[styles.statusText, { color: theme.textPrimary }, formData.status === 'draft' && { color: '#FFF' }]}>
                            Draft
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Save Button */}
            <View style={[styles.footer, { backgroundColor: theme.bgPrimary, borderTopColor: theme.border }]}>
                <TouchableOpacity
                    style={[styles.saveButton, saving && { opacity: 0.6 }]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    {saving ? (
                        <LoadingSpinner size="small" />
                    ) : (
                        <Text style={styles.saveButtonText}>Save Changes</Text>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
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
    menuButton: { padding: spacing.sm },
    headerTitle: { flex: 1, fontSize: fontSize['2xl'], fontWeight: '700', marginLeft: spacing.md },
    deleteButton: { padding: spacing.sm },
    scrollView: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 100 },
    label: { fontSize: fontSize.sm, fontWeight: '500', marginBottom: spacing.sm, marginTop: spacing.md },
    input: {
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        fontSize: fontSize.base,
    },
    textArea: { minHeight: 100, textAlignVertical: 'top' },
    row: { flexDirection: 'row', gap: spacing.md },
    halfInput: { flex: 1 },
    eventTypeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    eventTypeCard: {
        width: '30%',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        alignItems: 'center',
    },
    eventTypeCardSelected: { borderWidth: 2 },
    eventTypeEmoji: { fontSize: 28, marginBottom: 4 },
    eventTypeName: { fontSize: 11, fontWeight: '500', textAlign: 'center' },
    imagePickerCard: {
        borderWidth: 2,
        borderStyle: 'dashed',
        borderRadius: borderRadius.xl,
        height: 150,
        overflow: 'hidden',
    },
    imagePickerContent: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    imagePickerText: { marginTop: spacing.sm, fontSize: fontSize.sm },
    coverImage: { width: '100%', height: '100%' },
    statusRow: { flexDirection: 'row', gap: spacing.md },
    statusButton: { flex: 1, paddingVertical: spacing.md, borderRadius: borderRadius.lg, borderWidth: 1, alignItems: 'center' },
    statusText: { fontSize: fontSize.base, fontWeight: '500' },
    footer: {
        padding: spacing.lg,
        borderTopWidth: 1,
    },
    saveButton: { backgroundColor: colors.brandOrange, paddingVertical: spacing.lg, borderRadius: borderRadius.lg, alignItems: 'center' },
    saveButtonText: { color: '#FFF', fontSize: fontSize.base, fontWeight: '600' },
});

export default EditEventScreen;
