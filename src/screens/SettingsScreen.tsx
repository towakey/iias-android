import React, {useCallback, useEffect, useState} from 'react';
import {View, Text, Pressable, SafeAreaView, Linking, Platform} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import {useFocusEffect} from '@react-navigation/native';
import {apiGet, apiPost, removeToken, removeRefreshToken} from '../api';
import {saveSyncInterval} from '../settings-bridge';
import {isUsageAccessGranted, openUsageAccessSettings, queryForegroundEvents} from '../usage-stats';
import {commonStyles} from '../styles';

export default function SettingsScreen({navigation, route}: any) {
  const onLogout: (() => void) | undefined = route?.params?.onLogout;
  const [viewMode, setViewMode] = useState('dashboard');
  const [syncInterval, setSyncInterval] = useState('300');
  const [message, setMessage] = useState('');
  const [usageGranted, setUsageGranted] = useState(false);
  const [usageMessage, setUsageMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  async function load() {
    try {
      const s: any = await apiGet('/settings');
      setViewMode(s.view_mode || 'dashboard');
      setSyncInterval(String(s.sync_interval || '300'));
    } catch (e) {}
    try {
      setUsageGranted(await isUsageAccessGranted());
    } catch (e) {}
  }

  async function save() {
    try {
      await apiPost('/settings', {settings: [
        {key: 'view_mode', value: viewMode},
        {key: 'sync_interval', value: syncInterval},
      ]});
      saveSyncInterval(parseInt(syncInterval, 10) || 300);
      setMessage('設定を保存しました');
    } catch (e) {
      setMessage('設定の保存に失敗しました');
    }
  }

  async function logout() {
    try {
      await apiPost('/logout');
    } catch {}
    await removeToken();
    await removeRefreshToken();
    onLogout?.();
    navigation.replace('Login');
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <Text style={commonStyles.title}>設定</Text>
      <View style={commonStyles.nav}>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Timeline')}>
          <Text style={commonStyles.navText}>タイムライン</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Shopping')}>
          <Text style={commonStyles.navText}>購買リスト</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Stats')}>
          <Text style={commonStyles.navText}>統計</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Regular')}>
          <Text style={commonStyles.navText}>定番</Text>
        </Pressable>
      </View>
      <View style={commonStyles.card}>
        <Text style={commonStyles.label}>トップ画面の表示モード</Text>
        <Picker selectedValue={viewMode} onValueChange={setViewMode} style={{color: '#ff8a1c'}}>
          <Picker.Item label="ダッシュボード" value="dashboard" />
          <Picker.Item label="階層メニュー" value="hierarchy" />
        </Picker>
        <Text style={commonStyles.label}>ブラウザ履歴の取得間隔</Text>
        <Picker selectedValue={syncInterval} onValueChange={setSyncInterval} style={{color: '#ff8a1c'}}>
          <Picker.Item label="30秒" value="30" />
          <Picker.Item label="1分" value="60" />
          <Picker.Item label="5分" value="300" />
          <Picker.Item label="15分" value="900" />
          <Picker.Item label="30分" value="1800" />
        </Picker>
      </View>
      <Pressable style={commonStyles.button} onPress={save}>
        <Text style={commonStyles.buttonText}>保存</Text>
      </Pressable>
      {message ? <Text style={commonStyles.message}>{message}</Text> : null}
      <Pressable style={[commonStyles.button, {marginTop: 24}]} onPress={() => {
        if (Platform.OS === 'android') {
          Linking.sendIntent('android.settings.ACCESSIBILITY_SETTINGS', []);
        }
      }}>
        <Text style={commonStyles.buttonText}>ブラウザ履歴記録を有効にする</Text>
      </Pressable>

      <View style={[commonStyles.card, {marginTop: 24}]}>
        <Text style={commonStyles.cardTitle}>アプリ使用履歴（Usage Stats）</Text>
        <Text style={commonStyles.cardMeta}>状態: {usageGranted ? '許可済み' : '未許可'}</Text>
      </View>
      <Pressable style={commonStyles.button} onPress={() => { openUsageAccessSettings(); }}>
        <Text style={commonStyles.buttonText}>アプリ使用履歴アクセスを許可する</Text>
      </Pressable>
      <Pressable style={[commonStyles.button, {marginTop: 12}]} onPress={async () => {
        try {
          setUsageMessage('取得中...');
          const events = await queryForegroundEvents(60 * 60 * 1000);
          for (const e of events) {
            await apiPost('/archives', {
              archive_type: 'app_usage',
              title: e.package,
              url: '',
              source_data: e,
              recorded_at: new Date(e.timestamp).toISOString(),
              memo: 'UsageStats',
            });
          }
          setUsageMessage(`${events.length} 件を送信しました`);
        } catch (e) {
          setUsageMessage('送信に失敗しました');
        }
      }}>
        <Text style={commonStyles.buttonText}>直近1時間のアプリ使用履歴を取得</Text>
      </Pressable>
      {usageMessage ? <Text style={commonStyles.message}>{usageMessage}</Text> : null}

      <Pressable style={[commonStyles.button, {marginTop: 24}]} onPress={logout}>
        <Text style={commonStyles.buttonText}>ログアウト</Text>
      </Pressable>
    </SafeAreaView>
  );
}
