# Translation review

The Amharic and Arabic text has **not** been reviewed by a fluent speaker. The app marks draft translations of religious text as such.
This page is for the people who will review it.

| Text | File | Amharic | Arabic |
| :--- | :--- | :--- | :--- |
| Buttons, messages and explanations | `frontend/src/i18n/am.ts`, `ar.ts` | Draft | Draft |
| Quran | alquran.cloud | Published: Muhammed Sadiq and Muhammed Sani Habib | The text itself |
| Verse of the day, Surah Al-Qadr | `frontend/src/data/dailyVerses.json`, `laylatulQadr.json` | From the same published translation | The text itself |
| Hadith of the day | `frontend/src/data/dailyHadith.json` | Draft | From the source |
| Azkar | `frontend/src/data/azkarData.ts` | Draft | From the source, where one was found |
| Azkar titles | `frontend/src/data/azkarData.ts` | Draft | Draft |
| Hadith about Laylatul Qadr | `frontend/src/data/laylatulQadr.json` | Draft | From the source |

## How to review

1. Open the app in the language, and go through every screen. Settings > Language changes it.
2. Compare the meaning with `en.ts`, which has the same keys. Keep parts in braces, such as `{count}`, as they are.
3. Religious text comes first: Azkar, then hadith. Compare with a published translation where one exists, and name it.
4. Look at the words chosen for Taraweeh, rakat, suhoor, iftar, sadaqah and zakat. Prefer what people in Ethiopia say.
5. Send a pull request or a list of corrections.

Do not change the Arabic of a verse, hadith or dhikr without a source. `AZKAR_VERIFICATION.md` lists them.

## Record

| Date | Reviewer | Language | Part | Result |
| :--- | :--- | :--- | :--- | :--- |
| | | | | Nobody yet |
