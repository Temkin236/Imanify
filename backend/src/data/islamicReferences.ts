/**
 * Curated Quran and Hadith references for the assistant.
 * Retrieval over this list is keyword matching, not semantic search.
 */

export interface QuranReference {
  surah: number;
  surahName: string;
  surahNameAr?: string;
  ayah: number;
  arabic: string;
  english: string;
  amharic?: string;
  topics: string[];
}

export interface HadithReference {
  id: string;
  arabic?: string;
  english: string;
  narrator: string;
  source: string;
  grade: 'Sahih' | 'Hasan';
  url?: string;
  topics: string[];
}

export const QURAN_REFERENCES: QuranReference[] = [
  {
    surah: 1, surahName: 'Al-Fatiha', surahNameAr: 'الفاتحة', ayah: 6,
    arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    english: 'Guide us to the straight path.',
    amharic: 'ቀጥተኛውን መንገድ ምራን።',
    topics: ['guidance', 'lost', 'hidayah', 'path', 'confused']
  },
  {
    surah: 2, surahName: 'Al-Baqarah', surahNameAr: 'البقرة', ayah: 286,
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    english: 'Allah does not burden a soul beyond that it can bear.',
    topics: ['anxiety', 'worry', 'stress', 'hardship', 'capacity', 'overwhelmed']
  },
  {
    surah: 3, surahName: 'Al-Imran', surahNameAr: 'آل عمران', ayah: 173,
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    english: 'Sufficient for us is Allah, and [He is] the best Disposer of affairs.',
    topics: ['trust', 'fear', 'anxiety', 'protection', 'tawakkul', 'worried']
  },
  {
    surah: 13, surahName: 'Ar-Ra\'d', surahNameAr: 'الرعد', ayah: 28,
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    english: 'Verily, in the remembrance of Allah do hearts find rest.',
    topics: ['anxiety', 'peace', 'dhikr', 'remembrance', 'calm', 'rest', 'worried']
  },
  {
    surah: 14, surahName: 'Ibrahim', surahNameAr: 'إبراهيم', ayah: 7,
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    english: 'If you are grateful, I will surely increase you [in favor].',
    topics: ['grateful', 'gratitude', 'shukr', 'thankful', 'blessings']
  },
  {
    surah: 39, surahName: 'Az-Zumar', surahNameAr: 'الزمر', ayah: 53,
    arabic: 'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',
    english: 'Do not despair of the mercy of Allah.',
    topics: ['sad', 'despair', 'hope', 'mercy', 'depressed', 'grief']
  },
  {
    surah: 65, surahName: 'At-Talaq', surahNameAr: 'الطلاق', ayah: 3,
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    english: 'And whoever relies upon Allah — then He is sufficient for him.',
    topics: ['trust', 'tawakkul', 'lost', 'guidance', 'reliance']
  },
  {
    surah: 94, surahName: 'Ash-Sharh', surahNameAr: 'الشرح', ayah: 5,
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
    english: 'For indeed, with hardship comes ease.',
    topics: ['sad', 'hardship', 'difficulty', 'comfort', 'ease', 'pain', 'grief']
  },
  {
    surah: 94, surahName: 'Ash-Sharh', surahNameAr: 'الشرح', ayah: 6,
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    english: 'Indeed, with hardship comes ease.',
    topics: ['sad', 'hardship', 'difficulty', 'comfort', 'ease']
  },
  {
    surah: 2, surahName: 'Al-Baqarah', surahNameAr: 'البقرة', ayah: 152,
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ',
    english: 'So remember Me; I will remember you.',
    topics: ['dhikr', 'remembrance', 'grateful', 'worship']
  },
  {
    surah: 20, surahName: 'Ta-Ha', surahNameAr: 'طه', ayah: 114,
    arabic: 'رَبِّ زِدْنِي عِلْمًا',
    english: 'My Lord, increase me in knowledge.',
    topics: ['knowledge', 'learning', 'student', 'ilm']
  },
  {
    surah: 2, surahName: 'Al-Baqarah', surahNameAr: 'البقرة', ayah: 255,
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...',
    english: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence... (Ayat al-Kursi)',
    topics: ['protection', 'sleep', 'kursi', 'night', 'safety']
  },
  {
    surah: 2, surahName: 'Al-Baqarah', surahNameAr: 'البقرة', ayah: 183,
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ',
    english: 'O you who believe! Fasting is prescribed for you as it was prescribed for those before you.',
    topics: ['ramadan', 'fasting', 'sawm', 'iftar']
  },
  {
    surah: 2, surahName: 'Al-Baqarah', surahNameAr: 'البقرة', ayah: 186,
    arabic: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ',
    english: 'And when My servants ask you concerning Me — indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.',
    topics: ['dua', 'prayer', 'supplication', 'closeness', 'anxiety']
  },
  {
    surah: 55, surahName: 'Ar-Rahman', surahNameAr: 'الرحمن', ayah: 13,
    arabic: 'فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ',
    english: 'So which of the favors of your Lord would you deny?',
    topics: ['grateful', 'gratitude', 'blessings', 'shukr']
  }
];

