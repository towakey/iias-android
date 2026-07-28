import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import LoginScreen from './screens/LoginScreen';
import TimelineScreen from './screens/TimelineScreen';
import ShoppingScreen from './screens/ShoppingScreen';
import SettingsScreen from './screens/SettingsScreen';
import {getToken} from './api';

const Stack = createNativeStackNavigator();

export default function App() {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    getToken().then(t => {
      setToken(t);
      setLoading(false);
    });
  }, []);

  if (loading) return null;

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{headerShown: false, contentStyle: {backgroundColor: '#050505'}}}>
          {token ? (
            <>
              <Stack.Screen name="Timeline" component={TimelineScreen} />
              <Stack.Screen name="Shopping" component={ShoppingScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
            </>
          ) : (
            <Stack.Screen name="Login" component={LoginScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
