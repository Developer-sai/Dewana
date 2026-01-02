// Loading Spinner Component
import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface LoadingSpinnerProps {
    size?: 'small' | 'large';
    message?: string;
    fullScreen?: boolean;
}

export function LoadingSpinner({ size = 'large', message, fullScreen = false }: LoadingSpinnerProps) {
    const { theme, colors } = useTheme();

    if (fullScreen) {
        return (
            <View style={[styles.fullScreen, { backgroundColor: theme.bgPrimary }]}>
                <ActivityIndicator size={size} color={colors.brandOrange} />
                {message && (
                    <Text style={[styles.message, { color: theme.textSecondary }]}>
                        {message}
                    </Text>
                )}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ActivityIndicator size={size} color={colors.brandOrange} />
            {message && (
                <Text style={[styles.message, { color: theme.textSecondary }]}>
                    {message}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullScreen: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    message: {
        marginTop: 12,
        fontSize: 14,
    },
});

export default LoadingSpinner;
