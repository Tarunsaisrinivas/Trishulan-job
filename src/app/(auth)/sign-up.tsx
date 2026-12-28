
import { useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import { registerUser } from '../../services/auth';
import { validateEmail } from '../../utils/emailValidation';
import { useAppTheme } from '@/themes/ThemeProvider';

export default function SignUpScreen() {
    const { theme } = useAppTheme();
    const colors = theme.colors;

    const { category } = useLocalSearchParams<{
        category?: string;
    }>();

    const userCategory =
        category === 'company' ? 'company' : 'job_seeker';

    const selectedCategory =
        userCategory === 'company' ? 'Company' : 'Job Seeker';

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const [errors, setErrors] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    // Live validation after 300ms
    useEffect(() => {
        const timer = setTimeout(() => {
            setErrors({
                name: !name.trim()
                    ? ''
                    : name.trim().length < 3
                        ? 'Name must contain at least 3 characters'
                        : '',

                email: email
                    ? validateEmail(email)
                    : '',

                password: !password
                    ? ''
                    : password.length < 8
                        ? 'Password must contain at least 8 characters'
                        : '',

                confirmPassword: !confirmPassword
                    ? ''
                    : password !== confirmPassword
                        ? 'Passwords do not match'
                        : '',
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [name, email, password, confirmPassword, userCategory]);

    const handleSignUp = async () => {
        const newErrors = {
            name: !name.trim()
                ? 'Name is required'
                : name.trim().length < 3
                    ? 'Name must contain at least 3 characters'
                    : '',

            email: validateEmail(email),

            password: !password
                ? 'Password is required'
                : password.length < 8
                    ? 'Password must contain at least 8 characters'
                    : '',

            confirmPassword: !confirmPassword
                ? 'Please confirm your password'
                : password !== confirmPassword
                    ? 'Passwords do not match'
                    : '',
        };

        setErrors(newErrors);

        if (Object.values(newErrors).some(Boolean)) {
            return;
        }

        try {
            setSubmitError('');
            setLoading(true);

            const user = await registerUser(
                name.trim(),
                email.trim().toLowerCase(),
                password,
                userCategory
            );

            router.replace({
                pathname: '/(auth)/sign-in',
                params: { category: user.category },
            });
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : 'Unable to create your account. Please try again.');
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
                Create account
            </Text>

            <Text style={[
                styles.subtitle,
                { color: colors.textSecondary },
            ]}>
                Create your {selectedCategory.toLowerCase()} account.
            </Text>

            {/* Full Name */}
            <Text style={[styles.label, { color: colors.text }]}>
                {userCategory === "company" ? "Company name" : "Full name"}
            </Text>

            <TextInput
                style={[
                    styles.input,
                    {
                        backgroundColor: colors.inputBackground,
                        borderColor: errors.name
                            ? colors.error
                            : colors.border,
                        color: colors.text,
                    },
                ]}
                placeholder={userCategory === "company" ? "Enter company name" : "Enter your full name"}
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                editable={!loading}
            />

            {errors.name !== '' && (
                <Text style={[
                    styles.error,
                    { color: colors.error },
                ]}>
                    {errors.name}
                </Text>
            )}

            {/* Email */}
            <Text style={[styles.label, { color: colors.text }]}>
                {userCategory === 'company'
                    ? 'Company email address'
                    : 'Email address'}
            </Text>

            <TextInput
                style={[
                    styles.input,
                    {
                        backgroundColor: colors.inputBackground,
                        borderColor: errors.email
                            ? colors.error
                            : colors.border,
                        color: colors.text,
                    },
                ]}
                placeholder={
                    userCategory === 'company'
                        ? 'Enter your official company email'
                        : 'Enter your email address'
                }
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
            />

            {errors.email !== '' && (
                <Text style={[
                    styles.error,
                    { color: colors.error },
                ]}>
                    {errors.email}
                </Text>
            )}

            {/* Password */}
            <Text style={[styles.label, { color: colors.text }]}>
                Password
            </Text>

            <View style={[
                styles.passwordContainer,
                {
                    backgroundColor: colors.inputBackground,
                    borderColor: errors.password
                        ? colors.error
                        : colors.border,
                },
            ]}>
                <TextInput
                    style={[styles.passwordInput, { color: colors.text }]}
                    placeholder="Create a password"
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

            {errors.password !== '' && (
                <Text style={[
                    styles.error,
                    { color: colors.error },
                ]}>
                    {errors.password}
                </Text>
            )}

            {/* Confirm Password */}
            <Text style={[styles.label, { color: colors.text }]}>
                Confirm password
            </Text>

            <View style={[
                styles.passwordContainer,
                {
                    backgroundColor: colors.inputBackground,
                    borderColor: errors.confirmPassword
                        ? colors.error
                        : colors.border,
                },
            ]}>
                <TextInput
                    style={[styles.passwordInput, { color: colors.text }]}
                    placeholder="Confirm your password"
                    placeholderTextColor={colors.textMuted}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    editable={!loading}
                />

                <TouchableOpacity
                    onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                    }
                    hitSlop={10}
                >
                    <Feather
                        name={showConfirmPassword ? 'eye' : 'eye-off'}
                        size={20}
                        color={colors.textMuted}
                    />
                </TouchableOpacity>
            </View>

            {errors.confirmPassword !== '' && (
                <Text style={[
                    styles.error,
                    { color: colors.error },
                ]}>
                    {errors.confirmPassword}
                </Text>
            )}

            {/* Create Account */}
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
                onPress={handleSignUp}
                disabled={loading}
                activeOpacity={0.8}
            >
                <Text style={styles.buttonText}>
                    {loading ? 'Creating Account...' : 'Create Account'}
                </Text>

                {!loading && (
                    <Feather
                        name="arrow-right"
                        size={19}
                        color="#fff"
                    />
                )}
            </TouchableOpacity>

            {/* Sign In */}
            <View style={styles.footer}>
                <Text style={{ color: colors.textSecondary }}>
                    Already have an account?{' '}
                </Text>

                <TouchableOpacity
                    onPress={() => router.replace({
                        pathname: '/(auth)/sign-in',
                        params: { category: userCategory },
                    })}
                    disabled={loading}
                >
                    <Text style={{
                        color: colors.primary,
                        fontWeight: '700',
                    }}>
                        Sign In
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
        paddingTop: 40,
        paddingBottom: 35,
    },

    header: {
        alignItems: 'center',
        marginBottom: 30,
    },

    logo: {
        width: 60,
        height: 60,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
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
        marginBottom: 22,
    },

    title: {
        fontSize: 29,
        fontWeight: '800',
        marginBottom: 8,
    },

    subtitle: {
        fontSize: 14,
        marginBottom: 25,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 9,
    },

    input: {
        height: 55,
        borderWidth: 1,
        borderRadius: 13,
        paddingHorizontal: 15,
        fontSize: 15,
        marginBottom: 5,
    },

    passwordContainer: {
        height: 55,
        borderWidth: 1,
        borderRadius: 13,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },

    passwordInput: {
        flex: 1,
        height: '100%',
        fontSize: 15,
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
        marginTop: 20,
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
        marginTop: 25,
    },

    copyright: {
        textAlign: 'center',
        fontSize: 12,
        marginTop: 35,
    },
});
