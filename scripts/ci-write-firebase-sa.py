#!/usr/bin/env python3
"""GitHub Actions 用。サービスアカウントJSONを一時ファイルへ書く。中身は出さない。"""

from __future__ import annotations

import json
import os
import sys

EXPECTED_PROJECT_ID = "gurupo-7cead"


def fail(message: str) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    raw = os.environ.get("FIREBASE_SERVICE_ACCOUNT", "")
    if not raw.strip():
        fail("シークレット FIREBASE_SERVICE_ACCOUNT が空です")

    path = os.environ.get("FIREBASE_SA_FILE", "")
    if not path:
        fail("FIREBASE_SA_FILE が空です")

    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        os.write(fd, raw.encode("utf-8"))
    finally:
        os.close(fd)

    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        fail("サービスアカウントのJSONとして読めません")

    if (
        data.get("type") != "service_account"
        or not data.get("private_key")
        or not data.get("client_email")
    ):
        fail("サービスアカウントJSONに必要な項目がありません")

    if data.get("project_id") != EXPECTED_PROJECT_ID:
        fail("サービスアカウントのプロジェクトが公開先と一致しません")

    print("サービスアカウントJSONの形は問題ありません")


if __name__ == "__main__":
    main()
