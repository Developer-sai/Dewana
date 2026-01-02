// Create Event Screen - Multi-step form
import React, { useState } from 'react';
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
import { useNavigation, DrawerActions } from '@react-navigation/native';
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

interface SubEvent {
    name: string;
    date: string;
    time: string;
    location: string;
}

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
}

export function CreateEventScreen() {
    const navigation = useNavigation();
    const { user } = useAuth();
    const { theme } = useTheme();

    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [coverImage, setCoverImage] = useState<string | null>(null);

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
    });

    const [subEvents, setSubEvents] = useState<SubEvent[]>([]);

    const updateFormData = (field: keyof FormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAddSubEvent = () => {
        setSubEvents([...subEvents, { name: '', date: '', time: '', location: '' }]);
    };

    const updateSubEvent = (index: number, field: keyof SubEvent, value: string) => {
        const newSubEvents = [...subEvents];
        newSubEvents[index][field] = value;
        setSubEvents(newSubEvents);
    };

    const removeSubEvent = (index: number) => {
        setSubEvents(subEvents.filter((_, i) => i !== index));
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

    const nextStep = () => {
        if (currentStep === 1) {
            if (!formData.eventType) {
                Alert.alert('Required', 'Please select an event type.');
                return;
            }
            if (!formData.eventName) {
                Alert.alert('Required', 'Please enter an event name.');
                return;
            }
        }
        if (currentStep === 2) {
            if (!formData.startDate) {
                Alert.alert('Required', 'Please select a start date.');
                return;
            }
        }
        setCurrentStep(prev => Math.min(prev + 1, 4));
    };

    const prevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const handleSubmit = async () => {
        if (!user) return;
        setIsSubmitting(true);

        try {
            // Upload cover image if exists
            let coverImageUrl = null;
            if (coverImage) {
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

            // Create slug
            const baseSlug = formData.eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            const slug = `${baseSlug}-${Date.now().toString(36)}`;

            // Create event
            const startDateTime = formData.startTime
                ? `${formData.startDate}T${formData.startTime}:00`
                : `${formData.startDate}T12:00:00`;

            const { data: event, error: eventError } = await supabase.from('events').insert({
                user_id: user.id,
                event_type: formData.eventType,
                event_name: formData.eventName,
                slug: slug,
                host_names: formData.hostNames || null,
                description: formData.description || null,
                start_date: startDateTime,
                venue_name: formData.venueName || null,
                venue_address: formData.venueAddress || null,
                dress_code: formData.dressCode || null,
                cover_image_url: coverImageUrl,
                status: 'published',
            }).select().single();

            if (eventError) throw eventError;

            // Insert sub-events
            if (subEvents.length > 0 && event) {
                const subEventsData = subEvents.map(se => ({
                    event_id: event.id,
                    name: se.name,
                    date_time: se.time ? `${se.date}T${se.time}:00` : `${se.date}T12:00:00`,
                    location_name: se.location,
                }));
                await supabase.from('sub_events').insert(subEventsData);
            }

            // Create notification
            await supabase.from('notifications').insert({
                user_id: user.id,
                title: 'Event Created Successfully! 🎉',
                message: `Your event "${formData.eventName}" has been published.`,
                type: 'system',
                event_id: event.id,
            });

            Alert.alert('Success!', 'Event created successfully.', [
                { text: 'OK', onPress: () => (navigation as any).navigate('Dashboard') }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to create event');
        } finally {
            setIsSubmitting(false);
        }
    };

    const steps = [
        { number: 1, title: 'Basics' },
        { number: 2, title: 'Date & Venue' },
        { number: 3, title: 'Details' },
        { number: 4, title: 'Review' },
    ];

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.bgPrimary }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.bgPrimary }]}>
                <TouchableOpacity
                    onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                    style={styles.menuButton}
                >
                    <Ionicons name="menu" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Create Event</Text>
            </View>

            {/* Progress Indicator */}
            <View style={styles.progressContainer}>
                {steps.map((step, index) => (
                    <View key={step.number} style={styles.stepWrapper}>
                        <View style={[
                            styles.stepCircle,
                            { backgroundColor: currentStep >= step.number ? colors.brandOrange : theme.bgTertiary }
                        ]}>
                            {currentStep > step.number ? (
                                <Ionicons name="checkmark" size={16} color="#FFF" />
                            ) : (
                                <Text style={[styles.stepNumber, { color: currentStep >= step.number ? '#FFF' : theme.textTertiary }]}>
                                    {step.number}
                                </Text>
                            )}
                        </View>
                        <Text style={[styles.stepTitle, { color: currentStep >= step.number ? theme.textPrimary : theme.textTertiary }]}>
                            {step.title}
                        </Text>
                        {index < steps.length - 1 && (
                            <View style={[styles.stepLine, { backgroundColor: currentStep > step.number ? colors.brandOrange : theme.border }]} />
                        )}
                    </View>
                ))}
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Step 1: Basics */}
                {currentStep === 1 && (
                    <View style={styles.stepContent}>
                        <Text style={[styles.stepHeading, { color: theme.textPrimary }]}>Concept & Basics</Text>

                        <Text style={[styles.label, { color: theme.textSecondary }]}>Event Type *</Text>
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

                        <Text style={[styles.label, { color: theme.textSecondary }]}>Event Name *</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.eventName}
                            onChangeText={(v) => updateFormData('eventName', v)}
                            placeholder="e.g. Aditi's 25th Birthday"
                            placeholderTextColor={theme.textTertiary}
                        />

                        <Text style={[styles.label, { color: theme.textSecondary }]}>Host Name(s)</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.hostNames}
                            onChangeText={(v) => updateFormData('hostNames', v)}
                            placeholder="e.g. The Sharma Family"
                            placeholderTextColor={theme.textTertiary}
                        />
                    </View>
                )}

                {/* Step 2: Date & Venue */}
                {currentStep === 2 && (
                    <View style={styles.stepContent}>
                        <Text style={[styles.stepHeading, { color: theme.textPrimary }]}>When & Where</Text>

                        <View style={styles.row}>
                            <View style={styles.halfInput}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Start Date *</Text>
                                <TextInput
                                    style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                                    value={formData.startDate}
                                    onChangeText={(v) => updateFormData('startDate', v)}
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor={theme.textTertiary}
                                />
                            </View>
                            <View style={styles.halfInput}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Start Time</Text>
                                <TextInput
                                    style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                                    value={formData.startTime}
                                    onChangeText={(v) => updateFormData('startTime', v)}
                                    placeholder="HH:MM"
                                    placeholderTextColor={theme.textTertiary}
                                />
                            </View>
                        </View>

                        <Text style={[styles.label, { color: theme.textSecondary }]}>Venue Name</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.venueName}
                            onChangeText={(v) => updateFormData('venueName', v)}
                            placeholder="e.g. Grand Hyatt Mumbai"
                            placeholderTextColor={theme.textTertiary}
                        />

                        <Text style={[styles.label, { color: theme.textSecondary }]}>Venue Address</Text>
                        <TextInput
                            style={[styles.input, styles.textArea, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.venueAddress}
                            onChangeText={(v) => updateFormData('venueAddress', v)}
                            placeholder="Full address for Google Maps..."
                            placeholderTextColor={theme.textTertiary}
                            multiline
                            numberOfLines={3}
                        />
                    </View>
                )}

                {/* Step 3: Details */}
                {currentStep === 3 && (
                    <View style={styles.stepContent}>
                        <Text style={[styles.stepHeading, { color: theme.textPrimary }]}>Details & Media</Text>

                        <Text style={[styles.label, { color: theme.textSecondary }]}>Event Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.description}
                            onChangeText={(v) => updateFormData('description', v)}
                            placeholder="Write a warm welcome message..."
                            placeholderTextColor={theme.textTertiary}
                            multiline
                            numberOfLines={4}
                        />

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

                        <Text style={[styles.label, { color: theme.textSecondary }]}>Dress Code</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.bgSecondary, borderColor: theme.border, color: theme.textPrimary }]}
                            value={formData.dressCode}
                            onChangeText={(v) => updateFormData('dressCode', v)}
                            placeholder="e.g. Formal, Traditional"
                            placeholderTextColor={theme.textTertiary}
                        />

                        {/* Sub-events */}
                        <View style={styles.subEventsHeader}>
                            <Text style={[styles.label, { color: theme.textSecondary }]}>Sub-Events / Functions</Text>
                            <TouchableOpacity style={styles.addButton} onPress={handleAddSubEvent}>
                                <Ionicons name="add" size={18} color={colors.brandOrange} />
                                <Text style={[styles.addButtonText, { color: colors.brandOrange }]}>Add</Text>
                            </TouchableOpacity>
                        </View>

                        {subEvents.map((subEvent, index) => (
                            <View key={index} style={[styles.subEventCard, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
                                <TouchableOpacity
                                    style={styles.removeSubEvent}
                                    onPress={() => removeSubEvent(index)}
                                >
                                    <Ionicons name="trash-outline" size={16} color={colors.error} />
                                </TouchableOpacity>
                                <TextInput
                                    style={[styles.subEventInput, { backgroundColor: theme.bgTertiary, borderColor: theme.border, color: theme.textPrimary }]}
                                    value={subEvent.name}
                                    onChangeText={(v) => updateSubEvent(index, 'name', v)}
                                    placeholder="Function name (e.g. Haldi)"
                                    placeholderTextColor={theme.textTertiary}
                                />
                                <View style={styles.row}>
                                    <TextInput
                                        style={[styles.subEventInputSmall, { backgroundColor: theme.bgTertiary, borderColor: theme.border, color: theme.textPrimary }]}
                                        value={subEvent.date}
                                        onChangeText={(v) => updateSubEvent(index, 'date', v)}
                                        placeholder="YYYY-MM-DD"
                                        placeholderTextColor={theme.textTertiary}
                                    />
                                    <TextInput
                                        style={[styles.subEventInputSmall, { backgroundColor: theme.bgTertiary, borderColor: theme.border, color: theme.textPrimary }]}
                                        value={subEvent.time}
                                        onChangeText={(v) => updateSubEvent(index, 'time', v)}
                                        placeholder="HH:MM"
                                        placeholderTextColor={theme.textTertiary}
                                    />
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Step 4: Review */}
                {currentStep === 4 && (
                    <View style={styles.stepContent}>
                        <Text style={[styles.stepHeading, { color: theme.textPrimary }]}>Review & Publish</Text>

                        <View style={[styles.reviewCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                            <View style={styles.reviewHeader}>
                                <View style={[styles.reviewEmoji, { backgroundColor: colors.brandOrange + '15' }]}>
                                    <Text style={{ fontSize: 32 }}>
                                        {eventTypes.find(t => t.id === formData.eventType)?.emoji}
                                    </Text>
                                </View>
                                <View style={styles.reviewInfo}>
                                    <Text style={[styles.reviewTitle, { color: theme.textPrimary }]}>{formData.eventName}</Text>
                                    <Text style={[styles.reviewHost, { color: theme.textSecondary }]}>{formData.hostNames}</Text>
                                </View>
                            </View>

                            <View style={styles.reviewDetail}>
                                <Ionicons name="calendar-outline" size={16} color={colors.brandOrange} />
                                <Text style={[styles.reviewDetailText, { color: theme.textSecondary }]}>
                                    {formData.startDate} at {formData.startTime || '12:00'}
                                </Text>
                            </View>

                            <View style={styles.reviewDetail}>
                                <Ionicons name="location-outline" size={16} color={colors.brandOrange} />
                                <Text style={[styles.reviewDetailText, { color: theme.textSecondary }]}>
                                    {formData.venueName || 'No venue set'}
                                </Text>
                            </View>

                            {formData.description && (
                                <View style={[styles.reviewDescription, { backgroundColor: theme.bgSecondary }]}>
                                    <Text style={[styles.reviewDescriptionText, { color: theme.textSecondary }]}>
                                        "{formData.description}"
                                    </Text>
                                </View>
                            )}
                        </View>

                        <View style={[styles.publishNote, { backgroundColor: colors.brandGold + '15' }]}>
                            <Ionicons name="sparkles" size={20} color={colors.brandGold} />
                            <Text style={[styles.publishNoteText, { color: theme.textPrimary }]}>
                                Your event will be published immediately.
                            </Text>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Navigation Buttons */}
            <View style={[styles.footer, { backgroundColor: theme.bgPrimary, borderTopColor: theme.border }]}>
                <TouchableOpacity
                    style={[styles.navButton, styles.navButtonBack, { backgroundColor: theme.bgSecondary }]}
                    onPress={prevStep}
                    disabled={currentStep === 1 || isSubmitting}
                >
                    <Ionicons name="chevron-back" size={20} color={currentStep === 1 ? theme.textTertiary : theme.textPrimary} />
                    <Text style={[styles.navButtonText, { color: currentStep === 1 ? theme.textTertiary : theme.textPrimary }]}>Back</Text>
                </TouchableOpacity>

                {currentStep < 4 ? (
                    <TouchableOpacity
                        style={[styles.navButton, styles.navButtonNext]}
                        onPress={nextStep}
                    >
                        <Text style={styles.navButtonNextText}>Next</Text>
                        <Ionicons name="chevron-forward" size={20} color="#FFF" />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.navButton, styles.navButtonPublish]}
                        onPress={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <LoadingSpinner size="small" />
                        ) : (
                            <>
                                <Text style={styles.navButtonNextText}>Publish Event</Text>
                                <Ionicons name="rocket-outline" size={20} color="#FFF" />
                            </>
                        )}
                    </TouchableOpacity>
                )}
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
    menuButton: { padding: spacing.sm, marginRight: spacing.md },
    headerTitle: { fontSize: fontSize['2xl'], fontWeight: '700' },
    progressContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
    },
    stepWrapper: { alignItems: 'center', flex: 1 },
    stepCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    stepNumber: { fontSize: 12, fontWeight: '600' },
    stepTitle: { fontSize: 10, fontWeight: '500' },
    stepLine: {
        position: 'absolute',
        right: -20,
        top: 14,
        width: 40,
        height: 2,
    },
    scrollView: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 100 },
    stepContent: {},
    stepHeading: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.lg },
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
    subEventsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg },
    addButton: { flexDirection: 'row', alignItems: 'center', padding: spacing.sm },
    addButtonText: { fontSize: fontSize.sm, fontWeight: '500', marginLeft: 4 },
    subEventCard: { padding: spacing.md, borderRadius: borderRadius.lg, borderWidth: 1, marginTop: spacing.md },
    removeSubEvent: { position: 'absolute', top: spacing.sm, right: spacing.sm, zIndex: 1 },
    subEventInput: { borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.sm, marginBottom: spacing.sm },
    subEventInputSmall: { flex: 1, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.sm },
    reviewCard: { borderRadius: borderRadius.xl, padding: spacing.lg, borderWidth: 1 },
    reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
    reviewEmoji: { width: 60, height: 60, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    reviewInfo: { marginLeft: spacing.md, flex: 1 },
    reviewTitle: { fontSize: fontSize.xl, fontWeight: '700' },
    reviewHost: { fontSize: fontSize.base, marginTop: 2 },
    reviewDetail: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
    reviewDetailText: { marginLeft: spacing.sm, fontSize: fontSize.sm },
    reviewDescription: { padding: spacing.md, borderRadius: borderRadius.lg, marginTop: spacing.md },
    reviewDescriptionText: { fontStyle: 'italic' },
    publishNote: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.lg, marginTop: spacing.lg },
    publishNoteText: { marginLeft: spacing.sm, fontSize: fontSize.sm, fontWeight: '500' },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: spacing.lg,
        borderTopWidth: 1,
    },
    navButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: borderRadius.lg },
    navButtonBack: {},
    navButtonNext: { backgroundColor: colors.brandOrange },
    navButtonPublish: { backgroundColor: colors.brandOrange },
    navButtonText: { fontSize: fontSize.base, fontWeight: '500', marginLeft: 4 },
    navButtonNextText: { color: '#FFF', fontSize: fontSize.base, fontWeight: '600', marginRight: 4 },
});

export default CreateEventScreen;