/**
 * Each entry was checked against its page on sunnah.com on 2026-12-22. The English is a
 * close paraphrase, so show the source link next to it. Check the page before adding one.
 */
export const HADITH_REFERENCES: HadithReference[] = [
  {
    id: 'bukhari-6306',
    english: 'Whoever says Sayyid al-Istighfar ("O Allah, You are my Lord. None has the right to be worshipped except You...") with conviction during the day and dies that day before evening will be among the people of Paradise, and likewise whoever says it at night and dies before morning.',
    narrator: 'Shaddad bin Aws',
    source: 'Sahih al-Bukhari 6306',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6306',
    topics: ['forgiveness', 'morning', 'evening', 'istighfar', 'repentance']
  },
  {
    id: 'bukhari-6369',
    english: 'The Prophet ﷺ used to say: "O Allah, I seek refuge with You from worry and grief, from incapacity and laziness, from cowardice and miserliness, from being heavily in debt and from being overpowered by men."',
    narrator: 'Anas bin Malik',
    source: 'Sahih al-Bukhari 6369',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6369',
    topics: ['anxiety', 'worry', 'grief', 'sad', 'stress', 'debt', 'laziness']
  },
  {
    id: 'bukhari-5641',
    english: 'No fatigue, illness, sorrow, sadness, hurt or distress befalls a Muslim, even the prick of a thorn, except that Allah expiates some of his sins for it.',
    narrator: 'Abu Sa\'id al-Khudri and Abu Hurairah',
    source: 'Sahih al-Bukhari 5641',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:5641',
    topics: ['sad', 'pain', 'hardship', 'comfort', 'illness', 'sickness']
  },
  {
    id: 'bukhari-6405',
    english: 'Whoever says "SubhanAllahi wa bihamdihi" one hundred times a day will be forgiven all his sins, even if they were as much as the foam of the sea.',
    narrator: 'Abu Hurairah',
    source: 'Sahih al-Bukhari 6405',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6405',
    topics: ['dhikr', 'forgiveness', 'tasbeeh', 'remembrance']
  },
  {
    id: 'bukhari-6384',
    english: 'The Prophet ﷺ told Abu Musa to say "La hawla wa la quwwata illa billah", for it is one of the treasures of Paradise.',
    narrator: 'Abu Musa al-Ash\'ari',
    source: 'Sahih al-Bukhari 6384',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6384',
    topics: ['dhikr', 'anxiety', 'strength', 'hardship']
  },
  {
    id: 'tirmidhi-3575',
    english: 'Recite Al-Ikhlas and the two protective surahs (Al-Falaq and An-Nas) three times in the morning and the evening. They will suffice you against everything.',
    narrator: 'Abdullah bin Khubaib',
    source: 'Jami\' at-Tirmidhi 3575, Sunan Abi Dawud 5082',
    grade: 'Hasan',
    url: 'https://sunnah.com/tirmidhi:3575',
    topics: ['protection', 'morning', 'evening']
  },
  {
    id: 'muslim-918',
    english: 'When a Muslim is struck by a calamity and says what Allah has commanded, "Inna lillahi wa inna ilayhi raji\'un. O Allah, reward me in my affliction and replace it with something better", Allah will give him something better in exchange.',
    narrator: 'Umm Salamah',
    source: 'Sahih Muslim 918',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:918a',
    topics: ['sad', 'loss', 'patience', 'sabr', 'grief', 'calamity']
  },
  {
    id: 'muslim-234',
    english: 'Whoever performs wudu well and then testifies that there is no god but Allah and that Muhammad is His servant and messenger, the eight gates of Paradise are opened for him and he may enter by whichever he wishes.',
    narrator: 'Umar bin al-Khattab',
    source: 'Sahih Muslim 234',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:234a',
    topics: ['wudu', 'ablution', 'prayer']
  },
  {
    id: 'bukhari-38',
    english: 'Whoever fasts the month of Ramadan out of sincere faith and hoping for Allah\'s reward, all his past sins will be forgiven.',
    narrator: 'Abu Hurairah',
    source: 'Sahih al-Bukhari 38',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:38',
    topics: ['ramadan', 'fasting', 'sawm']
  },
  {
    id: 'muslim-1151',
    english: 'There are two occasions of joy for one who fasts: joy when he breaks his fast and joy when he meets his Lord.',
    narrator: 'Abu Hurairah',
    source: 'Sahih Muslim 1151',
    grade: 'Sahih',
    url: 'https://sunnah.com/muslim:1151e',
    topics: ['ramadan', 'iftar', 'fasting']
  },
  {
    id: 'abudawud-5090',
    english: 'The supplication of the distressed is: "O Allah, Your mercy is what I hope for. Do not leave me to myself for an instant..."',
    narrator: 'Abu Bakrah',
    source: 'Sunan Abi Dawud 5090',
    grade: 'Hasan',
    url: 'https://sunnah.com/abudawud:5090',
    topics: ['sad', 'distress', 'anxiety', 'grief']
  },
  {
    id: 'tirmidhi-2516',
    english: '"Be mindful of Allah and He will protect you." The Prophet ﷺ taught Ibn Abbas to ask of Allah alone, to seek help from Allah alone, and that nothing reaches anyone except what Allah has written.',
    narrator: 'Abdullah bin Abbas',
    source: 'Jami\' at-Tirmidhi 2516',
    grade: 'Hasan',
    url: 'https://sunnah.com/tirmidhi:2516',
    topics: ['guidance', 'lost', 'trust', 'tawakkul', 'reliance', 'destiny']
  },
  {
    id: 'bukhari-6464',
    english: 'The most beloved deeds to Allah are the most regular and constant, even if they are little.',
    narrator: 'Aishah',
    source: 'Sahih al-Bukhari 6464',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:6464',
    topics: ['consistency', 'habit', 'focus', 'prayer', 'worship']
  },
  {
    id: 'bukhari-5027',
    english: 'The best among you are those who learn the Quran and teach it.',
    narrator: 'Uthman bin Affan',
    source: 'Sahih al-Bukhari 5027',
    grade: 'Sahih',
    url: 'https://sunnah.com/bukhari:5027',
    topics: ['quran', 'learning', 'teaching', 'recitation']
  }
];

/** Topic → primary references for mood buttons */
export const TOPIC_PRESETS: Record<string, { quran: string[]; hadith: string[] }> = {
  anxious: {
    quran: ['13:28', '2:286', '3:173', '2:186'],
    hadith: ['bukhari-6369', 'bukhari-6384', 'abudawud-5090']
  },
  grateful: {
    quran: ['14:7', '55:13', '2:152'],
    hadith: ['bukhari-6405']
  },
  sad: {
    quran: ['94:5', '94:6', '39:53'],
    hadith: ['bukhari-5641', 'muslim-918', 'abudawud-5090']
  },
  lost: {
    quran: ['1:6', '65:3', '2:186'],
    hadith: ['tirmidhi-2516']
  },
  ramadan: {
    quran: ['2:183', '2:186'],
    hadith: ['bukhari-38', 'muslim-1151']
  },
  prayer: {
    quran: ['2:186'],
    hadith: ['bukhari-6464', 'muslim-234']
  },
  protection: {
    quran: ['2:255', '3:173'],
    hadith: ['tirmidhi-3575', 'bukhari-6384']
  }
};

export function quranKey(surah: number, ayah: number): string {
  return `${surah}:${ayah}`;
}
