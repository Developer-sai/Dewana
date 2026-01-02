// Privacy Policy Screen
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius, fontSize } from '../lib/theme';

interface PrivacySection {
    title: string;
    content: string;
    list?: string[];
}

const privacyData: PrivacySection[] = [
    {
        title: '1. Information We Collect',
        content: 'At Dewana, we collect information to provide better services to our users. This includes:',
        list: [
            'Account Information: When you sign in with Google, we collect your name, email address, and profile picture.',
            'Event Content: Information you provide when creating events, including titles, descriptions, dates, locations, and images.',
            'Usage Data: Information about how you interact with our service, such as views on your event invites.',
        ],
    },
    {
        title: '2. How We Use Information',
        content: 'We use the collected information to:',
        list: [
            'Provide, maintain, and improve our services.',
            'Personalize your experience (e.g., displaying your profile).',
            'Send service-related notifications and updates.',
            'Ensure security and prevent fraud.',
        ],
    },
    {
        title: '3. Information Sharing',
        content: 'We do not sell your personal information. We share information only in the following cases:',
        list: [
            'With Your Consent: When you share an event invite link, the event details are visible to anyone with the link.',
            'Service Providers: We use third-party services like Supabase and Firebase for database, authentication, and notifications.',
            'Legal Requirements: If required by law or to protect our rights.',
        ],
    },
    {
        title: '4. Your Data Rights',
        content: 'You have the right to access, update, or delete your personal information at any time. You can manage your profile settings or delete your events directly through the dashboard. If you wish to delete your entire account, please contact us.',
    },
    {
        title: '5. Security',
        content: 'We use industry-standard security measures to protect your data. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.',
    },
    {
        title: '6. Changes to This Policy',
        content: 'We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.',
    },
];

export function PrivacyScreen() {
    const navigation = useNavigation();
    const { theme } = useTheme();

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
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Privacy Policy</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    {privacyData.map((section, index) => (
                        <View key={index} style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                                {section.title}
                            </Text>
                            <Text style={[styles.sectionContent, { color: theme.textSecondary }]}>
                                {section.content}
                            </Text>
                            {section.list && (
                                <View style={styles.listContainer}>
                                    {section.list.map((item, i) => (
                                        <View key={i} style={styles.listItem}>
                                            <Text style={[styles.bullet, { color: theme.textTertiary }]}>•</Text>
                                            <Text style={[styles.listText, { color: theme.textSecondary }]}>{item}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    ))}
                </View>

                <Text style={[styles.lastUpdated, { color: theme.textTertiary }]}>
                    Last Updated: January 2, 2026
                </Text>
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
        fontSize: fontSize.xl,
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
        borderWidth: 1,
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: fontSize.lg,
        fontWeight: '600',
        marginBottom: spacing.sm,
    },
    sectionContent: {
        fontSize: fontSize.base,
        lineHeight: 24,
    },
    listContainer: {
        marginTop: spacing.md,
        paddingLeft: spacing.sm,
    },
    listItem: {
        flexDirection: 'row',
        marginBottom: spacing.sm,
    },
    bullet: {
        fontSize: fontSize.base,
        marginRight: spacing.sm,
    },
    listText: {
        flex: 1,
        fontSize: fontSize.base,
        lineHeight: 22,
    },
    lastUpdated: {
        textAlign: 'center',
        fontSize: fontSize.sm,
        fontStyle: 'italic',
        marginTop: spacing.xl,
    },
});

export default PrivacyScreen;
