# firestore.rules のエミュレーター確認

本番には接続しません。`demo-gurupo-qa` の Firestore エミュレーターだけで確かめます。`firebase deploy` は実行しません。

リポジトリ直下の `.firebaserc` は本番プロジェクト名を持つため、実行時は必ず `--project demo-gurupo-qa` を付けます（`run.sh` が付けます）。認証用の環境変数（`GOOGLE_APPLICATION_CREDENTIALS` / `FIREBASE_TOKEN` / `GCLOUD_PROJECT`）は外します。

必要なもの: Java、`firebase-tools`、`mocha`、`@firebase/rules-unit-testing`。

```
./tests/firestore-rules/run.sh
```
