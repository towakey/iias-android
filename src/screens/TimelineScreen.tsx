import React, {useCallback, useEffect, useState} from 'react';
import {View, Text, TextInput, FlatList, Pressable, SafeAreaView} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {apiGet} from '../api';
import {commonStyles} from '../styles';

function archiveItem({item}: {item: any}) {
  return (
    <View style={commonStyles.card}>
      <Text style={commonStyles.cardTitle}>{item.title || '(タイトルなし)'}</Text>
      {item.url ? <Text style={commonStyles.cardMeta}>{item.url}</Text> : null}
      {item.memo ? <Text style={commonStyles.cardMeta}>{item.memo}</Text> : null}
      {item.tags?.length ? <Text style={commonStyles.cardMeta}>タグ: {item.tags.map((t: any) => t.name).join(', ')}</Text> : null}
      <Text style={commonStyles.cardMeta}>{new Date(item.recorded_at).toLocaleString('ja-JP')}</Text>
    </View>
  );
}

export default function TimelineScreen({navigation}: any) {
  const [archives, setArchives] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('dashboard');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [search]),
  );

  async function loadData() {
    try {
      const settings: any = await apiGet('/settings');
      setViewMode(settings.view_mode || 'dashboard');
      const qs = search ? `?search=${encodeURIComponent(search)}` : '';
      const res: any = await apiGet(`/archives${qs}`);
      setArchives(res.data || []);
    } catch (e) {
      setArchives([]);
    }
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <Text style={commonStyles.title}>{viewMode === 'hierarchy' ? '階層メニュー / 検索' : 'タイムライン / 検索'}</Text>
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
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Stats')}>
          <Text style={commonStyles.navText}>統計</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Regular')}>
          <Text style={commonStyles.navText}>定番</Text>
        </Pressable>
      </View>
      <TextInput style={commonStyles.input} value={search} onChangeText={(t) => { setSearch(t); loadData(); }} placeholder="アーカイブを検索..." placeholderTextColor="#aaa" />
      {archives.length === 0 ? <Text style={commonStyles.cardMeta}>アーカイブがありません。</Text> : null}
      <FlatList data={archives} renderItem={archiveItem} keyExtractor={(item) => String(item.id)} />
    </SafeAreaView>
  );
}
