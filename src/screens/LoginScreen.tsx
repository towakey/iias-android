import React, {useState} from 'react';
import {View, Text, TextInput, Pressable, SafeAreaView} from 'react-native';
import {apiPost, setToken, setRefreshToken} from '../api';
import {commonStyles} from '../styles';

export default function LoginScreen({navigation, route}: any) {
  const onLogin: ((token: string) => void) | undefined = route?.params?.onLogin;
  const [email, setEmail] = useState('test2@example.com');
  const [password, setPassword] = useState('password');
  const [message, setMessage] = useState('');

  async function login() {
    try {
      const data: any = await apiPost('/login', {email, password});
      const access = data.access_token || data.token;
      await setToken(access);
      await setRefreshToken(data.refresh_token);
      onLogin?.(access);
      navigation.replace('Timeline');
    } catch (e: any) {
      setMessage('ログインに失敗しました');
    }
  }

  return (
    <SafeAreaView style={commonStyles.container}>
      <View style={{flex: 1, justifyContent: 'center'}}>
        <Text style={commonStyles.title}>IIAS 認証</Text>
        <Text style={commonStyles.label}>メールアドレス</Text>
        <TextInput style={commonStyles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Text style={commonStyles.label}>パスワード</Text>
        <TextInput style={commonStyles.input} value={password} onChangeText={setPassword} secureTextEntry />
        <Pressable style={commonStyles.button} onPress={login}>
          <Text style={commonStyles.buttonText}>ログイン</Text>
        </Pressable>
        {message ? <Text style={commonStyles.message}>{message}</Text> : null}
      </View>
    </SafeAreaView>
  );
}
