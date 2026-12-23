/**
 * verified: the Arabic was matched against the linked report and the meaning, count and use were compared with it.
 * weak: the words are in the linked report, but it is graded weak or fabricated.
 * unverified: no report was found that supports the words in this use.
 *
 * This was a comparison with published texts, not a review by a scholar.
 */
export type AzkarStatus = 'verified' | 'weak' | 'unverified';

export interface AzkarSource {
  status: AzkarStatus;
  reference?: string;
  grade?: string;
  url?: string;
  /** What the source promises. Only kept for verified entries. */
  reward?: string;
  /** Our words, not the source's: the situation in the report, where the reward alone would not make sense. */
  rewardContext?: string;
  /** What was corrected or is still open, for reviewers. */
  note?: string;
}

export const AZKAR_SOURCES: Record<number, AzkarSource> = {
  1: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6306',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6306',
    reward: 'Whoever says it with conviction in the morning and dies that day enters Paradise.',
    note: 'A missing word was restored from the source.'
  },
  2: {
    status: 'verified',
    reference: 'Sahih Muslim 2723',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:2723',
    note: 'The opening of a longer dua. The old reward text had no source and was removed.'
  },
  3: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5088',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5088',
    reward: 'Nothing will harm you until evening.'
  },
  4: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6405',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6405',
    reward: 'Sins forgiven even if like the foam of the sea.'
  },
  5: { status: 'verified', reference: 'Sunan Abi Dawud 5068', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/abudawud:5068' },
  6: {
    status: 'weak',
    reference: 'Sunan Abi Dawud 5084',
    grade: 'Da\'if (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5084',
    note: 'Arabic matches the report, which is graded weak.'
  },
  7: {
    status: 'verified',
    reference: 'Sahih Muslim 2708',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:2708',
    reward: 'Nothing will harm him until he leaves that place.',
    note: 'Listed before as a morning dhikr against the evil eye, three times. The hadith is about stopping at a place, so the title, category and count were corrected.'
  },
  8: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5077',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5077',
    reward: 'Like freeing a slave from the children of Isma\'il; ten good deeds written, ten bad deeds removed, ten degrees raised, and a guard from Satan until evening.',
    note: 'The old reward belonged to saying it 100 times.'
  },
  9: {
    status: 'verified',
    reference: 'Sahih Muslim 2723',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:2723',
    note: 'The opening of a longer dua.'
  },
  10: {
    status: 'verified',
    reference: 'Sahih Muslim 2709',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:2709',
    reward: 'It would not have harmed you.',
    rewardContext: 'A man said that a scorpion had stung him in the night. The Prophet ﷺ told him that if he had said these words in the evening:',
    note: 'Said in the evening in Muslim 2709; three times in Tirmidhi 3604, which At-Tirmidhi graded hasan.'
  },
  11: { status: 'verified', reference: 'Sahih Muslim 2692', grade: 'Sahih', url: 'https://sunnah.com/muslim:2692' },
  12: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5088',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5088',
    reward: 'Nothing will harm you until morning.'
  },
  13: {
    status: 'verified',
    reference: 'Jami` at-Tirmidhi 3391',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3391',
    note: 'Last word corrected to match the evening wording of the source.'
  },
  14: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6307',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6307',
    note: 'The words are in Bukhari 6307 (more than 70 times a day); the count of 100 a day is in Muslim 2702. Neither ties it to the evening.'
  },
  15: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5074',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5074',
    note: 'The count was three without a source, corrected to one. The opening of a longer dua.'
  },
  16: {
    status: 'unverified',
    reference: 'Sahih al-Bukhari 2311',
    url: 'https://sunnah.com/bukhari:2311',
    note: 'The hadith is about bedtime, not the evening. The Quran text itself is correct.'
  },
  17: {
    status: 'verified',
    reference: 'Sahih Muslim 591',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:591',
    note: 'The phrase was printed three times and also counted three times; now it is said three times.'
  },
  18: {
    status: 'verified',
    reference: 'Sahih Muslim 596',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:596',
    reward: 'Whoever says them after each prayer will not be disappointed.',
    note: 'The old reward belongs to the 33/33/33 wording in Muslim 597.'
  },
  19: {
    status: 'verified',
    reference: 'Bulugh al-Maram 326 (An-Nasa\'i)',
    grade: 'Sahih (Ibn Hibban)',
    url: 'https://sunnah.com/bulugh:326',
    reward: 'Nothing keeps him from entering Paradise except death.'
  },
  20: {
    status: 'verified',
    reference: 'Sahih Muslim 593',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:593',
    note: 'The old reward is not in this hadith. The opening of a longer dua.'
  },
  21: { status: 'verified', reference: 'Sahih Muslim 592', grade: 'Sahih', url: 'https://sunnah.com/muslim:592' },
  22: {
    status: 'unverified',
    reference: 'Sunan Abi Dawud 1523; Sahih al-Bukhari 5013',
    url: 'https://sunnah.com/abudawud:1523',
    note: 'Abu Dawud 1523 says to recite the Mu`awwidhat after each prayer, once. Bukhari 5013 says Al-Ikhlas equals a third of the Quran. Neither sets Al-Ikhlas alone three times after prayer; count corrected to one.'
  },
  23: { status: 'verified', reference: 'Sahih al-Bukhari 6324', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6324' },
  24: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 5017',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:5017',
    note: 'The old reward belongs to the morning and evening recitation.'
  },
  25: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5045',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5045',
    note: 'Count corrected from one to three.'
  },
  26: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 2311',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:2311',
    reward: 'Allah sends a guardian and no devil comes near you until morning.'
  },
  27: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6313',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6313',
    note: 'The opening of a longer dua.'
  },
  28: { status: 'verified', reference: 'Sahih al-Bukhari 6318', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6318', note: 'Same dhikr as 71.' },
  29: { status: 'verified', reference: 'Sunan Abi Dawud 2357', grade: 'Hasan (Al-Albani)', url: 'https://sunnah.com/abudawud:2357' },
  30: { status: 'unverified', note: 'No hadith found for these words. The intention is made in the heart.' },
  31: {
    status: 'verified',
    reference: 'Sunan Ibn Majah 3850',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/ibnmajah:3850',
    note: 'Tirmidhi 3513 has the same dua with one more word. The old line calling it the best dua was not in the source.'
  },
  32: {
    status: 'weak',
    reference: 'Sunan Ibn Majah 1753',
    grade: 'Da\'if (Al-Albani)',
    url: 'https://sunnah.com/ibnmajah:1753',
    note: 'Words of the companion Abdullah bin Amr when breaking the fast, not a suhoor dua. Title corrected.'
  },
  33: { status: 'unverified', note: 'No source found in the collections compared. It is not an intention for Taraweeh, so the title was corrected.' },
  34: {
    status: 'weak',
    reference: 'Sunan Abi Dawud 5096',
    grade: 'Da\'if (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5096',
    note: 'A missing word was restored from the source.'
  },
  35: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5095',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5095',
    reward: 'Guided, sufficed, and protected; devils move away.',
    note: 'One letter corrected to match the source.'
  },
  36: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 5376',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:5376',
    note: 'The hadith says to mention the name of Allah.'
  },
  37: {
    status: 'verified',
    reference: 'Jami` at-Tirmidhi 3458',
    grade: 'Hasan (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3458',
    reward: 'Past sins forgiven.'
  },
  38: { status: 'verified', reference: 'Sahih Muslim 713', grade: 'Sahih', url: 'https://sunnah.com/muslim:713a' },
  39: { status: 'verified', reference: 'Sahih Muslim 713', grade: 'Sahih', url: 'https://sunnah.com/muslim:713a' },
  40: {
    status: 'verified',
    reference: 'Sahih Muslim 1342',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:1342',
    note: 'The opening of a longer dua, from Quran 43:13.'
  },
  41: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 4020',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:4020',
    note: 'A missing word was restored from the source.'
  },
  42: { status: 'unverified', note: 'No report found that ties these words to looking in a mirror in the collections compared.' },
  43: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6224',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6224',
    note: 'The missing end of the reply was added.'
  },
  44: { status: 'verified', reference: 'Sahih al-Bukhari 5750', grade: 'Sahih', url: 'https://sunnah.com/bukhari:5750' },
  45: { status: 'verified', reference: 'Sahih al-Bukhari 6369', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6369' },
  46: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 3371',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:3371',
    note: 'Wording corrected; the count of three had no source. Same words as 97.'
  },
  47: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5082',
    grade: 'Hasan (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5082',
    reward: 'They will suffice you against everything.',
    note: 'Three times, morning and evening. Same as 96.'
  },
  48: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 4563',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:4563',
    note: 'Also Quran 3:173. The count of seven had no source.'
  },
  49: { status: 'verified', reference: 'Sahih al-Bukhari 6369', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6369' },
  50: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6384',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6384',
    reward: 'A treasure from the treasures of Paradise.',
    note: 'The count of 33 had no source.'
  },
  51: {
    status: 'weak',
    reference: 'Jami` at-Tirmidhi 3389',
    grade: 'Da\'if (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3389',
    note: 'At-Tirmidhi graded it hasan gharib. It is about the evening, and gives no count of three.'
  },
  52: {
    status: 'verified',
    reference: 'Hisn al-Muslim 90 (Ahmad)',
    grade: 'Grade not stated there',
    url: 'https://sunnah.com/hisn:90',
    note: 'Compared with Hisn al-Muslim, not with Musnad Ahmad itself. The last phrase is left out.'
  },
  53: {
    status: 'weak',
    reference: 'Sunan Abi Dawud 5073',
    grade: 'Da\'if (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5073',
    note: 'Abu Dawud\'s wording is shorter than the one shown.'
  },
  54: { status: 'verified', reference: 'Sahih Muslim 2726', grade: 'Sahih', url: 'https://sunnah.com/muslim:2726' },
  55: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 3293',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:3293',
    reward: 'Protection from Shaytan until evening; equivalent to freeing ten slaves.'
  },
  56: {
    status: 'verified',
    reference: 'Hisn al-Muslim 88 (Al-Hakim)',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/hisn:88',
    note: 'Compared with Hisn al-Muslim, not with Al-Hakim itself.'
  },
  57: { status: 'verified', reference: 'Sunan Abi Dawud 5090', grade: 'Hasan (Al-Albani)', url: 'https://sunnah.com/abudawud:5090' },
  58: {
    status: 'weak',
    reference: 'Sunan Abi Dawud 5081',
    grade: 'Mawdu` (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5081',
    note: 'The words are Quran 9:129, but the report about saying them seven times is graded fabricated by Al-Albani.'
  },
  59: {
    status: 'weak',
    reference: 'Jami` at-Tirmidhi 3389',
    grade: 'Da\'if (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3389',
    note: 'At-Tirmidhi graded it hasan gharib. It gives no count of three.'
  },
  60: {
    status: 'weak',
    reference: 'Sunan Abi Dawud 5073',
    grade: 'Da\'if (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5073',
    note: 'Abu Dawud\'s wording is shorter than the one shown.'
  },
  61: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 3293',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:3293',
    note: 'The hadith says 100 times in a day. The old claim of protection until morning is not in it.'
  },
  62: {
    status: 'verified',
    reference: 'Hisn al-Muslim 90 (Ahmad)',
    grade: 'Grade not stated there',
    url: 'https://sunnah.com/hisn:90',
    note: 'Evening form given in the footnote of Hisn al-Muslim. The last phrases are left out.'
  },
  63: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6307',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6307',
    note: 'Same as 14: the count of 100 a day is in Muslim 2702.'
  },
  64: { status: 'verified', reference: 'Sahih Muslim 597', grade: 'Sahih', url: 'https://sunnah.com/muslim:597a' },
  65: { status: 'verified', reference: 'Sahih Muslim 597', grade: 'Sahih', url: 'https://sunnah.com/muslim:597a' },
  66: {
    status: 'verified',
    reference: 'Sahih Muslim 596',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:596',
    note: '34 times is in Muslim 596. The old reward belongs to Muslim 597, with 33.'
  },
  67: { status: 'verified', reference: 'Sunan Abi Dawud 1522', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/abudawud:1522' },
  68: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 844',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:844',
    note: 'The old reward is not in this hadith.'
  },
  69: {
    status: 'verified',
    reference: 'Jami` at-Tirmidhi 3401',
    grade: 'Hasan (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3401',
    note: 'Also in Bukhari 6320 with slightly different wording.'
  },
  70: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 5009',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:5009',
    reward: 'They will suffice him.'
  },
  71: { status: 'verified', reference: 'Sahih al-Bukhari 5362', grade: 'Sahih', url: 'https://sunnah.com/bukhari:5362', note: 'Same dhikr as 28.' },
  72: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 5017',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:5017',
    note: 'The hadith recites all three last surahs (see 24).'
  },
  73: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 101',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:101',
    note: 'The hadith says to mention the name of Allah.'
  },
  74: { status: 'verified', reference: 'Sahih Muslim 234', grade: 'Sahih', url: 'https://sunnah.com/muslim:234' },
  75: { status: 'verified', reference: 'Jami` at-Tirmidhi 55', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/tirmidhi:55' },
  76: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 142',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:142',
    note: '“In the name of Allah” was removed from the text because it is not in this hadith.'
  },
  77: { status: 'verified', reference: 'Sunan Abi Dawud 30', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/abudawud:30' },
  78: {
    status: 'verified',
    reference: 'Jami` at-Tirmidhi 3428',
    grade: 'Hasan (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3428',
    reward: 'A million good deeds recorded and a million bad deeds wiped away.'
  },
  79: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 1032',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:1032',
    note: 'The Arabic print compared has the last two words only; its English translation includes “O Allah”.'
  },
  80: {
    status: 'verified',
    reference: 'Muwatta Malik 56:26',
    grade: 'Sahih as a companion\'s words (Al-Albani)',
    url: 'https://sunnah.com/malik/56/26',
    note: 'Not a saying of the Prophet ﷺ. Arabic compared with Hisn al-Muslim 168.'
  },
  81: { status: 'verified', reference: 'Sahih Muslim 1342', grade: 'Sahih', url: 'https://sunnah.com/muslim:1342', note: 'Part of a longer dua.' },
  82: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 6115',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6115',
    reward: 'What he feels would leave him.',
    note: 'Reference corrected.'
  },
  83: { status: 'verified', reference: 'Sunan Ibn Majah 3803', grade: 'Hasan (Al-Albani)', url: 'https://sunnah.com/ibnmajah:3803' },
  84: { status: 'verified', reference: 'Sahih Muslim 918', grade: 'Sahih', url: 'https://sunnah.com/muslim:918a' },
  85: { status: 'verified', reference: 'Sahih al-Bukhari 5656', grade: 'Sahih', url: 'https://sunnah.com/bukhari:5656', note: 'Reference corrected.' },
  86: { status: 'verified', reference: 'Sunan Abi Dawud 2130', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/abudawud:2130' },
  87: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 614',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:614',
    note: '“al-wasilah” was wrongly translated as intercession.'
  },
  88: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 3370',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:3370',
    note: 'The first half of the prayer. Sending blessings after the adhan is in Muslim 384.'
  },
  89: {
    status: 'verified',
    reference: 'Jami` at-Tirmidhi 3451',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3451',
    note: 'One word corrected to match the source.'
  },
  90: { status: 'weak', reference: 'Sunan Ibn Majah 1753', grade: 'Da\'if (Al-Albani)', url: 'https://sunnah.com/ibnmajah:1753', note: 'Same as 32.' },
  91: {
    status: 'weak',
    reference: 'Sunan Ibn Majah 1797',
    grade: 'Mawdu` (Al-Albani)',
    url: 'https://sunnah.com/ibnmajah:1797',
    note: 'The report is graded fabricated by Al-Albani.'
  },
  92: {
    status: 'verified',
    reference: 'Jami` at-Tirmidhi 3505',
    grade: 'Sahih (Darussalam)',
    url: 'https://sunnah.com/tirmidhi:3505',
    reward: 'Allah answers the distressed who calls with this dua.'
  },
  93: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 4737',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/abudawud:4737',
    reward: 'The Prophet ﷺ used this for Hasan and Husayn.',
    note: 'Also in Bukhari 3371.'
  },
  94: {
    status: 'verified',
    reference: 'Sahih al-Bukhari 141',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:141',
    reward: 'Shaytan will never harm the child born from it.'
  },
  95: { status: 'verified', reference: 'Sahih al-Bukhari 4563', grade: 'Sahih', url: 'https://sunnah.com/bukhari:4563', note: 'Same as 48.' },
  96: {
    status: 'verified',
    reference: 'Sunan Abi Dawud 5082',
    grade: 'Hasan (Al-Albani)',
    url: 'https://sunnah.com/abudawud:5082',
    reward: 'They will suffice you against everything.'
  },
  97: { status: 'verified', reference: 'Sahih al-Bukhari 3371', grade: 'Sahih', url: 'https://sunnah.com/bukhari:3371', note: 'Same words as 46.' },
  98: {
    status: 'verified',
    reference: 'Jami` at-Tirmidhi 3528',
    grade: 'Hasan (Al-Albani)',
    url: 'https://sunnah.com/tirmidhi:3528',
    note: 'Wording corrected to match the source.'
  },
  99: {
    status: 'verified',
    reference: 'Sunan Ibn Majah 925',
    grade: 'Sahih (Al-Albani)',
    url: 'https://sunnah.com/ibnmajah:925',
    note: 'Said after the Fajr prayer.'
  },
  100: {
    status: 'unverified',
    reference: 'Sunan Abi Dawud 521',
    url: 'https://sunnah.com/abudawud:521',
    note: 'The hadith says dua between the adhan and iqamah is not turned back, but names no words. The words shown come from another report (see 32).'
  }
};
