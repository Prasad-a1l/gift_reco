import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { Platform } from 'react-native';

export default function Layout() {
  return (
    <PaperProvider>
      <Stack
        screenOptions={{
          headerShown: Platform.OS !== 'web',
          headerStyle: {
            backgroundColor: '#fff',
          },
          headerTintColor: '#000',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          animation: Platform.OS === 'web' ? 'none' : 'default',
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Gift Recommendation',
          }}
        />
        <Stack.Screen
          name="results"
          options={{
            title: 'Recommendations',
          }}
        />
      </Stack>
    </PaperProvider>
  );
}
