// Login Screen with Google OAuth
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { colors, spacing, borderRadius, fontSize } from '../lib/theme';

export function LoginScreen() {
    const { signInWithGoogle } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleGoogleSignIn = async () => {
        setLoading(true);
        try {
            await signInWithGoogle();
        } catch (error: any) {
            Alert.alert(
                'Authentication Failed',
                error.message || 'Could not sign in with Google. Please try again.',
                [{ text: 'OK' }]
            );
        } finally {
            setLoading(false);
        }
    };

    const openLink = (url: string) => {
        Linking.openURL(url);
    };

    return (
        <View style={styles.container}>
            {/* Background */}
            <View style={styles.background}>
                <LinearGradient
                    colors={['rgba(255,122,61,0.15)', 'transparent', 'rgba(216,30,91,0.1)']}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                />
                <View style={[styles.blob, styles.blobOrange]} />
                <View style={[styles.blob, styles.blobMagenta]} />
            </View>

            {/* Content Card */}
            <View style={styles.card}>
                {/* Logo */}
                <View style={styles.logoContainer}>
                    <LinearGradient
                        colors={[colors.brandOrange, colors.brandMagenta]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.logoGradient}
                    >
                        <Text style={styles.logoText}>D</Text>
                    </LinearGradient>
                </View>

                {/* Title */}
                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.subtitle}>
                    Sign in to manage your events and RSVPs.
                </Text>

                {/* Google Sign In Button */}
                <TouchableOpacity
                    style={styles.googleButton}
                    onPress={handleGoogleSignIn}
                    disabled={loading}
                    activeOpacity={0.8}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color={colors.brandOrange} />
                    ) : (
                        <View style={styles.googleIconContainer}>
                            <Ionicons name="logo-google" size={20} color="#4285F4" />
                        </View>
                    )}
                    <Text style={styles.googleButtonText}>
                        {loading ? 'Connecting...' : 'Continue with Google'}
                    </Text>
                </TouchableOpacity>

                {/* Terms & Privacy */}
                <View style={styles.termsContainer}>
                    <Text style={styles.termsText}>
                        By clicking continue, you agree to our{' '}
                    </Text>
                    <TouchableOpacity onPress={() => openLink('https://dewana.com/terms')}>
                        <Text style={styles.termsLink}>Terms of Service</Text>
                    </TouchableOpacity>
                    <Text style={styles.termsText}> and </Text>
                    <TouchableOpacity onPress={() => openLink('https://dewana.com/privacy')}>
                        <Text style={styles.termsLink}>Privacy Policy</Text>
                    </TouchableOpacity>
                    <Text style={styles.termsText}>.</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#13141A',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
    },
    background: {
        ...StyleSheet.absoluteFillObject,
        overflow: 'hidden',
    },
    blob: {
        position: 'absolute',
        borderRadius: 300,
    },
    blobOrange: {
        width: 500,
        height: 500,
        backgroundColor: colors.brandOrange,
        opacity: 0.12,
        top: -150,
        right: -150,
    },
    blobMagenta: {
        width: 400,
        height: 400,
        backgroundColor: colors.brandMagenta,
        opacity: 0.1,
        bottom: -100,
        left: -150,
    },
    card: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        borderRadius: borderRadius['2xl'],
        padding: spacing['3xl'],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: spacing['3xl'],
    },
    logoGradient: {
        width: 70,
        height: 70,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.brandOrange,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    logoText: {
        fontSize: 32,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    title: {
        fontSize: fontSize['3xl'],
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    subtitle: {
        fontSize: fontSize.base,
        color: '#868690',
        textAlign: 'center',
        marginBottom: spacing['3xl'],
        lineHeight: 22,
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: borderRadius.lg,
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        marginBottom: spacing.xl,
    },
    googleIconContainer: {
        marginRight: spacing.md,
    },
    googleButtonText: {
        fontSize: fontSize.base,
        fontWeight: '500',
        color: '#FFFFFF',
    },
    termsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
    },
    termsText: {
        fontSize: fontSize.xs,
        color: '#868690',
    },
    termsLink: {
        fontSize: fontSize.xs,
        color: colors.brandOrange,
        textDecorationLine: 'underline',
    },
});

export default LoginScreen;
