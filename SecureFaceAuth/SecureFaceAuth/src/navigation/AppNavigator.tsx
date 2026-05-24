/**
 * Type-safe navigation graph.
 */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/navigation';

import SplashScreen from '@screens/SplashScreen';
import LoginScreen from '@screens/LoginScreen';
import RegisterScreen from '@screens/RegisterScreen';
import EnrollmentScreen from '@screens/EnrollmentScreen';
import AuthenticateScreen from '@screens/AuthenticateScreen';
import LivenessScreen from '@screens/LivenessScreen';
import ResultScreen from '@screens/ResultScreen';
import SyncDashboardScreen from '@screens/SyncDashboardScreen';
import SettingsScreen from '@screens/SettingsScreen';
import HomeScreen from '@screens/HomeScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => (
  <NavigationContainer>
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: { backgroundColor: '#0B1220' },
        headerTintColor: '#FFFFFF',
        contentStyle: { backgroundColor: '#0B1220' },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Stack.Screen name="Enrollment" component={EnrollmentScreen} options={{ title: 'Face Enrollment' }} />
      <Stack.Screen name="Authenticate" component={AuthenticateScreen} options={{ title: 'Authenticate' }} />
      <Stack.Screen name="Liveness" component={LivenessScreen} options={{ title: 'Liveness Check' }} />
      <Stack.Screen name="Result" component={ResultScreen} options={{ title: 'Result' }} />
      <Stack.Screen name="SyncDashboard" component={SyncDashboardScreen} options={{ title: 'Sync' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Stack.Navigator>
  </NavigationContainer>
);
