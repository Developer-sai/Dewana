// Contact Us Screen
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

export function ContactScreen() {
    const navigation = useNavigation();
    const { theme } = useTheme();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    const contactInfo = [
        {
            icon: 'mail-outline',
            label: 'support@dewana.com',
            action: () => Linking.openURL('mailto:support@dewana.com'),
        },
        {
            icon: 'call-outline',
            label: '+91 98765 43210',
            action: () => Linking.openURL('tel:+919876543210'),
        },
        {
            icon: 'location-outline',
            label: 'Bangalore, India',
            action: () => { },
        },
    ];

    const handleSubmit = () => {
        if (!name || !email || !message) {
            Alert.alert('Missing Fields', 'Please fill in all required fields.');
            return;
        }

        setSending(true);

        // Simulate sending
        setTimeout(() => {
            setSending(false);
            Alert.alert(
                'Message Sent!',
                "Thank you for reaching out. We'll get back to you soon.",
                [{
                    text: 'OK', onPress: () => {
                        setName('');
                        setEmail('');
                        setSubject('');
                        setMessage('');
                    }
                }]
            );
        }, 1500);
    };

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
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Contact Us</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Contact Info Card */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Get in Touch</Text>
                    <Text style={[styles.cardDescription, { color: theme.textSecondary }]}>
                        Have questions, feedback, or need help with your event? We'd love to hear from you.
                    </Text>

                    <View style={styles.contactList}>
                        {contactInfo.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.contactItem}
                                onPress={item.action}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.contactIcon, { backgroundColor: colors.brandOrange + '15' }]}>
                                    <Ionicons name={item.icon as any} size={20} color={colors.brandOrange} />
                                </View>
                                <Text style={[styles.contactLabel, { color: theme.textPrimary }]}>
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Contact Form Card */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Send a Message</Text>

                    <View style={styles.formRow}>
                        <View style={[styles.inputHalf, { marginRight: spacing.sm }]}>
                            <TextInput
                                style={[styles.input, {
                                    backgroundColor: theme.bgSecondary,
                                    borderColor: theme.border,
                                    color: theme.textPrimary,
                                }]}
                                placeholder="Name"
                                placeholderTextColor={theme.textTertiary}
                                value={name}
                                onChangeText={setName}
                            />
                        </View>
                        <View style={[styles.inputHalf, { marginLeft: spacing.sm }]}>
                            <TextInput
                                style={[styles.input, {
                                    backgroundColor: theme.bgSecondary,
                                    borderColor: theme.border,
                                    color: theme.textPrimary,
                                }]}
                                placeholder="Email"
                                placeholderTextColor={theme.textTertiary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />
                        </View>
                    </View>

                    <TextInput
                        style={[styles.input, {
                            backgroundColor: theme.bgSecondary,
                            borderColor: theme.border,
                            color: theme.textPrimary,
                        }]}
                        placeholder="Subject"
                        placeholderTextColor={theme.textTertiary}
                        value={subject}
                        onChangeText={setSubject}
                    />

                    <TextInput
                        style={[styles.input, styles.textArea, {
                            backgroundColor: theme.bgSecondary,
                            borderColor: theme.border,
                            color: theme.textPrimary,
                        }]}
                        placeholder="Message"
                        placeholderTextColor={theme.textTertiary}
                        multiline
                        numberOfLines={5}
                        textAlignVertical="top"
                        value={message}
                        onChangeText={setMessage}
                    />

                    <TouchableOpacity
                        style={[styles.submitButton, sending && styles.submitButtonDisabled]}
                        onPress={handleSubmit}
                        disabled={sending}
                    >
                        <Text style={styles.submitButtonText}>
                            {sending ? 'Sending...' : 'Send Message'}
                        </Text>
                        {!sending && (
                            <Ionicons name="send" size={18} color="#FFFFFF" style={{ marginLeft: spacing.sm }} />
                        )}
                    </TouchableOpacity>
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
    card: {
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
        marginBottom: spacing.lg,
        borderWidth: 1,
    },
    cardTitle: {
        fontSize: fontSize.xl,
        fontWeight: '600',
        marginBottom: spacing.sm,
    },
    cardDescription: {
        fontSize: fontSize.base,
        lineHeight: 22,
        marginBottom: spacing.xl,
    },
    contactList: {
        gap: spacing.lg,
    },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    contactIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    contactLabel: {
        fontSize: fontSize.base,
        fontWeight: '500',
    },
    formRow: {
        flexDirection: 'row',
        marginBottom: spacing.md,
    },
    inputHalf: {
        flex: 1,
    },
    input: {
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        fontSize: fontSize.base,
        marginBottom: spacing.md,
    },
    textArea: {
        minHeight: 120,
        paddingTop: spacing.md,
    },
    submitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.brandOrange,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing.lg,
        marginTop: spacing.sm,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontSize: fontSize.base,
        fontWeight: '600',
    },
});

export default ContactScreen;
