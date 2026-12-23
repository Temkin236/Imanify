# Azkar verification tracker

The app has 100 azkar. Each one was compared with published texts. This is a text comparison, not a review by a scholar, and no fluent reader has reviewed the Amharic yet.

| Result | Entries |
| --- | --- |
| Verified: Arabic, meaning, count and use agree with the linked source | 84 |
| Needs source verification: in the source, but graded weak or fabricated | 10 |
| Needs source verification: no source found for this use | 6 |

## How the comparison was done

1. The Arabic, without vowel marks, was matched against seven hadith collections (Bukhari, Muslim, Abu Dawud, At-Tirmidhi, An-Nasa'i, Ibn Majah and the Muwatta) from the open `hadith-api` data set. Vowel marks were not compared letter by letter.
2. Differences in wording were corrected from the source text. No wording was invented.
3. The English meaning, count, category and promised reward were compared with the English text of the same report. Rewards and counts that the source does not mention were removed or corrected.
4. Where the text is not in those collections, the page on sunnah.com was read and is named in the notes.
5. Quran passages use the Quran text and published translations (Saheeh International in English, Sadiq and Sani Habib in Amharic) from alquran.cloud.

In the app, entries that need source verification show a warning and never show a reward.

## Meaning of the columns

- **Source**: `Verified` or `Needs source verification`.
- **Arabic**: `Matched` means the words were found in the source or the page read. `Needs Arabic review` means they were not, or differ from it.
- **Amharic**: `Published` for Quran translations. `Needs Amharic review` for draft translations and titles, which the app labels as drafts.
- Arabic titles are also drafts and need a fluent reader.

## Entries

| ID | Title | Count | Source | Arabic | Amharic | Reference | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Sayyid al-Istighfar | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6306](https://sunnah.com/bukhari:6306), Sahih | A missing word was restored from the source. |
| 2 | Morning Renewal | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 2723](https://sunnah.com/muslim:2723), Sahih | The opening of a longer dua. The old reward text had no source and was removed. |
| 3 | Protection from Harm | 3 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5088](https://sunnah.com/abudawud:5088), Sahih (Al-Albani) |  |
| 4 | SubhanAllah & Praise | 100 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6405](https://sunnah.com/bukhari:6405), Sahih |  |
| 5 | Morning Protection | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5068](https://sunnah.com/abudawud:5068), Sahih (Al-Albani) |  |
| 6 | Seeking Goodness | 1 | Needs source verification | Matched | Needs Amharic review | [Sunan Abi Dawud 5084](https://sunnah.com/abudawud:5084), Da'if (Al-Albani) | Graded weak or fabricated. Arabic matches the report, which is graded weak. |
| 7 | When Stopping at a Place | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 2708](https://sunnah.com/muslim:2708), Sahih | Listed before as a morning dhikr against the evil eye, three times. The hadith is about stopping at a place, so the title, category and count were corrected. |
| 8 | La ilaha illallah | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5077](https://sunnah.com/abudawud:5077), Sahih (Al-Albani) | The old reward belonged to saying it 100 times. |
| 9 | Evening Renewal | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 2723](https://sunnah.com/muslim:2723), Sahih | The opening of a longer dua. |
| 10 | Evening Protection | 3 | Verified | Matched | Needs Amharic review | [Sahih Muslim 2709](https://sunnah.com/muslim:2709), Sahih | Said in the evening in Muslim 2709; three times in Tirmidhi 3604, which At-Tirmidhi graded hasan. |
| 11 | Evening Tasbeeh | 100 | Verified | Matched | Needs Amharic review | [Sahih Muslim 2692](https://sunnah.com/muslim:2692), Sahih |  |
| 12 | Evening Protection from Harm | 3 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5088](https://sunnah.com/abudawud:5088), Sahih (Al-Albani) |  |
| 13 | Evening Dua | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3391](https://sunnah.com/tirmidhi:3391), Sahih (Al-Albani) | Last word corrected to match the evening wording of the source. |
| 14 | Seeking Forgiveness | 100 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6307](https://sunnah.com/bukhari:6307), Sahih | The words are in Bukhari 6307 (more than 70 times a day); the count of 100 a day is in Muslim 2702. Neither ties it to the evening. |
| 15 | Health & Well-being | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5074](https://sunnah.com/abudawud:5074), Sahih (Al-Albani) | The count was three without a source, corrected to one. The opening of a longer dua. |
| 16 | Ayat al-Kursi in the Evening | 1 | Needs source verification | Matched | Published | [Sahih al-Bukhari 2311](https://sunnah.com/bukhari:2311) | The hadith is about bedtime, not the evening. The Quran text itself is correct. |
| 17 | Istighfar After Prayer | 3 | Verified | Matched | Needs Amharic review | [Sahih Muslim 591](https://sunnah.com/muslim:591), Sahih | The phrase was printed three times and also counted three times; now it is said three times. |
| 18 | Tasbeeh After Prayer | 100 | Verified | Matched | Needs Amharic review | [Sahih Muslim 596](https://sunnah.com/muslim:596), Sahih | The old reward belongs to the 33/33/33 wording in Muslim 597. |
| 19 | Ayat al-Kursi After Prayer | 1 | Verified | Matched | Published | [Bulugh al-Maram 326 (An-Nasa'i)](https://sunnah.com/bulugh:326), Sahih (Ibn Hibban) |  |
| 20 | Tahleel After Prayer | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 593](https://sunnah.com/muslim:593), Sahih | The old reward is not in this hadith. The opening of a longer dua. |
| 21 | Dua After Fard Prayer | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 592](https://sunnah.com/muslim:592), Sahih |  |
| 22 | Surah Al-Ikhlas | 1 | Needs source verification | Matched | Published | [Sunan Abi Dawud 1523; Sahih al-Bukhari 5013](https://sunnah.com/abudawud:1523) | Abu Dawud 1523 says to recite the Mu`awwidhat after each prayer, once. Bukhari 5013 says Al-Ikhlas equals a third of the Quran. Neither sets Al-Ikhlas alone three times after prayer; count corrected to one. |
| 23 | Before Sleeping | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6324](https://sunnah.com/bukhari:6324), Sahih |  |
| 24 | Last 3 Surahs | 3 | Verified | Matched | Published | [Sahih al-Bukhari 5017](https://sunnah.com/bukhari:5017), Sahih | The old reward belongs to the morning and evening recitation. |
| 25 | Sleeping Dua | 3 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5045](https://sunnah.com/abudawud:5045), Sahih (Al-Albani) | Count corrected from one to three. |
| 26 | Ayat al-Kursi Before Sleep | 1 | Verified | Matched | Published | [Sahih al-Bukhari 2311](https://sunnah.com/bukhari:2311), Sahih |  |
| 27 | Submitting to Allah Before Sleep | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6313](https://sunnah.com/bukhari:6313), Sahih | The opening of a longer dua. |
| 28 | SubhanAllah Before Sleep | 100 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6318](https://sunnah.com/bukhari:6318), Sahih | Same dhikr as 71. |
| 29 | Dua for Breaking Fast | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 2357](https://sunnah.com/abudawud:2357), Hasan (Al-Albani) |  |
| 30 | Intention for Fasting | 1 | Needs source verification | Needs Arabic review | Needs Amharic review | None found | No hadith found for these words. The intention is made in the heart. |
| 31 | Laylatul Qadr Dua | 1 | Verified | Matched | Needs Amharic review | [Sunan Ibn Majah 3850](https://sunnah.com/ibnmajah:3850), Sahih (Al-Albani) | Tirmidhi 3513 has the same dua with one more word. The old line calling it the best dua was not in the source. |
| 32 | Asking Forgiveness at Iftar | 1 | Needs source verification | Matched | Needs Amharic review | [Sunan Ibn Majah 1753](https://sunnah.com/ibnmajah:1753), Da'if (Al-Albani) | Graded weak or fabricated. Words of the companion Abdullah bin Amr when breaking the fast, not a suhoor dua. Title corrected. |
| 33 | A Ramadan Dua | 1 | Needs source verification | Needs Arabic review | Needs Amharic review | None found | No source found in the collections compared. It is not an intention for Taraweeh, so the title was corrected. |
| 34 | Entering Home | 1 | Needs source verification | Matched | Needs Amharic review | [Sunan Abi Dawud 5096](https://sunnah.com/abudawud:5096), Da'if (Al-Albani) | Graded weak or fabricated. A missing word was restored from the source. |
| 35 | Leaving Home | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5095](https://sunnah.com/abudawud:5095), Sahih (Al-Albani) | One letter corrected to match the source. |
| 36 | Before Eating | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 5376](https://sunnah.com/bukhari:5376), Sahih | The hadith says to mention the name of Allah. |
| 37 | After Eating | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3458](https://sunnah.com/tirmidhi:3458), Hasan (Al-Albani) |  |
| 38 | Entering the Mosque | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 713](https://sunnah.com/muslim:713a), Sahih |  |
| 39 | Leaving the Mosque | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 713](https://sunnah.com/muslim:713a), Sahih |  |
| 40 | Travel Dua | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 1342](https://sunnah.com/muslim:1342), Sahih | The opening of a longer dua, from Quran 43:13. |
| 41 | Wearing New Clothes | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 4020](https://sunnah.com/abudawud:4020), Sahih (Al-Albani) | A missing word was restored from the source. |
| 42 | Looking in the Mirror | 1 | Needs source verification | Needs Arabic review | Needs Amharic review | None found | No report found that ties these words to looking in a mirror in the collections compared. |
| 43 | Sneezing Response | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6224](https://sunnah.com/bukhari:6224), Sahih | The missing end of the reply was added. |
| 44 | Healing Dua | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 5750](https://sunnah.com/bukhari:5750), Sahih |  |
| 45 | Protection from Anxiety | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6369](https://sunnah.com/bukhari:6369), Sahih |  |
| 46 | Protection from Evil Eye | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 3371](https://sunnah.com/bukhari:3371), Sahih | Wording corrected; the count of three had no source. Same words as 97. |
| 47 | Al-Ikhlas, Al-Falaq and An-Nas | 3 | Verified | Matched | Published | [Sunan Abi Dawud 5082](https://sunnah.com/abudawud:5082), Hasan (Al-Albani) | Three times, morning and evening. Same as 96. |
| 48 | Hasbunallah | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 4563](https://sunnah.com/bukhari:4563), Sahih | Also Quran 3:173. The count of seven had no source. |
| 49 | Protection from Debt | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6369](https://sunnah.com/bukhari:6369), Sahih |  |
| 50 | La hawla wa la quwwata | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6384](https://sunnah.com/bukhari:6384), Sahih | The count of 33 had no source. |
| 51 | Content with Allah as Religion | 3 | Needs source verification | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3389](https://sunnah.com/tirmidhi:3389), Da'if (Al-Albani) | Graded weak or fabricated. At-Tirmidhi graded it hasan gharib. It is about the evening, and gives no count of three. |
| 52 | Upon Natural Disposition of Islam | 1 | Verified | Matched | Needs Amharic review | [Hisn al-Muslim 90 (Ahmad)](https://sunnah.com/hisn:90), Grade not stated there | Compared with Hisn al-Muslim, not with Musnad Ahmad itself. The last phrase is left out. |
| 53 | Morning Blessings Dua | 1 | Needs source verification | Needs Arabic review | Needs Amharic review | [Sunan Abi Dawud 5073](https://sunnah.com/abudawud:5073), Da'if (Al-Albani) | Graded weak or fabricated. Abu Dawud's wording is shorter than the one shown. |
| 54 | SubhanAllah — Creation Count | 3 | Verified | Matched | Needs Amharic review | [Sahih Muslim 2726](https://sunnah.com/muslim:2726), Sahih |  |
| 55 | Tahleel — 100 Times | 100 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 3293](https://sunnah.com/bukhari:3293), Sahih |  |
| 56 | Ya Hayyu Ya Qayyum | 1 | Verified | Matched | Needs Amharic review | [Hisn al-Muslim 88 (Al-Hakim)](https://sunnah.com/hisn:88), Sahih (Al-Albani) | Compared with Hisn al-Muslim, not with Al-Hakim itself. |
| 57 | Seeking Wellness | 3 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 5090](https://sunnah.com/abudawud:5090), Hasan (Al-Albani) |  |
| 58 | Hasbiyallah | 7 | Needs source verification | Matched | Needs Amharic review | [Sunan Abi Dawud 5081](https://sunnah.com/abudawud:5081), Mawdu` (Al-Albani) | Graded weak or fabricated. The words are Quran 9:129, but the report about saying them seven times is graded fabricated by Al-Albani. |
| 59 | Evening — Content with Allah | 3 | Needs source verification | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3389](https://sunnah.com/tirmidhi:3389), Da'if (Al-Albani) | Graded weak or fabricated. At-Tirmidhi graded it hasan gharib. It gives no count of three. |
| 60 | Evening Blessings Dua | 1 | Needs source verification | Needs Arabic review | Needs Amharic review | [Sunan Abi Dawud 5073](https://sunnah.com/abudawud:5073), Da'if (Al-Albani) | Graded weak or fabricated. Abu Dawud's wording is shorter than the one shown. |
| 61 | Evening Tahleel — 100x | 100 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 3293](https://sunnah.com/bukhari:3293), Sahih | The hadith says 100 times in a day. The old claim of protection until morning is not in it. |
| 62 | Amsayna upon Islam | 1 | Verified | Matched | Needs Amharic review | [Hisn al-Muslim 90 (Ahmad)](https://sunnah.com/hisn:90), Grade not stated there | Evening form given in the footnote of Hisn al-Muslim. The last phrases are left out. |
| 63 | Seeking Forgiveness — 100x | 100 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6307](https://sunnah.com/bukhari:6307), Sahih | Same as 14: the count of 100 a day is in Muslim 2702. |
| 64 | SubhanAllah After Salah | 33 | Verified | Matched | Needs Amharic review | [Sahih Muslim 597](https://sunnah.com/muslim:597a), Sahih |  |
| 65 | Alhamdulillah After Salah | 33 | Verified | Matched | Needs Amharic review | [Sahih Muslim 597](https://sunnah.com/muslim:597a), Sahih |  |
| 66 | Allahu Akbar After Salah | 34 | Verified | Matched | Needs Amharic review | [Sahih Muslim 596](https://sunnah.com/muslim:596), Sahih | 34 times is in Muslim 596. The old reward belongs to Muslim 597, with 33. |
| 67 | Dua After Salah | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 1522](https://sunnah.com/abudawud:1522), Sahih (Al-Albani) |  |
| 68 | La ilaha illallah After Salah | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 844](https://sunnah.com/bukhari:844), Sahih | The old reward is not in this hadith. |
| 69 | Dust Your Bed | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3401](https://sunnah.com/tirmidhi:3401), Hasan (Al-Albani) | Also in Bukhari 6320 with slightly different wording. |
| 70 | Last Two Ayahs of Al-Baqarah | 1 | Verified | Matched | Published | [Sahih al-Bukhari 5009](https://sunnah.com/bukhari:5009), Sahih |  |
| 71 | Sleeping Tasbeeh | 100 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 5362](https://sunnah.com/bukhari:5362), Sahih | Same dhikr as 28. |
| 72 | Al-Ikhlas Before Sleep | 3 | Verified | Matched | Published | [Sahih al-Bukhari 5017](https://sunnah.com/bukhari:5017), Sahih | The hadith recites all three last surahs (see 24). |
| 73 | Before Wudu | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 101](https://sunnah.com/abudawud:101), Sahih (Al-Albani) | The hadith says to mention the name of Allah. |
| 74 | After Wudu Shahada | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 234](https://sunnah.com/muslim:234), Sahih |  |
| 75 | After Wudu Dua | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 55](https://sunnah.com/tirmidhi:55), Sahih (Al-Albani) |  |
| 76 | Entering the Bathroom | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 142](https://sunnah.com/bukhari:142), Sahih | “In the name of Allah” was removed from the text because it is not in this hadith. |
| 77 | Leaving the Bathroom | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 30](https://sunnah.com/abudawud:30), Sahih (Al-Albani) |  |
| 78 | Entering the Market | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3428](https://sunnah.com/tirmidhi:3428), Hasan (Al-Albani) |  |
| 79 | When It Rains | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 1032](https://sunnah.com/bukhari:1032), Sahih | The Arabic print compared has the last two words only; its English translation includes “O Allah”. |
| 80 | During Thunder | 1 | Verified | Matched | Needs Amharic review | [Muwatta Malik 56:26](https://sunnah.com/malik/56/26), Sahih as a companion's words (Al-Albani) | Not a saying of the Prophet ﷺ. Arabic compared with Hisn al-Muslim 168. |
| 81 | For the Traveler | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 1342](https://sunnah.com/muslim:1342), Sahih | Part of a longer dua. |
| 82 | When Angry | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 6115](https://sunnah.com/bukhari:6115), Sahih | Reference corrected. |
| 83 | When Seeing Something Pleasing | 1 | Verified | Matched | Needs Amharic review | [Sunan Ibn Majah 3803](https://sunnah.com/ibnmajah:3803), Hasan (Al-Albani) |  |
| 84 | When Something Bad Happens | 1 | Verified | Matched | Needs Amharic review | [Sahih Muslim 918](https://sunnah.com/muslim:918a), Sahih |  |
| 85 | Visiting the Sick | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 5656](https://sunnah.com/bukhari:5656), Sahih | Reference corrected. |
| 86 | Congratulating Newlyweds | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 2130](https://sunnah.com/abudawud:2130), Sahih (Al-Albani) |  |
| 87 | Dua After the Adhan | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 614](https://sunnah.com/bukhari:614), Sahih | “al-wasilah” was wrongly translated as intercession. |
| 88 | Blessings on the Prophet After the Adhan | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 3370](https://sunnah.com/bukhari:3370), Sahih | The first half of the prayer. Sending blessings after the adhan is in Muslim 384. |
| 89 | When Seeing the Crescent | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3451](https://sunnah.com/tirmidhi:3451), Sahih (Al-Albani) | One word corrected to match the source. |
| 90 | Dua at Iftar Time | 1 | Needs source verification | Matched | Needs Amharic review | [Sunan Ibn Majah 1753](https://sunnah.com/ibnmajah:1753), Da'if (Al-Albani) | Graded weak or fabricated. Same as 32. |
| 91 | When Giving Zakat | 1 | Needs source verification | Matched | Needs Amharic review | [Sunan Ibn Majah 1797](https://sunnah.com/ibnmajah:1797), Mawdu` (Al-Albani) | Graded weak or fabricated. The report is graded fabricated by Al-Albani. |
| 92 | Dua of Yunus — Distress | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3505](https://sunnah.com/tirmidhi:3505), Sahih (Darussalam) |  |
| 93 | Protection for Children | 1 | Verified | Matched | Needs Amharic review | [Sunan Abi Dawud 4737](https://sunnah.com/abudawud:4737), Sahih (Al-Albani) | Also in Bukhari 3371. |
| 94 | Before Intimacy | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 141](https://sunnah.com/bukhari:141), Sahih |  |
| 95 | Fear & Anxiety | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 4563](https://sunnah.com/bukhari:4563), Sahih | Same as 48. |
| 96 | Morning & Evening — 3 Quls | 3 | Verified | Matched | Published | [Sunan Abi Dawud 5082](https://sunnah.com/abudawud:5082), Hasan (Al-Albani) |  |
| 97 | Against Evil Eye — Ruqyah | 1 | Verified | Matched | Needs Amharic review | [Sahih al-Bukhari 3371](https://sunnah.com/bukhari:3371), Sahih | Same words as 46. |
| 98 | When Frightened in Sleep | 1 | Verified | Matched | Needs Amharic review | [Jami` at-Tirmidhi 3528](https://sunnah.com/tirmidhi:3528), Hasan (Al-Albani) | Wording corrected to match the source. |
| 99 | Seeking Knowledge Dua | 1 | Verified | Matched | Needs Amharic review | [Sunan Ibn Majah 925](https://sunnah.com/ibnmajah:925), Sahih (Al-Albani) | Said after the Fajr prayer. |
| 100 | Dua Between Adhan & Iqamah | 1 | Needs source verification | Matched | Needs Amharic review | [Sunan Abi Dawud 521](https://sunnah.com/abudawud:521) | The hadith says dua between the adhan and iqamah is not turned back, but names no words. The words shown come from another report (see 32). |

## Still to do

- A scholar or student of hadith decides what to do with the entries marked `Needs source verification`: keep them with the warning, replace them or remove them. The form is [AZKAR_REVIEW.md](AZKAR_REVIEW.md).
- A fluent Amharic reader reviews the Amharic. A fluent Arabic reader reviews the Arabic titles and vowel marks.
- Entries that repeat the same words for another occasion: 7 and 10; 14 and 63; 18, 28 and 71; 32, 90 and 100; 46 and 97; 47 and 96; 48 and 95.

When an entry changes, update `frontend/src/data/azkarSources.ts` and this table together. A test compares the two.
