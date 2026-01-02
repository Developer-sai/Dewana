// About Screen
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
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

export function AboutScreen() {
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
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>About</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Title */}
                <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
                    About Dewana
                </Text>
                <Text style={[styles.pageSubtitle, { color: theme.textSecondary }]}>
                    Reimagining how we celebrate life's special moments.
                </Text>

                {/* Content Card */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.paragraph, { color: theme.textPrimary }]}>
                        Dewana is your digital companion for creating stunning, personalized event invitations.
                        Whether it's a wedding, birthday, or a casual get-together, we believe every event
                        deserves a beautiful beginning.
                    </Text>

                    <Text style={[styles.paragraph, { color: theme.textPrimary }]}>
                        Our mission is to replace clunky, outdated invitation methods with a seamless,
                        mobile-first experience that delights both hosts and guests.
                    </Text>

                    <Text style={[styles.paragraph, { color: theme.textPrimary }]}>
                        Founded with love and a passion for design, Dewana brings the elegance of traditional
                        invitations to the digital age, blending technology with tradition.
                    </Text>
                </View>

                {/* Features Highlight */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                        What We Offer
                    </Text>

                    {[
                        { icon: 'sparkles-outline', title: 'Beautiful Templates', desc: 'Stunning designs for every celebration' },
                        { icon: 'qr-code-outline', title: 'QR Code Invites', desc: 'Easy sharing with scannable codes' },
                        { icon: 'people-outline', title: 'RSVP Tracking', desc: 'Track guest responses effortlessly' },
                        { icon: 'calendar-outline', title: 'Multi-Event Support', desc: 'Add sub-events like Haldi, Sangeet' },
                        { icon: 'location-outline', title: 'Venue Integration', desc: 'Google Maps for easy navigation' },
                        { icon: 'share-social-outline', title: 'Easy Sharing', desc: 'Share via WhatsApp or direct link' },
                    ].map((feature, index) => (
                        <View key={index} style={styles.featureItem}>
                            <View style={[styles.featureIcon, { backgroundColor: colors.brandOrange + '15' }]}>
                                <Ionicons name={feature.icon as any} size={20} color={colors.brandOrange} />
                            </View>
                            <View style={styles.featureText}>
                                <Text style={[styles.featureTitle, { color: theme.textPrimary }]}>{feature.title}</Text>
                                <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>{feature.desc}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Brand */}
                <View style={styles.brandSection}>
                    <Text style={styles.brandName}>Dewana</Text>
                    <Text style={[styles.brandTagline, { color: theme.textTertiary }]}>
                        Technology meets Tradition
                    </Text>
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
        marginBottom: spacing.sm,
    },
    pageSubtitle: {
        fontSize: fontSize.lg,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    card: {
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
        marginBottom: spacing.lg,
        borderWidth: 1,
    },
    paragraph: {
        fontSize: fontSize.base,
        lineHeight: 26,
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        fontSize: fontSize.xl,
        fontWeight: '600',
        marginBottom: spacing.lg,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    featureIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    featureText: {
        flex: 1,
    },
    featureTitle: {
        fontSize: fontSize.base,
        fontWeight: '600',
    },
    featureDesc: {
        fontSize: fontSize.sm,
        marginTop: 2,
    },
    brandSection: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
    },
    brandName: {
        fontSize: fontSize['2xl'],
        fontWeight: '700',
        color: colors.brandOrange,
    },
    brandTagline: {
        fontSize: fontSize.sm,
        fontStyle: 'italic',
        marginTop: 4,
    },
});

export default AboutScreen;
