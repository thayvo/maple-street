from integration import client
import hashlib,sys,urllib.request
a=client()
for item in __import__("json").load(open("api/audio.json")):
    clip=a("v1/audio/"+item["audioId"])
    assert clip["checksum"]==item["checksum"] and clip["duration"]>0
    if "--static" in sys.argv:
        assert clip["availability"]=="local"
        with urllib.request.urlopen("http://127.0.0.1:8080"+clip["url"]) as r:
            assert hashlib.sha256(r.read()).hexdigest()==clip["checksum"]
a("v1/audio/absent",status=404)
print("PASS audio metadata",sys.argv[1:])
