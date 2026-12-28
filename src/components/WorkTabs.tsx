
import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/themes/ThemeProvider';

export default function WorkTabs({ company = false }: { company?: boolean }) {
    const { theme } = useAppTheme();
    const colors = theme.colors;

    const activeColor = company ? '#087B66' : colors.primary;

    return (
        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarActiveTintColor: activeColor,
                tabBarInactiveTintColor: colors.textMuted,

                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopWidth: 0,
                    height: 72,
                    paddingTop: 8,
                    paddingBottom: 8,

                    elevation: 12,
                    shadowColor: '#000',
                    shadowOffset: {
                        width: 0,
                        height: -3,
                    },
                    shadowOpacity: 0.07,
                    shadowRadius: 10,
                },

                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                    marginTop: 3,
                },

                tabBarItemStyle: {
                    paddingVertical: 2,
                },

                sceneStyle: {
                    backgroundColor: colors.background,
                },
            }}
        >
            <Tabs.Screen
                name={company ? 'index' : 'home'}
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={[
                            styles.iconContainer,
                            focused && {
                                backgroundColor: company
                                    ? '#087B6618'
                                    : colors.primaryBackground,
                            },
                        ]}>
                            <Feather name="home" size={21} color={String(color)} />
                        </View>
                    ),
                }}
            />

            <Tabs.Screen
                name="jobs"
                options={{
                    title: 'Jobs',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={[
                            styles.iconContainer,
                            focused && {
                                backgroundColor: company
                                    ? '#087B6618'
                                    : colors.primaryBackground,
                            },
                        ]}>
                            <Feather name="briefcase" size={21} color={String(color)} />
                        </View>
                    ),
                }}
            />

            <Tabs.Screen
                name="applications"
                options={{
                    title: 'Applications',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={[
                            styles.iconContainer,
                            focused && {
                                backgroundColor: company
                                    ? '#087B6618'
                                    : colors.primaryBackground,
                            },
                        ]}>
                            <Feather name="file-text" size={21} color={String(color)} />
                        </View>
                    ),
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={[
                            styles.iconContainer,
                            focused && {
                                backgroundColor: company
                                    ? '#087B6618'
                                    : colors.primaryBackground,
                            },
                        ]}>
                            <Feather name="user" size={21} color={String(color)} />
                        </View>
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    iconContainer: {
        width: 38,
        height: 32,
        borderRadius: 11,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
