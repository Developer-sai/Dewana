// Splash Screen with Dewana Branding
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../lib/theme';

interface SplashScreenProps {
    onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;

    useEffect(() => {
        // Entrance animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();

        // Auto-navigate after delay
        const timer = setTimeout(() => {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start(() => {
                onFinish();
            });
        }, 2000);

        return () => clearTimeout(timer);
    }, [fadeAnim, scaleAnim, onFinish]);

    return (
        <View style={styles.container}>
            {/* Background with gradient blobs */}
            <View style={styles.background}>
                <View style={[styles.blob, styles.blobOrange]} />
                <View style={[styles.blob, styles.blobMagenta]} />
            </View>

            {/* Content */}
            <Animated.View
                style={[
                    styles.content,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }],
                    },
                ]}
            >
                {/* Logo Container */}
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

                {/* Brand Name */}
                <Text style={styles.brandName}>Dewana</Text>

                {/* Tagline */}
                <Text style={styles.tagline}>Technology meets Tradition</Text>
            </Animated.View>

            {/* Bottom decoration */}
            <View style={styles.bottomDecoration}>
                <LinearGradient
                    colors={[colors.brandOrange, colors.brandMagenta]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientLine}
                />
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
        width: 400,
        height: 400,
        backgroundColor: colors.brandOrange,
        opacity: 0.15,
        top: -100,
        right: -100,
    },
    blobMagenta: {
        width: 350,
        height: 350,
        backgroundColor: colors.brandMagenta,
        opacity: 0.12,
        bottom: -50,
        left: -100,
    },
    content: {
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: 24,
    },
    logoGradient: {
        width: 100,
        height: 100,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.brandOrange,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 10,
    },
    logoText: {
        fontSize: 48,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    brandName: {
        fontSize: 42,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 1,
    },
    tagline: {
        fontSize: 16,
        color: '#868690',
        marginTop: 8,
        fontStyle: 'italic',
    },
    bottomDecoration: {
        position: 'absolute',
        bottom: 60,
        alignItems: 'center',
    },
    gradientLine: {
        width: 80,
        height: 4,
        borderRadius: 2,
    },
});

export default SplashScreen;
