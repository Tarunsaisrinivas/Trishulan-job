
import { useState, useEffect } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import { validateEmail } from '../../utils/emailValidation';
import { signInUser } from '../../services/auth';
import { useAppTheme } from '@/themes/ThemeProvider';

export default function SignInScreen() {
    const { theme } = useAppTheme();
    const colors = theme.colors;

    const { category } = useLocalSearchParams<{
        category?: string;
    }>();

    const selectedCategory =
        category === 'company' ? 'Company' : 'Job Seeker';

    const userCategory =
        category === 'company' ? 'company' : 'job_seeker';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    // Validate after 300ms
    useEffect(() => {
        const timer = setTimeout(() => {
            setEmailError(
                email ? validateEmail(email) : ''
            );

            setPasswordError(
                !password
                    ? ''
                    : password.length < 8
                        ? 'Password must contain at least 8 characters'
                        : ''
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [email, password]);

    const handleSignIn = async () => {
        const emailValidation = validateEmail(email);

        const passwordValidation = !password
            ? 'Password is required'
            : password.length < 8
                ? 'Password must contain at least 8 characters'
                : '';

        setEmailError(emailValidation);
        setPasswordError(passwordValidation);

        if (emailValidation || passwordValidation) return;

        try {
            setSubmitError('');
            setLoading(true);

            const user = await signInUser(
                email,
                password,
                userCategory
            );

            // First-time login: open onboarding
            if (!user.profileCompleted) {
                router.replace(user.category === 'company'
                    ? '/(onboarding)/company-profile'
                    : '/(onboarding)/candidate-profile');
                return;
            }
            router.replace(user.category === 'company'
                ? '/(dashboard)/company'
                : '/(candidate-tabs)/home');
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : 'Unable to sign in. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: colors.background }}
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            {/* Logo */}
            <View style={styles.header}>
                <View style={[
                    styles.logo,
                    { backgroundColor: colors.primary },
                ]}>
                    <Feather name="layers" size={30} color="#fff" />
                </View>

                <Text style={[styles.brand, { color: colors.text }]}>
                    TRISHULAN
                </Text>
            </View>

            {/* Category */}
            <View style={[
                styles.category,
                { backgroundColor: colors.primaryBackground },
            ]}>
                <Feather
                    name={userCategory === 'company' ? 'briefcase' : 'user'}
                    size={17}
                    color={colors.primary}
                />

                <Text style={{
                    color: colors.primary,
                    fontWeight: '700',
                }}>
                    {selectedCategory}
                </Text>

                <TouchableOpacity
                    onPress={() => router.replace('/')}
                    disabled={loading}
                >
                    <Text style={{
                        color: colors.primary,
                        fontSize: 12,
                    }}>
                        Change
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Heading */}
            <Text style={[styles.title, { color: colors.text }]}>
                Welcome back!
            </Text>

            <Text style={[
                styles.subtitle,
                { color: colors.textSecondary },
            ]}>
                Sign in to your {selectedCategory.toLowerCase()} account.
            </Text>

            {/* Email */}
            <Text style={[styles.label, { color: colors.text }]}>
                {userCategory === 'company'
                    ? 'Company email address'
                    : 'Email address'}
            </Text>

            <View style={[
                styles.inputContainer,
                {
                    backgroundColor: colors.inputBackground,
                    borderColor: emailError
                        ? colors.error
                        : colors.border,
                },
            ]}>
                <Feather
                    name="mail"
                    size={19}
                    color={colors.textMuted}
                />

                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={
                        userCategory === 'company'
                            ? 'Enter your company email'
                            : 'Enter your email'
                    }
                    placeholderTextColor={colors.textMuted}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                />
            </View>

            {emailError !== '' && (
                <Text style={[
                    styles.error,
                    { color: colors.error },
                ]}>
                    {emailError}
                </Text>
            )}

            {/* Password heading */}
            <View style={styles.passwordHeader}>
                <Text style={[styles.label, { color: colors.text }]}>
                    Password
                </Text>

                <TouchableOpacity
                    onPress={() => {
                        Alert.alert(
                            'Forgot Password',
                            'Password recovery will be available after authentication setup.'
                        );
                    }}
                >
                    <Text style={{
                        color: colors.primary,
                        fontWeight: '600',
                    }}>
                        Forgot password?
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Password */}
            <View style={[
                styles.inputContainer,
                {
                    backgroundColor: colors.inputBackground,
                    borderColor: passwordError
                        ? colors.error
                        : colors.border,
                },
            ]}>
                <Feather
                    name="lock"
                    size={19}
                    color={colors.textMuted}
                />

                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textMuted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    editable={!loading}
                />

                <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={10}
                >
                    <Feather
                        name={showPassword ? 'eye' : 'eye-off'}
                        size={20}
                        color={colors.textMuted}
                    />
                </TouchableOpacity>
            </View>

            {passwordError !== '' && (
                <Text style={[
                    styles.error,
                    { color: colors.error },
                ]}>
                    {passwordError}
                </Text>
            )}

            {/* Sign In */}
            {!!submitError && (
                <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>
                    {submitError}
                </Text>
            )}
            <TouchableOpacity
                style={[
                    styles.button,
                    {
                        backgroundColor: colors.primary,
                        opacity: loading ? 0.7 : 1,
                    },
                ]}
                onPress={handleSignIn}
                disabled={loading}
                activeOpacity={0.8}
            >
                <Text style={styles.buttonText}>
                    {loading ? 'Signing In...' : 'Sign In'}
                </Text>

                {!loading && (
                    <Feather
                        name="arrow-right"
                        size={19}
                        color="#fff"
                    />
                )}
            </TouchableOpacity>

            {/* Sign Up */}
            <View style={styles.footer}>
                <Text style={{ color: colors.textSecondary }}>
                    Don&apos;t have an account?{' '}
                </Text>

                <TouchableOpacity
                    onPress={() => router.push({
                        pathname: '/(auth)/sign-up',
                        params: { category: userCategory },
                    })}
                    disabled={loading}
                >
                    <Text style={{
                        color: colors.primary,
                        fontWeight: '700',
                    }}>
                        Sign Up
                    </Text>
                </TouchableOpacity>
            </View>

            <Text style={[
                styles.copyright,
                { color: colors.textMuted },
            ]}>
                © 2026 Trishulan. All rights reserved.
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        paddingHorizontal: 26,
        paddingTop: 55,
        paddingBottom: 30,
    },

    header: {
        alignItems: 'center',
        marginBottom: 40,
    },

    logo: {
        width: 65,
        height: 65,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },

    brand: {
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 2,
    },

    category: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderRadius: 20,
        gap: 8,
        marginBottom: 25,
    },

    title: {
        fontSize: 30,
        fontWeight: '800',
        marginBottom: 9,
    },

    subtitle: {
        fontSize: 15,
        marginBottom: 32,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
    },

    inputContainer: {
        height: 56,
        borderWidth: 1,
        borderRadius: 13,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 5,
    },

    input: {
        flex: 1,
        height: '100%',
        fontSize: 15,
    },

    passwordHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 22,
    },

    error: {
        fontSize: 12,
        marginTop: 5,
        marginBottom: 10,
    },

    button: {
        height: 56,
        borderRadius: 13,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginTop: 25,
    },

    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 30,
    },

    copyright: {
        marginTop: 'auto',
        paddingTop: 50,
        textAlign: 'center',
        fontSize: 12,
    },
});
