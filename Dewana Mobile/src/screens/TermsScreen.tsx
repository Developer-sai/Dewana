// Terms & Conditions Screen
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

interface TermsSection {
    title: string;
    content: string;
}

const termsData: TermsSection[] = [
    {
        title: '1. Introduction',
        content: 'Welcome to Dewana. By using our website and services, you agree to these terms and conditions. If you do not agree to these terms, please do not use our services.',
    },
    {
        title: '2. Use of Service',
        content: 'You agree to use Dewana only for lawful purposes and in accordance with these Terms. You are prohibited from using the site to solicit others to perform or participate in any unlawful acts.',
    },
    {
        title: '3. User Accounts',
        content: 'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized access.',
    },
    {
        title: '4. Content',
        content: 'You retain ownership of the content you upload (images, text, event details), but grant us a license to display, reproduce, and distribute it for the purpose of providing the service (e.g., showing your invite to guests).',
    },
    {
        title: '5. Privacy',
        content: 'Your use of Dewana is also governed by our Privacy Policy. We respect your privacy and process your personal data in accordance with applicable laws.',
    },
    {
        title: '6. Termination',
        content: 'We reserve the right to terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.',
    },
];

export function TermsScreen() {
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
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Terms & Conditions</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    {termsData.map((section, index) => (
                        <View key={index} style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                                {section.title}
                            </Text>
                            <Text style={[styles.sectionContent, { color: theme.textSecondary }]}>
                                {section.content}
                            </Text>
                        </View>
                    ))}
                </View>

                <Text style={[styles.lastUpdated, { color: theme.textTertiary }]}>
                    Last updated: January 2026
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
    lastUpdated: {
        textAlign: 'center',
        fontSize: fontSize.sm,
        marginTop: spacing.xl,
    },
});

export default TermsScreen;
