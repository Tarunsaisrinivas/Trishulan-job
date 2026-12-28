
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Stack } from 'expo-router';


import { initializeStorage } from '../services/storage';
import { ThemeProvider } from '@/themes/ThemeProvider';

function RootNavigation() {
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    initializeStorage()
      .then(() => {
        setStorageReady(true);
      })
      .catch(error => {
        console.error('Storage initialization failed:', error);

        setStorageError(
          error instanceof Error
            ? error.message
            : 'Unable to initialize local storage.'
        );
      });
  }, []);

  if (!storageReady) {
    return (
      <View style={styles.loading}>
        {storageError ? (
          <>
            <Text style={styles.errorTitle}>
              Storage initialization failed
            </Text>

            <Text style={styles.errorText}>
              {storageError}
            </Text>
          </>
        ) : (
          <>
            <ActivityIndicator
              size="large"
              color="#F97316"
            />

            <Text style={styles.loadingText}>
              Preparing Trishulan...
            </Text>
          </>
        )}
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: {
          backgroundColor: 'transparent',
        },
      }}
    >
      <Stack.Screen name="index" />

      <Stack.Screen name="(auth)" />

      <Stack.Screen name="(onboarding)" />
      <Stack.Screen
        name="(candidate-tabs)"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="(dashboard)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigation />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  loadingText: {
    fontSize: 15,
    color: '#666666',
    marginTop: 15,
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 10,
  },

  errorText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
});
