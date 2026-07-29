import React, {useCallback, useState} from 'react';
import {View, Text, TextInput, FlatList, Pressable, SafeAreaView, ActivityIndicator} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {apiGet, fetchArchiveBody} from '../api';
import {commonStyles} from '../styles';

function bodyPreview(body: string | null | undefined): string {
  if (!body) return '';
  return body.length > 160 ? body.slice(0, 160) + '…' : body;
}

export default function TimelineScreen({navigation}: any) {
  const [archives, setArchives] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('dashboard');
  const [fetchingId, setFetchingId] = useState<number | null>(null);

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

  async function handleFetchBody(id: number) {
    setFetchingId(id);
    try {
      await fetchArchiveBody(id);
      await loadData();
    } finally {
      setFetchingId(null);
    }
  }

  function archiveItem({item}: {item: any}) {
    const preview = bodyPreview(item.body);
    return (
      <View style={commonStyles.card}>
        <Text style={commonStyles.cardTitle}>{item.title || '(タイトルなし)'}</Text>
        {item.url ? <Text style={commonStyles.cardMeta}>{item.url}</Text> : null}
        {preview ? <Text style={[commonStyles.cardMeta, {color: '#ccc', lineHeight: 20, marginTop: 4}]}>{preview}</Text> : null}
        {item.memo ? <Text style={commonStyles.cardMeta}>{item.memo}</Text> : null}
        {item.tags?.length ? <Text style={commonStyles.cardMeta}>タグ: {item.tags.map((t: any) => t.name).join(', ')}</Text> : null}
        <Text style={commonStyles.cardMeta}>{new Date(item.recorded_at).toLocaleString('ja-JP')}</Text>
        {item.url && !item.body ? (
          <Pressable
            style={[commonStyles.button, {marginTop: 8, paddingVertical: 4, paddingHorizontal: 8}]}
            onPress={() => handleFetchBody(item.id)}
            disabled={fetchingId === item.id}>
            {fetchingId === item.id ? (
              <ActivityIndicator size="small" color="#ff8a1c" />
            ) : (
              <Text style={[commonStyles.buttonText, {fontSize: 12}]}>本文取得</Text>
            )}
          </Pressable>
        ) : null}
      </View>
    );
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
