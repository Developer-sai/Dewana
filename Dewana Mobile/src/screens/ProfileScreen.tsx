// Profile Screen
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';
import type { Profile } from '../types';

export function ProfileScreen() {
    const navigation = useNavigation();
    const { user, signOut } = useAuth();
    const { theme } = useTheme();

    const [saving, setSaving] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            if (!user) return;

            const { data } = await supabase
                .from('profiles')
                .select('first_name, last_name, name')
                .eq('user_id', user.id)
                .single();

            if (data) {
                setFirstName(data.first_name || data.name?.split(' ')[0] || '');
                setLastName(data.last_name || data.name?.split(' ').slice(1).join(' ') || '');
            } else {
                setFirstName(user.user_metadata?.full_name?.split(' ')[0] || '');
                setLastName(user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || '');
            }
        };

        fetchProfile();
    }, [user]);

    const handleSave = async () => {
        if (!user) return;
        setSaving(true);

        try {
            const fullName = `${firstName} ${lastName}`.trim();

            const { error } = await supabase.from('profiles').upsert({
                user_id: user.id,
                first_name: firstName,
                last_name: lastName,
                name: fullName,
                updated_at: new Date().toISOString(),
            }, { onConflict: 'user_id' });

            if (error) throw error;

            await supabase.auth.updateUser({ data: { name: fullName, full_name: fullName } });

            Alert.alert('Success', 'Profile updated successfully!');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    const handleSignOut = async () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        await signOut();
                    },
                },
            ]
        );
    };

    const getInitials = () => {
        return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
    };

    const joinDate = user
        ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : '';

    const quickLinks = [
        { label: 'Home', icon: 'home-outline', screen: 'Dashboard' },
        { label: 'About', icon: 'information-circle-outline', screen: 'About' },
        { label: 'FAQ', icon: 'help-circle-outline', screen: 'FAQ' },
        { label: 'Contact Us', icon: 'call-outline', screen: 'Contact' },
        { label: 'Terms & Conditions', icon: 'document-text-outline', screen: 'Terms' },
        { label: 'Privacy Policy', icon: 'shield-checkmark-outline', screen: 'Privacy' },
    ];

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
                <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Account Settings</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Profile Card */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    {/* Avatar Section */}
                    <View style={styles.avatarSection}>
                        <View style={[styles.avatar, { backgroundColor: colors.brandOrange + '20' }]}>
                            {user?.user_metadata?.avatar_url ? (
                                <Image source={{ uri: user.user_metadata.avatar_url }} style={styles.avatarImage} />
                            ) : (
                                <Text style={[styles.avatarText, { color: colors.brandOrange }]}>{getInitials()}</Text>
                            )}
                        </View>
                        <View style={styles.userInfo}>
                            <Text style={[styles.displayName, { color: theme.textPrimary }]}>
                                {firstName} {lastName}
                            </Text>
                            <Text style={[styles.email, { color: theme.textSecondary }]} numberOfLines={1}>
                                {user?.email}
                            </Text>
                            <View style={[styles.memberBadge, { backgroundColor: colors.brandOrange + '15' }]}>
                                <Text style={[styles.memberText, { color: colors.brandOrange }]}>
                                    Member since {joinDate}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Form Fields */}
                    <View style={styles.formSection}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: theme.textSecondary }]}>First Name</Text>
                            <View style={[styles.inputContainer, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
                                <Ionicons name="person-outline" size={18} color={theme.textTertiary} />
                                <TextInput
                                    style={[styles.input, { color: theme.textPrimary }]}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder="Enter first name"
                                    placeholderTextColor={theme.textTertiary}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: theme.textSecondary }]}>Last Name</Text>
                            <View style={[styles.inputContainer, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
                                <Ionicons name="person-outline" size={18} color={theme.textTertiary} />
                                <TextInput
                                    style={[styles.input, { color: theme.textPrimary }]}
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder="Enter last name"
                                    placeholderTextColor={theme.textTertiary}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Save Button */}
                    <TouchableOpacity
                        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                        onPress={handleSave}
                        disabled={saving}
                    >
                        <Text style={styles.saveButtonText}>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Quick Links Card */}
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                    <View style={styles.brandSection}>
                        <Text style={styles.brandName}>Dewana</Text>
                        <Text style={[styles.brandTagline, { color: theme.textTertiary }]}>
                            Technology meets Tradition
                        </Text>
                    </View>

                    <View style={styles.linksSection}>
                        {quickLinks.map((link, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.linkItem}
                                onPress={() => (navigation as any).navigate(link.screen)}
                            >
                                <View style={styles.linkLeft}>
                                    <Ionicons name={link.icon as any} size={18} color={theme.textSecondary} />
                                    <Text style={[styles.linkText, { color: theme.textPrimary }]}>{link.label}</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color={theme.textTertiary} />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Sign Out Button */}
                <TouchableOpacity
                    style={[styles.signOutButton, { borderColor: colors.error + '40' }]}
                    onPress={handleSignOut}
                >
                    <Ionicons name="log-out-outline" size={20} color={colors.error} />
                    <Text style={[styles.signOutText, { color: colors.error }]}>Sign Out</Text>
                </TouchableOpacity>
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
    avatarSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: 72,
        height: 72,
        borderRadius: 36,
    },
    avatarText: {
        fontSize: fontSize['2xl'],
        fontWeight: '600',
    },
    userInfo: {
        flex: 1,
        marginLeft: spacing.lg,
    },
    displayName: {
        fontSize: fontSize.xl,
        fontWeight: '600',
    },
    email: {
        fontSize: fontSize.sm,
        marginTop: 2,
    },
    memberBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
        marginTop: spacing.sm,
    },
    memberText: {
        fontSize: fontSize.xs,
        fontWeight: '500',
    },
    formSection: {
        marginBottom: spacing.lg,
    },
    inputGroup: {
        marginBottom: spacing.lg,
    },
    label: {
        fontSize: fontSize.sm,
        fontWeight: '500',
        marginBottom: spacing.sm,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        height: 48,
    },
    input: {
        flex: 1,
        marginLeft: spacing.sm,
        fontSize: fontSize.base,
    },
    saveButton: {
        backgroundColor: colors.brandOrange,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: fontSize.base,
        fontWeight: '600',
    },
    brandSection: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    brandName: {
        fontSize: fontSize['2xl'],
        fontWeight: '700',
        color: colors.brandOrange,
    },
    brandTagline: {
        fontSize: fontSize.sm,
        fontStyle: 'italic',
        marginTop: 2,
    },
    linksSection: {},
    linkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
    },
    linkLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    linkText: {
        fontSize: fontSize.base,
        marginLeft: spacing.md,
    },
    signOutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing.md,
    },
    signOutText: {
        fontSize: fontSize.base,
        fontWeight: '500',
        marginLeft: spacing.sm,
    },
});

export default ProfileScreen;
