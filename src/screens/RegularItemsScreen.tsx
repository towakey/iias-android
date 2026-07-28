import React, {useCallback, useState} from 'react';
import {View, Text, FlatList, Pressable, SafeAreaView, TextInput} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {getRegularItems, createRegularItem, addRegularToShopping} from '../api';
import {commonStyles} from '../styles';

export default function RegularItemsScreen({navigation}: any) {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [memo, setMemo] = useState('');
  const [message, setMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  async function load() {
    try {
      const data = await getRegularItems();
      setItems(data);
    } catch (e) {
      setItems([]);
    }
  }

  async function add() {
    if (!name) return;
    try {
      await createRegularItem({
        name,
        price: price ? parseInt(price, 10) : undefined,
        memo: memo || undefined,
      });
      setName('');
      setPrice('');
      setMemo('');
      setMessage('追加しました');
      load();
    } catch (e) {
      setMessage('追加に失敗しました');
    }
  }

  async function addToShopping(item: any) {
    try {
      await addRegularToShopping(item.id);
      setMessage('購買リストに追加しました');
    } catch (e) {
      setMessage('追加に失敗しました');
    }
  }

  function renderItem({item}: {item: any}) {
    return (
      <View style={commonStyles.card}>
        <Text style={commonStyles.cardTitle}>{item.name}</Text>
        {item.price ? <Text style={commonStyles.cardMeta}>{item.price} 円</Text> : null}
        {item.memo ? <Text style={commonStyles.cardMeta}>{item.memo}</Text> : null}
        <Pressable style={commonStyles.button} onPress={() => addToShopping(item)}>
          <Text style={commonStyles.buttonText}>購買リストに追加</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <Text style={commonStyles.title}>定番商品</Text>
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
      </View>

      <View style={commonStyles.card}>
        <Text style={commonStyles.cardTitle}>定番商品登録</Text>
        <Text style={commonStyles.label}>商品名</Text>
        <TextInput style={commonStyles.input} value={name} onChangeText={setName} placeholder="例：牛乳" placeholderTextColor="#aaa" />
        <Text style={commonStyles.label}>価格（円）</Text>
        <TextInput style={commonStyles.input} value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="例：200" placeholderTextColor="#aaa" />
        <Text style={commonStyles.label}>メモ</Text>
        <TextInput style={commonStyles.input} value={memo} onChangeText={setMemo} placeholder="確認用メモ" placeholderTextColor="#aaa" />
        <Pressable style={commonStyles.button} onPress={add}>
          <Text style={commonStyles.buttonText}>登録</Text>
        </Pressable>
        {message ? <Text style={commonStyles.message}>{message}</Text> : null}
      </View>

      <FlatList data={items} renderItem={renderItem} keyExtractor={(item) => String(item.id)} ListEmptyComponent={<Text style={commonStyles.cardMeta}>定番商品がありません。</Text>} />
    </SafeAreaView>
  );
}
