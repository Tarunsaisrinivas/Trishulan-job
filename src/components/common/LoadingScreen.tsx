
import { useAppTheme } from '@/themes/ThemeProvider';
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    Text,
    View,
} from 'react-native';



export default function LoadingScreen() {
    const { theme } = useAppTheme();

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <View style={styles.center}>
                <Image
                    source={require('@/assets/images/icon.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />

                <ActivityIndicator
                    size="small"
                    color={theme.colors.primary}
                    style={styles.loader}
                />
            </View>

            <View style={styles.bottom}>
                <Text
                    style={[
                        styles.appName,
                        { color: theme.colors.text },
                    ]}
                >
                    Trishulan Job
                </Text>

                <Text
                    style={[
                        styles.tagline,
                        { color: theme.colors.textSecondary },
                    ]}
                >
                    Powered by innovation
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    logo: {
        width: 130,
        height: 130,
    },

    loader: {
        marginTop: 28,
    },

    bottom: {
        paddingBottom: 45,
        alignItems: 'center',
    },

    appName: {
        fontSize: 21,
        fontWeight: '700',
        letterSpacing: 1.5,
    },

    tagline: {
        fontSize: 12,
        marginTop: 6,
    },
});