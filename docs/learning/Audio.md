# American English · Batch 01

## Distribution and QA

385 generated mono MP3 assets, 24 kHz at 80 kbps, 953,951 ms and 9,873,980 bytes before ZIP compression. 100 normal nouns, 100 slow variants, 100 example sentences, 20 Mia turns, 20 Sam turns, 20 interviewer prompts, 10 dictations, 5 pairs of shadowing and 5 original listening exercises. These use the first 100 pilot senses only. Some slow variants received light pitch-preserving tempo correction. No pronunciation of IPA or regional IPA added. No external speech-to-text review. No independent sign-off or blanket redistribution license asserted. Synthetic speech made with OpenAI Sound.

Only audio/preview.json and its 21 MP3 paths are meant to work with a source checkout. audio/manifest.json is the generation ledger for the separate review package. Do not prefetch every listed file. The ZIP contains all recordings including rejected takes. Never publish the internal folder. License null means unconfirmed. No cloud resources were provisioned.

All MP3s were decoded, checked for edge silence, level and digital clipping, and matched against SHA-256 in the ZIP. Individual words, connected speech and speaker identity require human listening before approval. Do not interpret technical validation as language review. Hold audio/regenerate.json, six Sam lines for voice drift and normal cupboard for its p sound. Preview is review-only. Other samples might also need revision after human review. Repeat QC on new takes and preserve old IDs. Do not overwrite accepted files. Production approval requires a separate decision.

## AI 1

Use src/learning/audio.ts. Construct AudioCatalog with preview.json for local evaluation or the full manifest after extracting the review ZIP at a separate asset root. Resolve by sense and mode, or by dialogueId and displayed English line. Pass an HTTPS asset root or an empty prefix. Only call the host player when a recording exists. Paths are relative and support a future CDN. Keep rejected or missing entries silent in the UI with an explicit unavailable state. The default production mode allows approved assets only.

```ts
const db = new AudioCatalog(preview)
const id = db.pronunciation("sense.moss.pilot", "normal")
const clip = id && db.resolve(id, base, "preview")
if (clip) play(clip.url)
```

For the five listening items, join audio/listening.json by audioId. Part 1 is a ticket purchase, Part 2 has a park walk and museum directions, Part 3 covers sampling methods, Part 4 examines transfers in public transport. Only Willow Woods is in the preview. Use ListeningEngine.prompt before submission and feedback after a nonempty attempt. Answer windows mark the spoken turn in milliseconds, not word alignment. Keep answer keys, locating signals and transcripts out of the initial prompt. Speaking audio is questions only. Play shadowing pairs using the same filename under clear and natural.

## Next batch

Recast unstable lines, validate American stress, final consonants, pace and transcript by ear, and check new MP3 hashes. Verify pronunciation per sense for heteronyms before expanding the remaining 4,929 headwords. Retain full profile references privately, map speakerId to public profileRef and cast the unassigned roles before recording. Track approval per audioId and checksum. Skip existing takes when the sense, transcript, speaker and mode are unchanged. Run tsc -p tests/learning and node --test tests/learning/*.mjs.
