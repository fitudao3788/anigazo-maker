# Docker デプロイガイド

anigazo-makerをDocker Composeでデプロイするための設定です。

## 📋 前提条件

- Docker
- Docker Compose

## 🚀 本番環境でのデプロイ

### 1. イメージをビルドして実行

```bash
docker-compose up -d
```

### 2. アプリケーションへアクセス

ブラウザで `http://localhost:3000` を開きます。

### 3. ログ確認

```bash
# リアルタイムログ表示
docker-compose logs -f

# 特定の行数表示
docker-compose logs --tail=100
```

### 4. コンテナ停止

```bash
docker-compose down
```

## 🔧 開発環境での実行

ホットリロード機能付きの開発環境を実行します。

### 1. 開発環境起動

```bash
docker-compose -f docker-compose.dev.yml up -d
```

### 2. アプリケーションへアクセス

ブラウザで `http://localhost:3000` を開きます。

コードを編集するとリアルタイムで反映されます（ホットリロード）。

### 3. 開発環境停止

```bash
docker-compose -f docker-compose.dev.yml down
```

## 📊 イメージサイズ比較

| 構成 | サイズ目安 |
|-----|----------|
| 本番用 | ~150-200MB |
| 開発用 | ~500MB+ |

## 🔍 トラブルシューティング

### ポート 3000 が既に使用されている

```bash
# 別のポートを使用する場合、docker-compose.ymlを編集
# ports:
#   - "8080:3000"

docker-compose up -d
```

### イメージの再ビルド

```bash
docker-compose build --no-cache
docker-compose up -d
```

### コンテナ内でコマンドを実行

```bash
docker-compose exec app npm run build
docker-compose exec app npm run lint
```

## 📝 ファイル構成

- `Dockerfile` - 本番用マルチステージビルド
- `Dockerfile.dev` - 開発用シンプルビルド（ホットリロード対応）
- `docker-compose.yml` - 本番用compose設定
- `docker-compose.dev.yml` - 開発用compose設定
- `.dockerignore` - Dockerビルド時に除外するファイル

## 🌐 環境変数

必要に応じて `.env.local` ファイルを作成して変数を設定してください：

```env
NODE_ENV=production
```

## 📦 パッケージ更新

```bash
# コンテナ内でパッケージを更新
docker-compose exec app npm install
```

## 🔒 セキュリティ推奨事項

- 本番環境ではリバースプロキシ（Nginx等）を使用してください
- 本番環境ではHTTPSを有効にしてください
- 定期的にイメージとベースイメージを更新してください

