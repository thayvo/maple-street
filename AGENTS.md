# Working on Maple Street

Read README.md and DEVELOPMENT.md. Use a focused branch such as feature/park-dialogue or fix/door-hitbox from current main. Keep changes reviewable and submit a PR with the checks actually run. Do not use agent names in branches.

Maintain the Vietnamese UI, English practice sentences, IPA, Vietnamese translations and local-only fallback. Never include secrets, chat transcripts, private links, .env or generated build output in GitHub commits. Keep shared changes outside .openai and regenerate dist with npm run build.

Keep the shape of stage and words compatible across game.js and api/Program.cs. When changing the quest, check the browser and API validation together. Test both a free-typed answer and suggested dialogue, refresh, and replay. When updating the audio set, match voice/<lowercase-kebab-name>.mp3 to the headword.

Do not claim free-form AI chat or production deployment without implementing and checking it. Document model assumptions and known gaps in the PR.
