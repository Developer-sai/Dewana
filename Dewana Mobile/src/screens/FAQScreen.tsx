// FAQ Screen
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    LayoutAnimation,
    Platform,
    UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface FAQItem {
    question: string;
    answer: string;
}

const faqs: FAQItem[] = [
    {
        question: 'Is Dewana free to use?',
        answer: 'Yes! Creating events, sending invitations, and collecting RSVPs is completely free for all users.',
    },
    {
        question: 'Can I edit my event after publishing?',
        answer: 'Absolutely. You can update your event details, location, or schedule at any time from your dashboard, and guests will see the changes instantly.',
    },
    {
        question: 'How do guests RSVP?',
        answer: "Guests receive a link to your beautiful event page where they can enter their name, email, and guest count to confirm attendance. No login required for them!",
    },
    {
        question: 'Can I add multiple sub-events?',
        answer: 'Yes, perfectly suited for Indian weddings or multi-day conferences. You can add Haldi, Sangeet, Reception etc. as separate sub-events within the main invite.',
    },
    {
        question: 'Can I export my guest list?',
        answer: 'Currently, you can view your guest list on the dashboard. We are working on an export to Excel/CSV feature which will be available soon!',
    },
];

export function FAQScreen() {
    const navigation = useNavigation();
    const { theme } = useTheme();
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

    const toggleExpand = (index: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedIndex(expandedIndex === index ? null : index);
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
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Help & FAQ</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
                    Frequently Asked Questions
                </Text>

                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    {faqs.map((faq, index) => (
                        <View key={index}>
                            <TouchableOpacity
                                style={styles.faqItem}
                                onPress={() => toggleExpand(index)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.question, { color: theme.textPrimary }]}>
                                    {faq.question}
                                </Text>
                                <Ionicons
                                    name={expandedIndex === index ? 'chevron-up' : 'chevron-down'}
                                    size={20}
                                    color={expandedIndex === index ? colors.brandOrange : theme.textTertiary}
                                />
                            </TouchableOpacity>

                            {expandedIndex === index && (
                                <View style={styles.answerContainer}>
                                    <Text style={[styles.answer, { color: theme.textSecondary }]}>
                                        {faq.answer}
                                    </Text>
                                </View>
                            )}

                            {index < faqs.length - 1 && (
                                <View style={[styles.divider, { backgroundColor: theme.border }]} />
                            )}
                        </View>
                    ))}
                </View>

                {/* Contact CTA */}
                <View style={styles.ctaContainer}>
                    <Text style={[styles.ctaText, { color: theme.textSecondary }]}>
                        Still have questions?
                    </Text>
                    <TouchableOpacity
                        style={styles.ctaButton}
                        onPress={() => (navigation as any).navigate('Contact')}
                    >
                        <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.brandOrange} />
                        <Text style={styles.ctaButtonText}>Contact Us</Text>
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
    pageTitle: {
        fontSize: fontSize['3xl'],
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    card: {
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        borderWidth: 1,
    },
    faqItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
    },
    question: {
        flex: 1,
        fontSize: fontSize.base,
        fontWeight: '500',
        lineHeight: 22,
        marginRight: spacing.md,
    },
    answerContainer: {
        paddingBottom: spacing.md,
    },
    answer: {
        fontSize: fontSize.base,
        lineHeight: 24,
    },
    divider: {
        height: 1,
        marginVertical: spacing.sm,
    },
    ctaContainer: {
        alignItems: 'center',
        marginTop: spacing['3xl'],
    },
    ctaText: {
        fontSize: fontSize.base,
        marginBottom: spacing.md,
    },
    ctaButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.brandOrange,
    },
    ctaButtonText: {
        color: colors.brandOrange,
        fontSize: fontSize.base,
        fontWeight: '500',
        marginLeft: spacing.sm,
    },
});

export default FAQScreen;
