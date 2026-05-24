/**
 * App root.
 *  - Initializes Realm (encrypted)
 *  - Pre-loads all TFLite models (warm-up)
 *  - Starts SyncService
 *  - Wires navigation
 */
import React, { useEffect, useState } from 'react';
import { StatusBar, View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from '@/navigation/AppNavigator';
import RealmService from '@database/RealmService';
import { AuthEngine } from '@modules/AuthEngine';
import SyncService from '@services/SyncService';
import { useAppStore } from '@/store/useAppStore';
import { Colors } from '@theme/index';

const App: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const setReady = useAppStore((s) => s.setReady);
  const setSyncStatus = useAppStore((s) => s.setSyncStatus);

  useEffect(() => {
    let unsubSync: (() => void) | undefined;
    let unsubSyncListener: (() => void) | undefined;

    (async () => {
      try {
        await RealmService.init();
        await AuthEngine.warmUp();
        unsubSync = SyncService.start();
        unsubSyncListener = SyncService.onChange(setSyncStatus);
        setReady(true);
      } catch (e: any) {
        setError(e?.message ?? 'Initialization failed');
      }
    })();

    return () => {
      unsubSync?.();
      unsubSyncListener?.();
      RealmService.close();
    };
  }, [setReady, setSyncStatus]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Startup error:</Text>
        <Text style={styles.errorMsg}>{error}</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  error: { color: Colors.danger, fontSize: 18, marginBottom: 8 },
  errorMsg: { color: Colors.textSecondary, paddingHorizontal: 24, textAlign: 'center' },
});

export default App;
