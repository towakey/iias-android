import React, {useCallback, useEffect, useState} from 'react';
import {View, Text, FlatList, Pressable, SafeAreaView} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {apiGet, apiPost} from '../api';
import {commonStyles} from '../styles';

export default function ShoppingScreen({navigation}: any) {
  const [items, setItems] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  async function load() {
    try {
      const res: any = await apiGet('/shopping-items');
      setItems(res.data || []);
    } catch (e) {
      setItems([]);
    }
  }

  async function updateStatus(id: number, status: string) {
    try {
      await apiPost(`/shopping-items/${id}`, {status, _method: 'PUT'});
      load();
    } catch (e) {}
  }

  function renderItem({item}: {item: any}) {
    return (
      <View style={[commonStyles.card, {opacity: item.status === 'purchased' ? 0.35 : 1}]}>
        <Text style={commonStyles.cardTitle}>{item.name}</Text>
        {item.note ? <Text style={commonStyles.cardMeta}>{item.note}</Text> : null}
        <Pressable style={commonStyles.button} onPress={() => updateStatus(item.id, item.status === 'purchased' ? 'active' : 'purchased')}>
          <Text style={commonStyles.buttonText}>{item.status === 'purchased' ? '取り消し' : '購入'}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <Text style={commonStyles.title}>購買リスト</Text>
      <View style={commonStyles.nav}>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Timeline')}>
          <Text style={commonStyles.navText}>タイムライン</Text>
        </Pressable>
        <Pressable style={commonStyles.navItem} onPress={() => navigation.navigate('Settings')}>
          <Text style={commonStyles.navText}>設定</Text>
        </Pressable>
      </View>
      {items.length === 0 ? <Text style={commonStyles.cardMeta}>アイテムがありません。</Text> : null}
      <FlatList data={items} renderItem={renderItem} keyExtractor={(item) => String(item.id)} />
    </SafeAreaView>
  );
}
