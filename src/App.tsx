import React, {useEffect, useRef, useState} from 'react';
import {NavigationContainer, NavigationContainerRef} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import LoginScreen from './screens/LoginScreen';
import TimelineScreen from './screens/TimelineScreen';
import ShoppingScreen from './screens/ShoppingScreen';
import SettingsScreen from './screens/SettingsScreen';
import MemoScreen from './screens/MemoScreen';
import StatsScreen from './screens/StatsScreen';
import RegularItemsScreen from './screens/RegularItemsScreen';
import {getToken} from './api';
import {floatingEmitter, floatingModule, startFloating, stopFloating} from './floating';
import {listenBrowserHistory} from './history';
import {initNotifications, requestNotificationPermission} from './notifications';
import {initDB, processSyncQueue} from './db';
import NetInfo from '@react-native-community/netinfo';

const Stack = createNativeStackNavigator();

export default function App() {
  const navigationRef = useRef<NavigationContainerRef<any>>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    getToken().then(t => {
      setToken(t);
      setLoading(false);
    });
    initNotifications().then(() => requestNotificationPermission()).catch(() => {});
    initDB().catch(() => {});

    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected) {
        processSyncQueue().catch(() => {});
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!token) {
      stopFloating();
      return;
    }
    startFloating();
    const sub = floatingEmitter?.addListener('onFloatingIconPressed', () => {
      navigationRef.current?.navigate('Memo');
    });
    const historySub = listenBrowserHistory(floatingModule);
    return () => {
      sub?.remove();
      historySub?.remove();
      stopFloating();
    };
  }, [token]);

  if (loading) return null;

  return (
    <SafeAreaProvider>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{headerShown: false, contentStyle: {backgroundColor: '#050505'}}}>
          {token ? (
            <>
              <Stack.Screen name="Timeline" component={TimelineScreen} />
              <Stack.Screen name="Shopping" component={ShoppingScreen} />
              <Stack.Screen name="Settings">
                {(props: any) => <SettingsScreen {...props} route={{...props.route, params: {...props.route.params, onLogout: () => setToken(null)}}} />}
              </Stack.Screen>
              <Stack.Screen name="Stats" component={StatsScreen} />
              <Stack.Screen name="Regular" component={RegularItemsScreen} />
              <Stack.Screen name="Memo" component={MemoScreen} options={{presentation: 'modal'}} />
            </>
          ) : (
            <Stack.Screen name="Login">
              {(props: any) => <LoginScreen {...props} route={{...props.route, params: {...props.route.params, onLogin: (t: string) => setToken(t)}}} />}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
