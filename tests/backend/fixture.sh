#!/bin/sh
# Build only. Launch the printed dll separately with an isolated DB, then run volume.py.
set -eu
d=$(mktemp -d)
mkdir "$d/api"
cp api/*.cs api/*.csproj api/milo.json api/audio.json "$d/api"
cp -r api/Migrations "$d/api/"
python3 - "$d/api/registry.json" <<'PY'
import sys,json
r=json.load(open("api/registry.json"))
r["original"].extend("fixture"+str(i) for i in range(10000))
json.dump(r,open(sys.argv[1],"w"))
PY
dotnet build "$d/api" -p:UseSharedCompilation=false -p:NuGetAudit=false
echo "$d/api/bin/Debug/net10.0/api.dll"
