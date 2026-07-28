import React, {useCallback, useState} from 'react';
import {View, Text, FlatList, Pressable, SafeAreaView, TextInput, Image} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {launchImageLibrary, ImageLibraryOptions} from 'react-native-image-picker';
import {apiGet, apiPost, ImageAsset, uploadImage} from '../api';
import {commonStyles} from '../styles';

export default function ShoppingScreen({navigation}: any) {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [selectedImage, setSelectedImage] = useState<ImageAsset | null>(null);
  const [memo, setMemo] = useState('');
  const [message, setMessage] = useState('');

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

  function handleSelectImage() {
    const options: ImageLibraryOptions = {mediaType: 'photo', includeBase64: false};
    launchImageLibrary(options, response => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (!asset?.uri) return;
      setSelectedImage({
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: asset.fileName || 'image.jpg',
      });
    });
  }

  async function add() {
    if (!name) return;
    try {
      let imagePath: string | undefined;
      if (selectedImage) {
        imagePath = await uploadImage(selectedImage);
      }
      await apiPost('/shopping-items', {
        name,
        image_path: imagePath,
        memo: memo || undefined,
        status: 'active',
      });
      setName('');
      setSelectedImage(null);
      setMemo('');
      setMessage('追加しました');
      load();
    } catch (e: any) {
      setMessage('追加に失敗しました');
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
        {item.memo ? <Text style={commonStyles.cardMeta}>{item.memo}</Text> : null}
        {item.image_path ? <Image source={{uri: item.image_path}} style={{width: 120, height: 80, marginTop: 8, borderWidth: 1, borderColor: '#ff8a1c'}} /> : null}
        <Pressable style={commonStyles.button} onPress={() => updateStatus(item.id, item.status === 'purchased' ? 'active' : 'purchased')}>
          <Text style={commonStyles.buttonText}>{item.status === 'purchased' ? '取り消し' : '購入'}</Text>
        </Pressable>
      </View>
    );
  }

  function renderHeader() {
    return (
      <View style={commonStyles.card}>
        <Text style={commonStyles.cardTitle}>アイテム追加</Text>
        <Text style={commonStyles.label}>商品名</Text>
        <TextInput style={commonStyles.input} value={name} onChangeText={setName} placeholder="例：牛乳 1L" placeholderTextColor="#aaa" />
        <Text style={commonStyles.label}>画像</Text>
        <Pressable style={commonStyles.button} onPress={handleSelectImage}>
          <Text style={commonStyles.buttonText}>{selectedImage ? '画像を変更' : '画像を選択'}</Text>
        </Pressable>
        {selectedImage ? <Image source={{uri: selectedImage.uri}} style={{width: 120, height: 80, marginTop: 8, borderWidth: 1, borderColor: '#ff8a1c'}} /> : null}
        <Text style={commonStyles.label}>メモ</Text>
        <TextInput style={commonStyles.input} value={memo} onChangeText={setMemo} placeholder="確認用メモ" placeholderTextColor="#aaa" />
        <Pressable style={commonStyles.button} onPress={add}>
          <Text style={commonStyles.buttonText}>追加</Text>
        </Pressable>
        {message ? <Text style={commonStyles.message}>{message}</Text> : null}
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
      <FlatList data={items} renderItem={renderItem} keyExtractor={(item) => String(item.id)} ListHeaderComponent={renderHeader} ListEmptyComponent={<Text style={commonStyles.cardMeta}>アイテムがありません。</Text>} />
    </SafeAreaView>
  );
}
