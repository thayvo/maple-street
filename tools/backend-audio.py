"""Read existing public clips only. Regeneration requires ffprobe, verification does not."""
from pathlib import Path
import hashlib,json,subprocess,sys
manifest=Path("api/audio.json")
files=sorted(Path("voice").glob("*.mp3"))
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
if "--check" in sys.argv:
    entries=json.loads(manifest.read_text())
    assert len(entries)==len({e["audioId"] for e in entries})
    for path in files:
        row=next(e for e in entries if e["filePath"]==str(path))
        assert row["checksum"]==digest(path) and row["duration"]>0
    print("PASS local audio checksums",len(files))
else:
    rows=[]
    for p in files:
        value=digest(p)
        duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
            "-of","default=noprint_wrappers=1:nokey=1",str(p)]))
        rows.append(dict(audioId="voice."+p.stem,assetVersion=value[:16],filePath=str(p),duration=duration,
            language="en",accent=None,speakerId=None,vocabularyId="vocab."+p.stem,sentenceId=None,
            dialogueId=None,checksum=value,availability="local"))
    manifest.write_text(json.dumps(rows,indent=2)+"\n")
