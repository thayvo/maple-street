#!/bin/sh
# Test against a disposable local database only. Creates two random test accounts.
set -eu
python3 - <<'PY'
import json, os, secrets
from http.cookiejar import CookieJar
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPCookieProcessor, Request

url = os.getenv("BASE_URL", "http://127.0.0.1:8080").rstrip("/")
if urlsplit(url).hostname not in ("localhost", "127.0.0.1", "::1"):
    raise SystemExit("Use a disposable local Maple Street database")
a, b, second = [build_opener(HTTPCookieProcessor(CookieJar())) for _ in range(3)]

def call(client, path, data=None, status=200, **headers):
    body = json.dumps(data).encode() if data is not None else None
    method = "GET" if data is None else "PUT" if path == "save" else "POST"
    req = Request(url + "/api/" + path, body, {"Content-Type":"application/json", **headers}, method=method)
    try:
        resp = client.open(req, timeout=10)
    except HTTPError as e:
        resp = e
    with resp:
        assert resp.status == status, (method, path, resp.status, status)
        if status == 200:
            return json.load(resp)

name = "Test_" + secrets.token_hex(6)
other = "Test_" + secrets.token_hex(6)
pw, new = secrets.token_urlsafe(20), secrets.token_urlsafe(20)
creds = dict(username=name, password=pw)
guest = dict(stage=1, words=["Bench"])
assert call(a, "me") == {"username": None}
call(a, "save", guest, 204)
call(a, "register", dict(username="!", password=pw), 400)
call(a, "register", dict(username=name, password="short"), 400)
call(a, "register", creds, 403, Origin="https://example.invalid")
assert call(a, "register", creds, Origin=url) == {"username": name}
assert call(a, "me") == {"username": name}
assert call(a, "save") is None
call(a, "save", guest, 409, **{"X-Maple-User": other})
call(b, "register", dict(username=name.lower(), password=pw), 409)
call(b, "register", dict(username=other, password=new))
call(b, "save", dict(stage=1, words=["Jar"]), 204)
saved = dict(stage=2, words=["Moss","Fridge"], completed=["daily:1","weekly:2","monthly:3"])
call(a, "save", dict(saved, words=saved["words"]+[" moss "]), 204, **{"X-Maple-User":name})
assert call(a, "save") == saved
call(a, "save", dict(stage=2,words=saved["words"]), 204)
assert call(a, "save") == saved
call(a, "save", dict(saved, completed=["a"*101]), 400)
call(a, "save", dict(saved, completed=[str(i) for i in range(2001)]), 400)
assert call(b, "save")["words"] == ["Jar"]
board = call(b, "leaderboard")
assert all(set(row) == {"username","score"} for row in board)
assert len(board) <= 100 and board == sorted(board, key=lambda row:(-row["score"],row["username"].lower()))
assert {"username":name,"score":2} in board and {"username":other,"score":1} in board
call(second, "login", dict(username=name.lower(), password=pw))
assert call(second, "save") == saved
call(a, "password", dict(currentPassword=new,newPassword=pw), 401)
call(a, "password", dict(currentPassword=pw,newPassword=new), 204)
assert call(a, "me") == {"username":name}
assert call(second, "me") == {"username":None}
call(a, "logout", {}, 204)
assert call(a, "me") == {"username":None}
assert call(a, "save")["words"] == guest["words"]
call(a, "login", creds, 401)
call(a, "login", dict(username=name,password=new))
assert call(a, "save") == saved
call(a, "logout", {}, 204)
call(a, "password", dict(currentPassword=pw,newPassword=new), 401)
print("Account, mission keys and leaderboard smoke test passed")
PY
