import React, {useCallback, useState} from 'react';
import {View, Text, FlatList, Pressable, SafeAreaView, TextInput} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {apiPost, getStats} from '../api';
import {commonStyles} from '../styles';

export default function StatsScreen({navigation}: any) {
  const [stats, setStats] = useState<any>(null);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  async function load() {
    try {
      const data = await getStats();
      setStats(data);
      setBudget(String(data.monthly_budget || 0));
    } catch (e) {
      setStats(null);
    }
  }

  async function saveBudget() {
    try {
      await apiPost('/settings', {
        settings: [{key: 'monthly_budget_amount', value: parseInt(budget, 10) || 0, type: 'integer'}],
      });
      setMessage('保存しました');
      load();
    } catch (e) {
      setMessage('保存に失敗しました');
    }
  }

  function renderItem({item}: {item: [string, any]}) {
    const [name, s] = item;
    return (
      <View style={commonStyles.card}>
        <Text style={commonStyles.cardTitle}>{name}</Text>
        <Text style={commonStyles.cardMeta}>購入回数: {s.count}</Text>
        <Text style={commonStyles.cardMeta}>最終購入: {s.last_purchased_at ? new Date(s.last_purchased_at).toLocaleString('ja-JP') : '-'}</Text>
        <Text style={commonStyles.cardMeta}>平均間隔: {s.avg_interval_days != null ? `${s.avg_interval_days} 日` : '-'}</Text>
      </View>
    );
  }

  const entries = stats?.by_name ? Object.entries(stats.by_name) : [];

  return (
    <SafeAreaView style={commonStyles.container}>
      <Text style={commonStyles.title}>購買統計</Text>
      <View style={commonStyles.nav}>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Timeline')}>
          <Text style={commonStyles.navText}>タイムライン</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Shopping')}>
          <Text style={commonStyles.navText}>購買リスト</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Settings')}>
          <Text style={commonStyles.navText}>設定</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Regular')}>
          <Text style={commonStyles.navText}>定番</Text>
        </Pressable>
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.cardTitle}>今月の状況</Text>
        <Text style={commonStyles.cardMeta}>今月合計: {stats?.total_this_month ?? 0} 円</Text>
        <Text style={commonStyles.cardMeta}>予算: {stats?.monthly_budget ?? 0} 円</Text>
        {stats?.budget_alert ? <Text style={[commonStyles.cardMeta, {color: '#ff4444'}]}>予算超過アラート</Text> : null}
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.cardTitle}>月次予算設定</Text>
        <TextInput style={commonStyles.input} value={budget} onChangeText={setBudget} keyboardType="numeric" placeholder="予算（円）" placeholderTextColor="#aaa" />
        <Pressable style={commonStyles.button} onPress={saveBudget}>
          <Text style={commonStyles.buttonText}>保存</Text>
        </Pressable>
        {message ? <Text style={commonStyles.message}>{message}</Text> : null}
      </View>

      <Text style={[commonStyles.title, {fontSize: 16, marginBottom: 8}]}>商品別統計</Text>
      <FlatList
        data={entries}
        renderItem={renderItem}
        keyExtractor={(item: any) => item[0]}
        ListEmptyComponent={<Text style={commonStyles.cardMeta}>購入済みアイテムがありません。</Text>}
      />
    </SafeAreaView>
  );
}
