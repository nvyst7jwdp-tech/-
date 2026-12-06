#!/usr/bin/env bash
# 本番には接続しない。demo-gurupo-qa の Firestore エミュレーターだけで rules を確かめる。
# firebase deploy は行わない。認証用の環境変数は外す。
# リポジトリ直下の .firebaserc は本番プロジェクト名を持つため、必ず --project demo-gurupo-qa を付ける。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

unset GOOGLE_APPLICATION_CREDENTIALS FIREBASE_TOKEN GCLOUD_PROJECT FIREBASE_CONFIG
export FIRESTORE_EMULATOR_HOST="127.0.0.1:8099"
export FIRESTORE_EMULATOR_PORT="8099"
export RULES="${RULES:-$ROOT/firestore.rules}"

if [[ -n "${GOOGLE_APPLICATION_CREDENTIALS:-}" || -n "${FIREBASE_TOKEN:-}" ]]; then
  echo "認証用の環境変数が残っているため中止します" >&2
  exit 1
fi

npx firebase emulators:exec \
  --only firestore \
  --project demo-gurupo-qa \
  --config "$ROOT/firebase.emulators.json" \
  "npx mocha tests/firestore.rules.test.mjs --reporter spec"
