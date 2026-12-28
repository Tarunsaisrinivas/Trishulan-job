
import { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Images } from '@/constants/images';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppTheme } from '@/themes/ThemeProvider';


export default function WelcomeScreen() {
  const { theme } = useAppTheme();
  const colors = theme.colors;

  const [category, setCategory] = useState<'job_seeker' | 'company' | null>(null);

  const continueToSignIn = () => {
    if (!category) return;

    router.push({
      pathname: '/(auth)/sign-in',
      params: { category },
    });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Logo */}
      <View style={styles.header}>
        <Image
          source={Images.logo}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={[styles.brand, { color: colors.text }]}>
          TRISHULAN
        </Text>

        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          Your Career. Your Future.
        </Text>
      </View>

      {/* Category Selection */}
      <View style={styles.selection}>
        <Text style={[styles.title, { color: colors.text }]}>
          Continue as
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Choose how you want to use Trishulan.
        </Text>

        {/* Job Seeker */}
        <TouchableOpacity
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: category === 'job_seeker'
                ? colors.primary
                : colors.border,
              borderWidth: category === 'job_seeker' ? 2 : 1,
            },
          ]}
          onPress={() => setCategory('job_seeker')}
          activeOpacity={0.8}
        >
          <View style={[
            styles.cardIcon,
            { backgroundColor: colors.primaryBackground },
          ]}>
            <Image
              source={Images.jobSeeker}
              style={styles.categoryImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: colors.primary }]}>
              JOB SEEKERS
            </Text>

            <Text style={[styles.cardDescription, { color: colors.text }]}>
              Discover opportunities and find your dream job.
            </Text>
          </View>

          {category === 'job_seeker' && (
            <Feather
              name="check-circle"
              size={22}
              color={colors.primary}
            />
          )}
        </TouchableOpacity>

        {/* Company */}
        <TouchableOpacity
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: category === 'company'
                ? colors.primary
                : colors.border,
              borderWidth: category === 'company' ? 2 : 1,
            },
          ]}
          onPress={() => setCategory('company')}
          activeOpacity={0.8}
        >
          <View style={[
            styles.cardIcon,
            { backgroundColor: colors.primaryBackground },
          ]}>
            <Image
              source={Images.company}
              style={styles.categoryImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: colors.primary }]}>
              COMPANY
            </Text>

            <Text style={[styles.cardDescription, { color: colors.text }]}>
              Find talented candidates and manage recruitment.
            </Text>
          </View>

          {category === 'company' && (
            <Feather
              name="check-circle"
              size={22}
              color={colors.primary}
            />
          )}
        </TouchableOpacity>

        {/* Continue */}
        <TouchableOpacity
          style={[
            styles.button,
            {
              backgroundColor: colors.primary,
              opacity: category ? 1 : 0.5,
            },
          ]}
          onPress={continueToSignIn}
          disabled={!category}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Continue</Text>
          <Feather name="arrow-right" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={[styles.footer, { color: colors.textMuted }]}>
        © 2026 Trishulan. All rights reserved.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 75,
    paddingBottom: 30,
  },

  header: {
    alignItems: 'center',
    marginBottom: 85,
  },

  logo: {
    width: 115,
    height: 115,
    marginBottom: 15,
  },

  brand: {
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: 1,
  },

  tagline: {
    fontSize: 14,
    marginTop: 7,
  },

  selection: {
    marginTop: 'auto',
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    marginBottom: 25,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 17,
    borderRadius: 22,
    marginBottom: 20,
    gap: 15,
    minHeight: 115,
  },

  cardIcon: {
    width: 65,
    height: 65,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },

  categoryImage: {
    width: 45,
    height: 45,
  },

  cardContent: {
    flex: 1,
    gap: 8,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
  },

  cardDescription: {
    fontSize: 13,
    lineHeight: 20,
  },

  button: {
    height: 55,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  footer: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 35,
  },
});
