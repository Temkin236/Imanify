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

## Sheets to fill in

| Language | Sheet | Texts |
| :--- | :--- | ---: |
| Amharic | [review/amharic.csv](review/amharic.csv) | 734 |
| Arabic | [review/arabic.csv](review/arabic.csv) | 626 |

They open in Excel, Google Sheets or LibreOffice. Each line has the original English, the present translation, where it is used, and empty columns for the reviewer:
OK, better text, comment, and name with date.

`npm run review:sheets` in `frontend` makes them again from the text in the app. It refuses to overwrite a sheet that has answers.

## How to review

1. Start with **1 Religious** in the first column, then **2 Worship words**, then the rest.
2. Keep the app open in that language beside the sheet: Settings > Language. A text that is right in the sheet can be wrong on its button.
3. Keep parts in braces, such as `{count}`, exactly as they are.
4. For azkar and hadith, compare with a published translation where one exists, and name it in the comment.
5. Look at the words chosen for Taraweeh, rakat, suhoor, iftar, sadaqah and zakat. Prefer what people in Ethiopia say.
6. Send the sheet to the maintainer, who puts the corrections in the files above and fills in the record.

Do not change the Arabic of a verse, hadith or dhikr without a source. `AZKAR_VERIFICATION.md` lists them.

## Record

| Date | Reviewer | Language | Part | Result |
| :--- | :--- | :--- | :--- | :--- |
| | | | | Nobody yet |
