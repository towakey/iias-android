# iias-android

IIAS（Integrated Intelligence Archive System）の Android クライアント。

## 概要

React Native で構築。オーバーレイ型のフローティングアイコン、カメラ＋一言メモ送信、ブラウザ履歴の定期取得を実装予定。

## 技術スタック

- React Native
- TypeScript
- SQLite（オフラインキャッシュ）
- Android ネイティブ機能（Usage Stats API / Accessibility Service）

## セットアップ

```bash
npm install
npx react-native run-android
```

## 主な機能

- フローティングアイコン（Phase 1.5）
- ブラウザ履歴定期取得
- カメラ＋一言メモ送信
- SQLite ↔ Laravel API 同期
- ローカル通知
