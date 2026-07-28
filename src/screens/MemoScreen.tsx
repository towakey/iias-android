import React, {useState} from 'react';
import {View, Text, TextInput, Pressable, SafeAreaView} from 'react-native';
import {apiPost} from '../api';
import {commonStyles} from '../styles';

export default function MemoScreen({navigation}: any) {
  const [memo, setMemo] = useState('');
  const [message, setMessage] = useState('');

  async function send() {
    try {
      await apiPost('/archives', {
        archive_type: 'memo',
        title: '即時メモ',
        memo,
        source_data: {source: 'iias-android-floating'},
        recorded_at: new Date().toISOString(),
      });
      setMessage('送信しました');
      setMemo('');
    } catch (e) {
      setMessage('送信に失敗しました');
    }
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <Text style={commonStyles.title}>即時メモ</Text>
      <TextInput
        style={[commonStyles.input, {height: 120, textAlignVertical: 'top'}]}
        multiline
        value={memo}
        onChangeText={setMemo}
        placeholder="一言メモ..."
        placeholderTextColor="#aaa"
      />
      <Pressable style={commonStyles.button} onPress={send}>
        <Text style={commonStyles.buttonText}>送信</Text>
      </Pressable>
      {message ? <Text style={commonStyles.message}>{message}</Text> : null}
      <Pressable style={[commonStyles.button, {marginTop: 24}]} onPress={() => navigation.goBack()}>
        <Text style={commonStyles.buttonText}>閉じる</Text>
      </Pressable>
    </SafeAreaView>
  );
}
