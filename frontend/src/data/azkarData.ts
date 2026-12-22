import type { AzkarItem } from '../types';

/**
 * One hundred azkar. Where each text, count and reference comes from is recorded
 * in azkarSources.ts. The Amharic meanings and the Amharic and Arabic titles are
 * drafts that a fluent reader has not reviewed yet. For Quran passages the app
 * shows the published translations in azkarQuran.json instead.
 */
export const AZKAR: AzkarItem[] = [
  {
    id: 1, category: 'morning', count: 1,
    title_en: 'Sayyid al-Istighfar',
    title_am: 'የይቅርታ ልመናዎች ሁሉ አለቃ',
    title_ar: 'سيد الاستغفار',
    arabic: 'اللّهُمَّ أَنْتَ رَبِّي لا إلهَ إلا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لا يَغْفِرُ الذُّنُوبَ إِلا أَنْتَ',
    transliteration: 'Allahumma anta Rabbi la ilaha illa anta, khalaqtani wa ana abduka...',
    english: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant. I keep Your covenant and promise as much as I can. I seek refuge in You from the evil I have done. I acknowledge Your blessing upon me, and I acknowledge my sin to You. Forgive me, for none forgives sins except You.',
    amharic: 'አላህ ሆይ! አንተ ጌታዬ ነህ። ከአንተ በስተቀር በእውነት የሚመለክ አምላክ የለም። ፈጠርከኝ፤ እኔም ባሪያህ ነኝ። በቻልኩት መጠን በቃል ኪዳንህና በተስፋህ ላይ ነኝ። ከሠራሁት ነገር ክፋት በአንተ እጠበቃለሁ። በእኔ ላይ ያለህን ጸጋ አምናለሁ፤ ኃጢአቴንም አምናለሁ። ስለዚህ ማረኝ፤ ከአንተ በስተቀር ኃጢአትን የሚምር የለምና።'
  },
  {
    id: 2, category: 'morning', count: 1,
    title_en: 'Morning Renewal',
    title_am: 'የጠዋት ዚክር',
    title_ar: 'ذكر الصباح',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لا إِلَهَ إِلا اللَّهُ وَحْدَهُ لا شَرِيكَ لَهُ',
    transliteration: 'Asbahna wa asbahal-mulku lillah, walhamdu lillah...',
    english: 'We have reached the morning, and the whole kingdom has reached the morning belonging to Allah. All praise is for Allah. None has the right to be worshipped except Allah alone, without partner.',
    amharic: 'ጠዋት ላይ ደረስን፤ ንግሥናም ሁሉ የአላህ ሆኖ ጠዋት ላይ ደረሰ። ምስጋና ለአላህ ነው። ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም።'
  },
  {
    id: 3, category: 'morning', count: 3,
    title_en: 'Protection from Harm',
    title_am: 'ከጉዳት መጠበቂያ',
    title_ar: 'الحفظ من الضرر',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahil-ladhi la yadurru ma\'asmihi shay\'un fil-ardi wa la fis-sama\'i...',
    english: 'In the name of Allah with whose name nothing is harmed on earth nor in the heavens, and He is the All-Hearing, the All-Knowing.',
    amharic: 'ከስሙ ጋር በምድርም በሰማይም ምንም ነገር በማይጎዳው በአላህ ስም፤ እርሱም ሰሚው ዐዋቂው ነው።'
  },
  {
    id: 4, category: 'morning', count: 100,
    title_en: 'SubhanAllah & Praise',
    title_am: 'የጠዋት ተስቢሕ',
    title_ar: 'تسبيح الصباح',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi',
    english: 'Glory is to Allah and praise is to Him.',
    amharic: 'አላህ ከጉድለት ሁሉ የጠራ ነው፤ ምስጋናም ለእርሱ ነው።'
  },
  {
    id: 5, category: 'morning', count: 1,
    title_en: 'Morning Protection',
    title_am: 'የጠዋት ዱዓ',
    title_ar: 'دعاء الصباح',
    arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    transliteration: 'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu...',
    english: 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.',
    amharic: 'አላህ ሆይ! በአንተ ጠዋት ላይ ደረስን፤ በአንተም ምሽት ላይ ደረስን፤ በአንተ እንኖራለን፤ በአንተም እንሞታለን፤ ትንሣኤውም ወደ አንተ ነው።'
  },
  {
    id: 6, category: 'morning', count: 1,
    title_en: 'Seeking Goodness',
    title_am: 'የቀኑን መልካም ነገር መጠየቅ',
    title_ar: 'سؤال خير اليوم',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ، فَتْحَهُ وَنَصْرَهُ وَنُورَهُ وَبَرَكَتَهُ',
    transliteration: 'Allahumma inni as\'aluka khayra hadhal-yawm, fathahu wa nasrahu wa nurahu wa barakatahu',
    english: 'O Allah, I ask You for the good of this day, its victory, its help, its light, and its blessings.',
    amharic: 'አላህ ሆይ! የዚህን ቀን መልካም ነገር፣ መክፈቻውን፣ እርዳታውን፣ ብርሃኑንና በረከቱን እጠይቅሃለሁ።'
  },
  {
    id: 7, category: 'daily', count: 1,
    title_en: 'When Stopping at a Place',
    title_am: 'በአንድ ቦታ ሲያርፉ',
    title_ar: 'عند النزول في مكان',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A\'udhu bi kalimatillahit-tammati min sharri ma khalaq',
    english: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    amharic: 'ከፈጠረው ነገር ክፋት ሁሉ ፍጹም በሆኑት የአላህ ቃላት እጠበቃለሁ።'
  },
  {
    id: 8, category: 'morning', count: 1,
    title_en: 'La ilaha illallah',
    title_am: 'ላ ኢላሀ ኢለላህ',
    title_ar: 'التهليل',
    arabic: 'لا إِلَهَ إِلا اللَّهُ وَحْدَهُ لا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir',
    english: 'None has the right to be worshipped except Allah alone, without partner. To Him belongs the dominion and to Him belongs all praise, and He is over all things competent.',
    amharic: 'ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም። ንግሥና የእርሱ ነው፤ ምስጋናም ለእርሱ ነው፤ እርሱም በነገሩ ሁሉ ላይ ቻይ ነው።'
  },
  {
    id: 9, category: 'evening', count: 1,
    title_en: 'Evening Renewal',
    title_am: 'የምሽት ዚክር',
    title_ar: 'ذكر المساء',
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لا إِلَهَ إِلا اللَّهُ وَحْدَهُ لا شَرِيكَ لَهُ',
    transliteration: 'Amsayna wa amsal-mulku lillah, walhamdu lillah...',
    english: 'We have reached the evening, and the whole kingdom has reached the evening belonging to Allah. All praise is for Allah. None has the right to be worshipped except Allah alone, without partner.',
    amharic: 'ምሽት ላይ ደረስን፤ ንግሥናም ሁሉ የአላህ ሆኖ ምሽት ላይ ደረሰ። ምስጋና ለአላህ ነው። ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም።'
  },
  {
    id: 10, category: 'evening', count: 3,
    title_en: 'Evening Protection',
    title_am: 'የምሽት መጠበቂያ',
    title_ar: 'التعوذ في المساء',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A\'udhu bi kalimatillahit-tammati min sharri ma khalaq',
    english: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    amharic: 'ከፈጠረው ነገር ክፋት ሁሉ ፍጹም በሆኑት የአላህ ቃላት እጠበቃለሁ።'
  },
  {
    id: 11, category: 'evening', count: 100,
    title_en: 'Evening Tasbeeh',
    title_am: 'የምሽት ተስቢሕ',
    title_ar: 'تسبيح المساء',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi',
    english: 'Glory is to Allah and praise is to Him.',
    amharic: 'አላህ ከጉድለት ሁሉ የጠራ ነው፤ ምስጋናም ለእርሱ ነው።'
  },
  {
    id: 12, category: 'evening', count: 3,
    title_en: 'Evening Protection from Harm',
    title_am: 'በምሽት ከጉዳት መጠበቂያ',
    title_ar: 'الحفظ من الضرر مساءً',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلا فِي السَّمَاءِ',
    transliteration: 'Bismillahil-ladhi la yadurru ma\'asmihi shay\'un...',
    english: 'In the name of Allah with whose name nothing is harmed on earth nor in the heavens.',
    amharic: 'ከስሙ ጋር በምድርም በሰማይም ምንም ነገር በማይጎዳው በአላህ ስም፤ እርሱም ሰሚው ዐዋቂው ነው።'
  },
  {
    id: 13, category: 'evening', count: 1,
    title_en: 'Evening Dua',
    title_am: 'የምሽት ዱዓ',
    title_ar: 'دعاء المساء',
    arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    transliteration: 'Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykan-nushur',
    english: 'O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the resurrection.',
    amharic: 'አላህ ሆይ! በአንተ ምሽት ላይ ደረስን፤ በአንተም ጠዋት ላይ ደረስን፤ በአንተ እንኖራለን፤ በአንተም እንሞታለን፤ ትንሣኤውም ወደ አንተ ነው።'
  },
  {
    id: 14, category: 'evening', count: 100,
    title_en: 'Seeking Forgiveness',
    title_am: 'ይቅርታ መጠየቅ',
    title_ar: 'الاستغفار',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullah wa atubu ilayh',
    english: 'I seek forgiveness from Allah and repent to Him.',
    amharic: 'አላህን ይቅርታ እጠይቃለሁ፤ ወደ እርሱም በንስሐ እመለሳለሁ።'
  },
  {
    id: 15, category: 'evening', count: 1,
    title_en: 'Health & Well-being',
    title_am: 'ደኅንነትን መጠየቅ',
    title_ar: 'سؤال العافية',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',
    transliteration: 'Allahumma inni as\'alukal-afiyata fid-dunya wal-akhirah',
    english: 'O Allah, I ask You for well-being in this world and the Hereafter.',
    amharic: 'አላህ ሆይ! በዚህ ዓለምና በመጨረሻው ዓለም ደኅንነትን እጠይቅሃለሁ።'
  },
  {
    id: 16, category: 'evening', count: 1,
    title_en: 'Ayat al-Kursi in the Evening',
    title_am: 'አየተል ኩርሲይ በምሽት',
    title_ar: 'آية الكرسي مساءً',
    arabic: 'اللَّهُ لا إِلَهَ إِلا هُوَ الْحَيُّ الْقَيُّومُ...',
    transliteration: 'Allahu la ilaha illa Huwal-Hayyul-Qayyum...',
    english: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep.',
    amharic: ''
  },
  {
    id: 17, category: 'after_prayer', count: 3,
    title_en: 'Istighfar After Prayer',
    title_am: 'ከሶላት በኋላ ይቅርታ መጠየቅ',
    title_ar: 'الاستغفار بعد الصلاة',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullah',
    english: 'I seek forgiveness from Allah.',
    amharic: 'አላህን ይቅርታ እጠይቃለሁ።'
  },
  {
    id: 18, category: 'after_prayer', count: 100,
    title_en: 'Tasbeeh After Prayer',
    title_am: 'ከሶላት በኋላ ተስቢሕ',
    title_ar: 'التسبيح بعد الصلاة',
    arabic: 'سُبْحَانَ اللَّهِ (33) — الْحَمْدُ لِلَّهِ (33) — اللَّهُ أَكْبَرُ (34)',
    transliteration: 'SubhanAllah 33x, Alhamdulillah 33x, Allahu Akbar 34x',
    english: 'Glory be to Allah 33 times, Praise be to Allah 33 times, Allah is the Greatest 34 times.',
    amharic: 'ሱብሓነላህ 33፣ አልሐምዱ ሊላህ 33፣ አላሁ አክበር 34 ጊዜ።'
  },
  {
    id: 19, category: 'after_prayer', count: 1,
    title_en: 'Ayat al-Kursi After Prayer',
    title_am: 'ከሶላት በኋላ አየተል ኩርሲይ',
    title_ar: 'آية الكرسي بعد الصلاة',
    arabic: 'اللَّهُ لا إِلَهَ إِلا هُوَ الْحَيُّ الْقَيُّومُ لا تَأْخُذُهُ سِنَةٌ وَلا نَوْمٌ...',
    transliteration: 'Allahu la ilaha illa Huwal-Hayyul-Qayyum...',
    english: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer. Neither drowsiness nor sleep overtakes Him.',
    amharic: ''
  },
  {
    id: 20, category: 'after_prayer', count: 1,
    title_en: 'Tahleel After Prayer',
    title_am: 'ከሶላት በኋላ ተህሊል',
    title_ar: 'التهليل بعد الصلاة',
    arabic: 'لا إِلَهَ إِلا اللَّهُ وَحْدَهُ لا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah...',
    english: 'None has the right to be worshipped except Allah alone, without partner. To Him belongs the dominion and to Him belongs all praise, and He is over all things competent.',
    amharic: 'ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም። ንግሥና የእርሱ ነው፤ ምስጋናም ለእርሱ ነው፤ እርሱም በነገሩ ሁሉ ላይ ቻይ ነው።'
  },
  {
    id: 21, category: 'after_prayer', count: 1,
    title_en: 'Dua After Fard Prayer',
    title_am: 'ከግዴታ ሶላት በኋላ',
    title_ar: 'دعاء بعد الصلاة المكتوبة',
    arabic: 'اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالإِكْرَامِ',
    transliteration: 'Allahumma antas-salamu wa minkas-salamu, tabarakta ya dhal-jalali wal-ikram',
    english: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honor.',
    amharic: 'አላህ ሆይ! አንተ ሰላም ነህ፤ ሰላምም ከአንተ ነው። የልቅናና የክብር ባለቤት ሆይ! በረከትህ በዛ።'
  },
  {
    id: 22, category: 'after_prayer', count: 1,
    title_en: 'Surah Al-Ikhlas',
    title_am: 'ሱረቱል ኢኽላስ',
    title_ar: 'سورة الإخلاص',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ — اللَّهُ الصَّمَدُ — لَمْ يَلِدْ وَلَمْ يُولَدْ — وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration: 'Qul Huwallahu Ahad...',
    english: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born.',
    amharic: ''
  },
  {
    id: 23, category: 'sleep', count: 1,
    title_en: 'Before Sleeping',
    title_am: 'ከመተኛት በፊት',
    title_ar: 'عند النوم',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya',
    english: 'In Your name, O Allah, I die and I live.',
    amharic: 'አላህ ሆይ! በስምህ እሞታለሁ፤ ሕያውም እሆናለሁ።'
  },
  {
    id: 24, category: 'sleep', count: 3,
    title_en: 'Last 3 Surahs',
    title_am: 'የመጨረሻዎቹ ሦስት ሱራዎች',
    title_ar: 'المعوذات عند النوم',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ — قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ — قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
    transliteration: 'Surah Al-Ikhlas, Al-Falaq, An-Nas',
    english: 'Recite Surah Al-Ikhlas, Al-Falaq, and An-Nas.',
    amharic: ''
  },
  {
    id: 25, category: 'sleep', count: 3,
    title_en: 'Sleeping Dua',
    title_am: 'የመኝታ ዱዓ',
    title_ar: 'دعاء النوم',
    arabic: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    transliteration: 'Allahumma qini adhabaka yawma tab\'athu ibadak',
    english: 'O Allah, protect me from Your punishment on the Day You resurrect Your servants.',
    amharic: 'አላህ ሆይ! ባሮችህን በምትቀሰቅስበት ቀን ከቅጣትህ ጠብቀኝ።'
  },
  {
    id: 26, category: 'sleep', count: 1,
    title_en: 'Ayat al-Kursi Before Sleep',
    title_am: 'ከመተኛት በፊት አየተል ኩርሲይ',
    title_ar: 'آية الكرسي عند النوم',
    arabic: 'اللَّهُ لا إِلَهَ إِلا هُوَ الْحَيُّ الْقَيُّومُ...',
    transliteration: 'Allahu la ilaha illa Huwal-Hayyul-Qayyum...',
    english: 'Recite Ayat al-Kursi before sleeping.',
    amharic: ''
  },
  {
    id: 27, category: 'sleep', count: 1,
    title_en: 'Submitting to Allah Before Sleep',
    title_am: 'ከመተኛት በፊት ራስን ለአላህ መስጠት',
    title_ar: 'تسليم النفس لله عند النوم',
    arabic: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ',
    transliteration: 'Allahumma aslamtu nafsi ilayk, wa fawwadtu amri ilayk',
    english: 'O Allah, I submit myself to You and entrust my affair to You.',
    amharic: 'አላህ ሆይ! ነፍሴን ለአንተ ሰጠሁ፤ ጉዳዬንም ለአንተ ተውኩ።'
  },
  {
    id: 28, category: 'sleep', count: 100,
    title_en: 'SubhanAllah Before Sleep',
    title_am: 'ከመተኛት በፊት ተስቢሕ',
    title_ar: 'التسبيح عند النوم',
    arabic: 'سُبْحَانَ اللَّهِ (33) — الْحَمْدُ لِلَّهِ (33) — اللَّهُ أَكْبَرُ (34)',
    transliteration: 'SubhanAllah, Alhamdulillah, Allahu Akbar',
    english: 'Glory be to Allah 33 times, Praise be to Allah 33 times, Allah is Greatest 34 times.',
    amharic: 'ሱብሓነላህ 33፣ አልሐምዱ ሊላህ 33፣ አላሁ አክበር 34 ጊዜ።'
  },
  {
    id: 29, category: 'ramadan', count: 1,
    title_en: 'Dua for Breaking Fast',
    title_am: 'ጾም ሲፈታ',
    title_ar: 'عند الإفطار',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ',
    transliteration: 'Dhahaba adh-dhama\'u wabtallatil-uruqu wa thabatal-ajru in sha Allah',
    english: 'The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.',
    amharic: 'ጥማቱ ሄደ፤ የደም ሥሮችም ረጠቡ፤ አላህ ከፈቀደ ምንዳውም ጸና።'
  },
  {
    id: 30, category: 'ramadan', count: 1,
    title_en: 'Intention for Fasting',
    title_am: 'የጾም ንያ',
    title_ar: 'نية الصيام',
    arabic: 'وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ',
    transliteration: 'Wa bisawmi ghadin nawaitu min shahri Ramadan',
    english: 'I intend to keep the fast for tomorrow in the month of Ramadan.',
    amharic: 'የነገውን የረመዳን ወር ጾም ልጾም ነይቻለሁ።'
  },
  {
    id: 31, category: 'ramadan', count: 1,
    title_en: 'Laylatul Qadr Dua',
    title_am: 'የለይለቱል ቀድር ዱዓ',
    title_ar: 'دعاء ليلة القدر',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    transliteration: 'Allahumma innaka afuwwun tuhibbul-afwa fa\'fu anni',
    english: 'O Allah, You are Pardoning and love to pardon, so pardon me.',
    amharic: 'አላህ ሆይ! አንተ ይቅር ባይ ነህ፤ ይቅርታን ትወዳለህ፤ ስለዚህ ይቅር በለኝ።'
  },
  {
    id: 32, category: 'ramadan', count: 1,
    title_en: 'Asking Forgiveness at Iftar',
    title_am: 'በኢፍጣር ጊዜ ምሕረትን መጠየቅ',
    title_ar: 'سؤال المغفرة عند الإفطار',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي',
    transliteration: 'Allahumma inni as\'aluka birahmatikal-lati wasi\'at kulla shay\'in an taghfira li',
    english: 'O Allah, I ask You by Your mercy which encompasses all things, that You forgive me.',
    amharic: 'አላህ ሆይ! ሁሉን ነገር ባካተተው እዝነትህ እንድትምረኝ እጠይቅሃለሁ።'
  },
  {
    id: 33, category: 'ramadan', count: 1,
    title_en: 'A Ramadan Dua',
    title_am: 'የረመዳን ዱዓ',
    title_ar: 'دعاء في رمضان',
    arabic: 'اللَّهُمَّ اجْعَلْ صِيَامِي فِيهِ صِيَامَ الصَّائِمِينَ',
    transliteration: 'Allahummaj\'al siyami fihi siyamas-sa\'imin',
    english: 'O Allah, make my fasting in it the fasting of those who truly fast.',
    amharic: 'አላህ ሆይ! በዚህ ወር ጾሜን የእውነተኛ ጿሚዎች ጾም አድርገው።'
  },
  {
    id: 34, category: 'daily', count: 1,
    title_en: 'Entering Home',
    title_am: 'ወደ ቤት ሲገባ',
    title_ar: 'عند دخول المنزل',
    arabic: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا',
    transliteration: 'Bismillahi walajna, wa bismillahi kharajna, wa \'alallahi Rabbina tawakkalna',
    english: 'In the name of Allah we enter, in the name of Allah we leave, and upon Allah our Lord we rely.',
    amharic: 'በአላህ ስም ገባን፤ በአላህ ስም ወጣን፤ በጌታችን በአላህም ላይ ተመካን።'
  },
  {
    id: 35, category: 'daily', count: 1,
    title_en: 'Leaving Home',
    title_am: 'ከቤት ሲወጣ',
    title_ar: 'عند الخروج من المنزل',
    arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، لا حَوْلَ وَلا قُوَّةَ إِلا بِاللَّهِ',
    transliteration: 'Bismillah, tawakkaltu \'alallah, la hawla wa la quwwata illa billah',
    english: 'In the name of Allah, I place my trust in Allah, there is no might and no power except with Allah.',
    amharic: 'በአላህ ስም፤ በአላህ ላይ ተመካሁ፤ ከአላህ በስተቀር ብልሃትም ኃይልም የለም።'
  },
  {
    id: 36, category: 'daily', count: 1,
    title_en: 'Before Eating',
    title_am: 'ከመመገብ በፊት',
    title_ar: 'قبل الطعام',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah',
    english: 'In the name of Allah.',
    amharic: 'በአላህ ስም።'
  },
  {
    id: 37, category: 'daily', count: 1,
    title_en: 'After Eating',
    title_am: 'ከተመገቡ በኋላ',
    title_ar: 'بعد الطعام',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلا قُوَّةٍ',
    transliteration: 'Alhamdulillahil-ladhi at\'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah',
    english: 'All praise is for Allah who fed me this and provided it for me without any might or power from myself.',
    amharic: 'ያለ እኔ ብልሃትና ኃይል ይህን ያበላኝና የሰጠኝ አላህ ምስጋና ይገባው።'
  },
  {
    id: 38, category: 'daily', count: 1,
    title_en: 'Entering the Mosque',
    title_am: 'ወደ መስጊድ ሲገባ',
    title_ar: 'عند دخول المسجد',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    transliteration: 'Allahummaftah li abwaba rahmatik',
    english: 'O Allah, open for me the doors of Your mercy.',
    amharic: 'አላህ ሆይ! የእዝነትህን በሮች ክፈትልኝ።'
  },
  {
    id: 39, category: 'daily', count: 1,
    title_en: 'Leaving the Mosque',
    title_am: 'ከመስጊድ ሲወጣ',
    title_ar: 'عند الخروج من المسجد',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    transliteration: 'Allahumma inni as\'aluka min fadlik',
    english: 'O Allah, I ask You from Your bounty.',
    amharic: 'አላህ ሆይ! ከችሮታህ እጠይቅሃለሁ።'
  },
  {
    id: 40, category: 'daily', count: 1,
    title_en: 'Travel Dua',
    title_am: 'ጉዞ ሲጀመር',
    title_ar: 'دعاء الركوب للسفر',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ',
    transliteration: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin',
    english: 'Glory to Him who has subjected this to us, and we could not have accomplished it by ourselves.',
    amharic: 'ይህንን ለእኛ ያገራልን ጌታ ከጉድለት ሁሉ የጠራ ነው፤ እኛ በራሳችን የምንችለው አልነበርንም።'
  },
  {
    id: 41, category: 'daily', count: 1,
    title_en: 'Wearing New Clothes',
    title_am: 'አዲስ ልብስ ሲለበስ',
    title_ar: 'عند لبس الثوب الجديد',
    arabic: 'اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيهِ، أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ',
    transliteration: 'Allahumma lakal-hamdu anta kasawtanih, as\'aluka min khayrihi wa khayri ma suni\'a lah',
    english: 'O Allah, for You is all praise. You have clothed me with it. I ask You for its good and the good of what it was made for.',
    amharic: 'አላህ ሆይ! ምስጋና ለአንተ ነው፤ አንተ አለበስከኝ። ከመልካምነቱና ከተሠራለት ነገር መልካምነት እጠይቅሃለሁ።'
  },
  {
    id: 42, category: 'daily', count: 1,
    title_en: 'Looking in the Mirror',
    title_am: 'መስታወት ሲታይ',
    title_ar: 'عند النظر في المرآة',
    arabic: 'اللَّهُمَّ كَمَا حَسَّنْتَ خَلْقِي فَحَسِّنْ خُلُقِي',
    transliteration: 'Allahumma kama hassanta khalqi fahassin khuluqi',
    english: 'O Allah, as You have made my appearance beautiful, make my character beautiful.',
    amharic: 'አላህ ሆይ! አፈጣጠሬን እንዳሳመርክ ሥነ ምግባሬንም አሳምርልኝ።'
  },
  {
    id: 43, category: 'daily', count: 1,
    title_en: 'Sneezing Response',
    title_am: 'ሲያስነጥስ',
    title_ar: 'عند العطاس',
    arabic: 'الْحَمْدُ لِلَّهِ — يَرْحَمُكَ اللَّهُ — يَهْدِيكُمُ اللَّهُ وَيُصْلِحُ بَالَكُمْ',
    transliteration: 'Alhamdulillah — Yarhamukallah — Yahdikumullahu wa yuslihu balakum',
    english: 'The one who sneezes: All praise is for Allah. The listener: May Allah have mercy on you. The reply: May Allah guide you and set your affairs right.',
    amharic: 'ምስጋና ለአላህ ነው። አላህ ይዘንልህ። አላህ ይምራችሁ፤ ሁኔታችሁንም ያስተካክል።'
  },
  {
    id: 44, category: 'protection', count: 1,
    title_en: 'Healing Dua',
    title_am: 'የፈውስ ዱዓ',
    title_ar: 'دعاء الشفاء',
    arabic: 'أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ، وَاشْفِ أَنْتَ الشَّافِي، لا شِفَاءَ إِلا شِفَاؤُكَ',
    transliteration: 'Adhhibil-ba\'sa Rabban-nas, washfi antash-Shafi, la shifa\'a illa shifa\'uk',
    english: 'Remove the harm, Lord of mankind, and heal — You are the Healer. There is no healing except Your healing.',
    amharic: 'የሰዎች ጌታ ሆይ! ሕመሙን አስወግድ፤ ፈውስ፤ አንተ ፈዋሽ ነህ። ከአንተ ፈውስ በስተቀር ፈውስ የለም።'
  },
  {
    id: 45, category: 'protection', count: 1,
    title_en: 'Protection from Anxiety',
    title_am: 'ከጭንቀት መጠበቂያ',
    title_ar: 'التعوذ من الهم',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ',
    transliteration: 'Allahumma inni a\'udhu bika minal-hammi wal-hazan',
    english: 'O Allah, I seek refuge in You from worry and grief.',
    amharic: 'አላህ ሆይ! ከጭንቀትና ከሐዘን በአንተ እጠበቃለሁ።'
  },
  {
    id: 46, category: 'protection', count: 1,
    title_en: 'Protection from Evil Eye',
    title_am: 'ከክፉ ዓይን መጠበቂያ',
    title_ar: 'التعوذ من العين',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
    transliteration: 'A\'udhu bi kalimatillahit-tammati min kulli shaytanin wa hammah...',
    english: 'I seek refuge in the perfect words of Allah from every devil and poisonous creature and from every evil eye.',
    amharic: 'ከሰይጣን ሁሉ፣ ከመርዛማ ፍጡር ሁሉና ከክፉ ዓይን ሁሉ ፍጹም በሆኑት የአላህ ቃላት እጠበቃለሁ።'
  },
  {
    id: 47, category: 'protection', count: 3,
    title_en: 'Al-Ikhlas, Al-Falaq and An-Nas',
    title_am: 'ሦስቱ የመጠበቂያ ሱራዎች',
    title_ar: 'الإخلاص والمعوذتان',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ — قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ — قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
    transliteration: 'Al-Ikhlas, Al-Falaq, An-Nas',
    english: 'Recite the three Quls for protection.',
    amharic: ''
  },
  {
    id: 48, category: 'protection', count: 1,
    title_en: 'Hasbunallah',
    title_am: 'ሐስቡነላህ',
    title_ar: 'حسبنا الله',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    transliteration: 'Hasbunallahu wa ni\'mal-wakil',
    english: 'Allah is sufficient for us, and He is the best Disposer of affairs.',
    amharic: 'አላህ በቂያችን ነው፤ ምን ያምርም መጠጊያ!'
  },
  {
    id: 49, category: 'protection', count: 1,
    title_en: 'Protection from Debt',
    title_am: 'ከዕዳ መጠበቂያ',
    title_ar: 'التعوذ من الدين',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْجُبْنِ وَالْبُخْلِ وَضَلَعِ الدَّيْنِ',
    transliteration: 'Allahumma inni a\'udhu bika minal-hammi wal-hazan...',
    english: 'O Allah, I seek refuge in You from worry, grief, incapacity, laziness, cowardice, miserliness, and the burden of debt.',
    amharic: 'አላህ ሆይ! ከጭንቀት፣ ከሐዘን፣ ከአቅም ማጣት፣ ከስንፍና፣ ከፍርሃት፣ ከስስትና ከዕዳ ሸክም በአንተ እጠበቃለሁ።'
  },
  {
    id: 50, category: 'protection', count: 1,
    title_en: 'La hawla wa la quwwata',
    title_am: 'ላ ሐውለ ወላ ቁወተ',
    title_ar: 'لا حول ولا قوة إلا بالله',
    arabic: 'لا حَوْلَ وَلا قُوَّةَ إِلا بِاللَّهِ',
    transliteration: 'La hawla wa la quwwata illa billah',
    english: 'There is no power and no strength except with Allah.',
    amharic: 'ከአላህ በስተቀር ብልሃትም ኃይልም የለም።'
  },
  {
    id: 51, category: 'morning', count: 3,
    title_en: 'Content with Allah as Religion',
    title_am: 'በአላህ ጌትነት መደሰት (ጠዋት)',
    title_ar: 'الرضا بالله صباحًا',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration: 'Raditu billahi Rabban, wa bil-Islami dinan, wa bi Muhammadin sallallahu alayhi wa sallama nabiyyan',
    english: 'I am pleased with Allah as my Lord, Islam as my religion, and Muhammad ﷺ as my Prophet.',
    amharic: 'በአላህ ጌትነት፣ በእስልምና ሃይማኖትነትና በሙሐመድ ﷺ ነቢይነት ወድጄ ተቀብያለሁ።'
  },
  {
    id: 52, category: 'morning', count: 1,
    title_en: 'Upon Natural Disposition of Islam',
    title_am: 'በእስልምና ተፈጥሮ ላይ (ጠዋት)',
    title_ar: 'على فطرة الإسلام صباحًا',
    arabic: 'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا',
    transliteration: 'Asbahna ala fitratil-Islam, wa ala kalimatil-ikhlas...',
    english: 'We have entered the morning upon the natural religion of Islam, the word of sincerity, the religion of our Prophet Muhammad ﷺ, and the way of our father Ibrahim — upright and Muslim.',
    amharic: 'በእስልምና ተፈጥሮ፣ በኢኽላስ ቃል፣ በነቢያችን በሙሐመድ ﷺ ሃይማኖትና ቀጥተኛ ሙስሊም በነበረው በአባታችን በኢብራሂም መንገድ ላይ ሆነን ጠዋት ላይ ደረስን።'
  },
  {
    id: 53, category: 'morning', count: 1,
    title_en: 'Morning Blessings Dua',
    title_am: 'የጠዋት ምስጋና',
    title_ar: 'شكر النعمة صباحًا',
    arabic: 'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
    transliteration: 'Allahumma ma asbaha bi min ni\'matin aw bi ahadin min khalqika faminka wahdaka la sharika lak, falakal hamdu wa lakash shukr',
    english: 'O Allah, whatever blessing I or any of Your creation have received this morning is from You alone, without partner. So for You is all praise and to You is all gratitude.',
    amharic: 'አላህ ሆይ! በዚህ ጠዋት በእኔም ሆነ ከፍጡሮችህ በአንዱ ላይ ያለ ጸጋ ሁሉ ከአንተ ብቻ ነው፤ አጋር የለህም። ውዳሴም ምስጋናም ለአንተ ነው።'
  },
  {
    id: 54, category: 'morning', count: 3,
    title_en: 'SubhanAllah — Creation Count',
    title_am: 'በፍጥረቱ ብዛት ልክ ተስቢሕ',
    title_ar: 'سبحان الله وبحمده عدد خلقه',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi, adada khalqihi, wa rida nafsihi, wa zinata arshihi, wa midada kalimatih',
    english: 'Glory is to Allah and praise is to Him, by the number of His creation, by His pleasure, by the weight of His Throne, and by the extent of His words.',
    amharic: 'በፍጥረቱ ብዛት፣ ራሱን በሚያስደስተው መጠን፣ በዐርሹ ክብደትና በቃላቱ ቀለም መጠን አላህ ከጉድለት ሁሉ የጠራ ነው፤ ምስጋናም ለእርሱ ነው።'
  },
  {
    id: 55, category: 'morning', count: 100,
    title_en: 'Tahleel — 100 Times',
    title_am: 'ተህሊል 100 ጊዜ',
    title_ar: 'التهليل مائة مرة',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah, lahul mulku wa lahul hamdu, wa huwa ala kulli shay\'in qadir',
    english: 'None has the right to be worshipped except Allah alone, without partner. To Him belongs dominion and praise, and He is over all things competent.',
    amharic: 'ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም። ንግሥና የእርሱ ነው፤ ምስጋናም ለእርሱ ነው፤ እርሱም በነገሩ ሁሉ ላይ ቻይ ነው።'
  },
  {
    id: 56, category: 'morning', count: 1,
    title_en: 'Ya Hayyu Ya Qayyum',
    title_am: 'ያ ሐዩ ያ ቀዩም',
    title_ar: 'يا حي يا قيوم',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    transliteration: 'Ya Hayyu Ya Qayyum, birahmatika astaghith, aslih li sha\'ni kullahu, wa la takilni ila nafsi tarfata ayn',
    english: 'O Ever-Living, O Sustainer, by Your mercy I seek help. Set right all my affairs and do not leave me to myself even for the blink of an eye.',
    amharic: 'ሕያው ሆይ! ራሱን ቻይ ሆይ! በእዝነትህ እርዳታ እጠይቃለሁ። ጉዳዬን ሁሉ አስተካክልልኝ፤ ለዓይን ጥቅሻ ያህል እንኳ ለራሴ አትተወኝ።'
  },
  {
    id: 57, category: 'morning', count: 3,
    title_en: 'Seeking Wellness',
    title_am: 'ጤናን መጠየቅ',
    title_ar: 'سؤال العافية في البدن',
    arabic: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ',
    transliteration: 'Allahumma afini fi badani, Allahumma afini fi sam\'i, Allahumma afini fi basari, la ilaha illa ant',
    english: 'O Allah, grant me wellness in my body. O Allah, grant me wellness in my hearing. O Allah, grant me wellness in my sight. None has the right to be worshipped except You.',
    amharic: 'አላህ ሆይ! በሰውነቴ ጤና ስጠኝ። አላህ ሆይ! በመስሚያዬ ጤና ስጠኝ። አላህ ሆይ! በማያዬ ጤና ስጠኝ። ከአንተ በስተቀር በእውነት የሚመለክ አምላክ የለም።'
  },
  {
    id: 58, category: 'morning', count: 7,
    title_en: 'Hasbiyallah',
    title_am: 'ሐስቢየላህ',
    title_ar: 'حسبي الله',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration: 'Hasbiyallahu la ilaha illa huwa, alayhi tawakkaltu wa huwa Rabbul arshil adheem',
    english: 'Allah is sufficient for me. None has the right to be worshipped except Him. I have placed my trust in Him, and He is the Lord of the Magnificent Throne.',
    amharic: 'አላህ በቂዬ ነው፤ ከእርሱ በስተቀር በእውነት የሚመለክ አምላክ የለም። በእርሱ ላይ ተመካሁ፤ እርሱም የታላቁ ዐርሽ ጌታ ነው።'
  },
  {
    id: 59, category: 'evening', count: 3,
    title_en: 'Evening — Content with Allah',
    title_am: 'በአላህ ጌትነት መደሰት (ምሽት)',
    title_ar: 'الرضا بالله مساءً',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration: 'Raditu billahi Rabban, wa bil-Islami dinan, wa bi Muhammadin nabiyyan',
    english: 'I am pleased with Allah as my Lord, Islam as my religion, and Muhammad ﷺ as my Prophet.',
    amharic: 'በአላህ ጌትነት፣ በእስልምና ሃይማኖትነትና በሙሐመድ ﷺ ነቢይነት ወድጄ ተቀብያለሁ።'
  },
  {
    id: 60, category: 'evening', count: 1,
    title_en: 'Evening Blessings Dua',
    title_am: 'የምሽት ምስጋና',
    title_ar: 'شكر النعمة مساءً',
    arabic: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
    transliteration: 'Allahumma ma amsa bi min ni\'matin...',
    english: 'O Allah, whatever blessing I or any of Your creation have received this evening is from You alone, without partner. For You is all praise and gratitude.',
    amharic: 'አላህ ሆይ! በዚህ ምሽት በእኔም ሆነ ከፍጡሮችህ በአንዱ ላይ ያለ ጸጋ ሁሉ ከአንተ ብቻ ነው፤ አጋር የለህም። ውዳሴም ምስጋናም ለአንተ ነው።'
  },
  {
    id: 61, category: 'evening', count: 100,
    title_en: 'Evening Tahleel — 100x',
    title_am: 'የምሽት ተህሊል 100 ጊዜ',
    title_ar: 'التهليل مائة مرة مساءً',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah, lahul mulku wa lahul hamdu, wa huwa ala kulli shay\'in qadir',
    english: 'None has the right to be worshipped except Allah alone, without partner. To Him belongs dominion and praise, and He is over all things competent.',
    amharic: 'ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም። ንግሥና የእርሱ ነው፤ ምስጋናም ለእርሱ ነው፤ እርሱም በነገሩ ሁሉ ላይ ቻይ ነው።'
  },
  {
    id: 62, category: 'evening', count: 1,
    title_en: 'Amsayna upon Islam',
    title_am: 'በእስልምና ተፈጥሮ ላይ (ምሽት)',
    title_ar: 'على فطرة الإسلام مساءً',
    arabic: 'أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ',
    transliteration: 'Amsayna ala fitratil-Islam...',
    english: 'We have entered the evening upon the natural religion of Islam, the word of sincerity, and the religion of our Prophet Muhammad ﷺ.',
    amharic: 'በእስልምና ተፈጥሮ፣ በኢኽላስ ቃልና በነቢያችን በሙሐመድ ﷺ ሃይማኖት ላይ ሆነን ምሽት ላይ ደረስን።'
  },
  {
    id: 63, category: 'evening', count: 100,
    title_en: 'Seeking Forgiveness — 100x',
    title_am: 'ይቅርታ መጠየቅ 100 ጊዜ',
    title_ar: 'الاستغفار مائة مرة',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha wa atubu ilayh',
    english: 'I seek forgiveness from Allah and repent to Him.',
    amharic: 'አላህን ይቅርታ እጠይቃለሁ፤ ወደ እርሱም በንስሐ እመለሳለሁ።'
  },
  {
    id: 64, category: 'after_prayer', count: 33,
    title_en: 'SubhanAllah After Salah',
    title_am: 'ከሶላት በኋላ ሱብሓነላህ',
    title_ar: 'سبحان الله بعد الصلاة',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah',
    english: 'Glory is to Allah.',
    amharic: 'አላህ ከጉድለት ሁሉ የጠራ ነው።'
  },
  {
    id: 65, category: 'after_prayer', count: 33,
    title_en: 'Alhamdulillah After Salah',
    title_am: 'ከሶላት በኋላ አልሐምዱ ሊላህ',
    title_ar: 'الحمد لله بعد الصلاة',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    english: 'All praise is due to Allah.',
    amharic: 'ምስጋና ሁሉ ለአላህ ነው።'
  },
  {
    id: 66, category: 'after_prayer', count: 34,
    title_en: 'Allahu Akbar After Salah',
    title_am: 'ከሶላት በኋላ አላሁ አክበር',
    title_ar: 'الله أكبر بعد الصلاة',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    english: 'Allah is the Greatest.',
    amharic: 'አላህ ከሁሉ በላይ ታላቅ ነው።'
  },
  {
    id: 67, category: 'after_prayer', count: 1,
    title_en: 'Dua After Salah',
    title_am: 'ከሶላት በኋላ ዱዓ',
    title_ar: 'دعاء بعد الصلاة',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    transliteration: 'Allahumma a\'inni ala dhikrika, wa shukrika, wa husni ibadatik',
    english: 'O Allah, help me to remember You, to thank You, and to worship You in the best manner.',
    amharic: 'አላህ ሆይ! አንተን በማውሳት፣ አንተን በማመስገንና አንተን በመልካም ሁኔታ በማምለክ ላይ እርዳኝ።'
  },
  {
    id: 68, category: 'after_prayer', count: 1,
    title_en: 'La ilaha illallah After Salah',
    title_am: 'ከሶላት በኋላ ረጅሙ ተህሊል',
    title_ar: 'التهليل والدعاء بعد الصلاة',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah...',
    english: 'None has the right to be worshipped except Allah alone... O Allah, none can withhold what You give, and none can give what You withhold.',
    amharic: 'ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም። ንግሥና የእርሱ ነው፤ ምስጋናም ለእርሱ ነው፤ እርሱም በነገሩ ሁሉ ላይ ቻይ ነው። አላህ ሆይ! አንተ የሰጠኸውን የሚከለክል የለም፤ አንተ የከለከልከውንም የሚሰጥ የለም። ባለ ሀብትን ሀብቱ ከአንተ ዘንድ አይጠቅመውም።'
  },
  {
    id: 69, category: 'sleep', count: 1,
    title_en: 'Dust Your Bed',
    title_am: 'ወደ አልጋ ሲሄዱ',
    title_ar: 'عند الاضطجاع',
    arabic: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ',
    transliteration: 'Bismika Rabbi wada\'tu janbi, wa bika arfa\'uh...',
    english: 'In Your name, my Lord, I lay my side down, and by You I raise it. If You take my soul, have mercy on it; if You release it, protect it as You protect Your righteous servants.',
    amharic: 'ጌታዬ ሆይ! በስምህ ጎኔን አሳረፍኩ፤ በአንተም አነሣዋለሁ። ነፍሴን ከያዝካት እዘንላት፤ ከለቀቅካትም ደጋግ ባሮችህን በምትጠብቅበት ጠብቃት።'
  },
  {
    id: 70, category: 'sleep', count: 1,
    title_en: 'Last Two Ayahs of Al-Baqarah',
    title_am: 'የአል-በቀራህ የመጨረሻዎቹ ሁለት አንቀጾች',
    title_ar: 'آخر آيتين من سورة البقرة',
    arabic: 'آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ... (آخر آيتين من سورة البقرة)',
    transliteration: 'Aamanar Rasulu bima unzila ilayhi min Rabbihi... (last 2 ayahs of Surah Al-Baqarah)',
    english: 'The Messenger has believed in what was revealed to him from his Lord... (Recite the last two verses of Surah Al-Baqarah.)',
    amharic: ''
  },
  {
    id: 71, category: 'sleep', count: 100,
    title_en: 'Sleeping Tasbeeh',
    title_am: 'የመኝታ ተስቢሕ',
    title_ar: 'تسبيح النوم',
    arabic: 'سُبْحَانَ اللَّهِ (33) — الْحَمْدُ لِلَّهِ (33) — اللَّهُ أَكْبَرُ (34)',
    transliteration: 'SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34',
    english: 'Glory be to Allah 33 times, Praise be to Allah 33 times, Allah is Greatest 34 times.',
    amharic: 'ሱብሓነላህ 33፣ አልሐምዱ ሊላህ 33፣ አላሁ አክበር 34 ጊዜ።'
  },
  {
    id: 72, category: 'sleep', count: 3,
    title_en: 'Al-Ikhlas Before Sleep',
    title_am: 'ከመተኛት በፊት ሱረቱል ኢኽላስ',
    title_ar: 'سورة الإخلاص عند النوم',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    transliteration: 'Qul Huwallahu Ahad',
    english: 'Say: He is Allah, the One. (Recite Surah Al-Ikhlas)',
    amharic: ''
  },
  {
    id: 73, category: 'daily', count: 1,
    title_en: 'Before Wudu',
    title_am: 'ከውዱእ በፊት',
    title_ar: 'قبل الوضوء',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah',
    english: 'In the name of Allah.',
    amharic: 'በአላህ ስም።'
  },
  {
    id: 74, category: 'daily', count: 1,
    title_en: 'After Wudu Shahada',
    title_am: 'ከውዱእ በኋላ ሸሃዳ',
    title_ar: 'الشهادة بعد الوضوء',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliteration: 'Ashhadu an la ilaha illallahu wahdahu la sharika lah, wa ashhadu anna Muhammadan abduhu wa rasuluh',
    english: 'I bear witness that none has the right to be worshipped except Allah alone, without partner, and I bear witness that Muhammad is His servant and Messenger.',
    amharic: 'ከአላህ በስተቀር በእውነት የሚመለክ አምላክ እንደሌለ፣ እርሱ ብቻውን እንደሆነና አጋር እንደሌለው እመሰክራለሁ። ሙሐመድም ባሪያውና መልእክተኛው እንደሆነ እመሰክራለሁ።'
  },
  {
    id: 75, category: 'daily', count: 1,
    title_en: 'After Wudu Dua',
    title_am: 'ከውዱእ በኋላ ዱዓ',
    title_ar: 'دعاء بعد الوضوء',
    arabic: 'اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
    transliteration: 'Allahummaj\'alni minat tawwabina waj\'alni minal mutatahhirin',
    english: 'O Allah, make me among those who repent and make me among those who purify themselves.',
    amharic: 'አላህ ሆይ! በንስሐ ከሚመለሱት አድርገኝ፤ ራሳቸውን ከሚያጸዱትም አድርገኝ።'
  },
  {
    id: 76, category: 'daily', count: 1,
    title_en: 'Entering the Bathroom',
    title_am: 'ወደ መጸዳጃ ቤት ሲገባ',
    title_ar: 'عند دخول الخلاء',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    transliteration: 'Allahumma inni a\'udhu bika minal-khubuthi wal-khaba\'ith',
    english: 'O Allah, I seek refuge in You from the male and female devils.',
    amharic: 'አላህ ሆይ! ከወንድም ከሴትም ሰይጣናት በአንተ እጠበቃለሁ።'
  },
  {
    id: 77, category: 'daily', count: 1,
    title_en: 'Leaving the Bathroom',
    title_am: 'ከመጸዳጃ ቤት ሲወጣ',
    title_ar: 'عند الخروج من الخلاء',
    arabic: 'غُفْرَانَكَ',
    transliteration: 'Ghufranak',
    english: 'I seek Your forgiveness.',
    amharic: 'ይቅርታህን እጠይቃለሁ።'
  },
  {
    id: 78, category: 'daily', count: 1,
    title_en: 'Entering the Market',
    title_am: 'ወደ ገበያ ሲገባ',
    title_ar: 'عند دخول السوق',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah, lahul mulku wa lahul hamdu, yuhyi wa yumit...',
    english: 'None has the right to be worshipped except Allah alone... He gives life and causes death, and He is Ever-Living and does not die. In His hand is all good.',
    amharic: 'ከአላህ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ እርሱ ብቻውን ነው፤ አጋር የለውም። ንግሥና የእርሱ ነው፤ ምስጋናም ለእርሱ ነው። ሕያው ያደርጋል፤ ያሞታልም። እርሱ የማይሞት ሕያው ነው። መልካም ነገር በእጁ ነው፤ እርሱም በነገሩ ሁሉ ላይ ቻይ ነው።'
  },
  {
    id: 79, category: 'daily', count: 1,
    title_en: 'When It Rains',
    title_am: 'ዝናብ ሲዘንብ',
    title_ar: 'عند نزول المطر',
    arabic: 'اللَّهُمَّ صَيِّبًا نَافِعًا',
    transliteration: 'Allahumma sayyiban nafi\'an',
    english: 'O Allah, make it a beneficial rain.',
    amharic: 'አላህ ሆይ! ጠቃሚ ዝናብ አድርገው።'
  },
  {
    id: 80, category: 'daily', count: 1,
    title_en: 'During Thunder',
    title_am: 'ነጎድጓድ ሲሰማ',
    title_ar: 'عند سماع الرعد',
    arabic: 'سُبْحَانَ الَّذِي يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيفَتِهِ',
    transliteration: 'Subhanal-ladhi yusabbihur ra\'du bihamdihi wal mala\'ikatu min khifatih',
    english: 'Glory is to Him whom the thunder glorifies with His praise, and the angels too, out of fear of Him.',
    amharic: 'ነጎድጓድ በምስጋናው የሚያጠራው፣ መላእክትም እርሱን ከመፍራት የሚያጠሩት ጌታ ከጉድለት ሁሉ የጠራ ነው።'
  },
  {
    id: 81, category: 'daily', count: 1,
    title_en: 'For the Traveler',
    title_am: 'የጉዞ ዱዓ',
    title_ar: 'دعاء السفر',
    arabic: 'اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ',
    transliteration: 'Allahumma inna nas\'aluka fi safarina hadhal birra wat taqwa...',
    english: 'O Allah, we ask You on this journey of ours for righteousness and piety, and deeds that please You. O Allah, make this journey easy for us and shorten its distance.',
    amharic: 'አላህ ሆይ! በዚህ ጉዟችን በጎነትንና አላህን መፍራትን፣ ከሥራም የምትወደውን እንጠይቅሃለን። አላህ ሆይ! ይህን ጉዟችንን አቅልልልን፤ ርቀቱንም አሳጥርልን።'
  },
  {
    id: 82, category: 'daily', count: 1,
    title_en: 'When Angry',
    title_am: 'ሲቆጡ',
    title_ar: 'عند الغضب',
    arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
    transliteration: 'A\'udhu billahi minash shaytanir rajim',
    english: 'I seek refuge in Allah from the accursed Satan.',
    amharic: 'ከተረገመው ሰይጣን በአላህ እጠበቃለሁ።'
  },
  {
    id: 83, category: 'daily', count: 1,
    title_en: 'When Seeing Something Pleasing',
    title_am: 'ደስ የሚል ነገር ሲያዩ',
    title_ar: 'عند رؤية ما يسر',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ',
    transliteration: 'Alhamdulillahil-ladhi bini\'matihi tatimmus salihat',
    english: 'All praise is due to Allah by whose grace good deeds are completed.',
    amharic: 'በጸጋው መልካም ነገሮች የሚሟሉበት አላህ ምስጋና ይገባው።'
  },
  {
    id: 84, category: 'daily', count: 1,
    title_en: 'When Something Bad Happens',
    title_am: 'መከራ ሲደርስ',
    title_ar: 'عند المصيبة',
    arabic: 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي، وَأَخْلِفْ لِي خَيْرًا مِنْهَا',
    transliteration: 'Inna lillahi wa inna ilayhi raji\'un, Allahumma\'jurni fi musibati wa akhlif li khayran minha',
    english: 'Indeed we belong to Allah, and indeed to Him we will return. O Allah, reward me in my affliction and replace it with something better.',
    amharic: 'እኛ የአላህ ነን፤ ወደ እርሱም ተመላሾች ነን። አላህ ሆይ! በደረሰብኝ መከራ ምንዳ ስጠኝ፤ ከእርሱም የተሻለ ተካልኝ።'
  },
  {
    id: 85, category: 'daily', count: 1,
    title_en: 'Visiting the Sick',
    title_am: 'የታመመ ሲጠየቅ',
    title_ar: 'عند زيارة المريض',
    arabic: 'لَا بَأْسَ، طَهُورٌ إِنْ شَاءَ اللَّهُ',
    transliteration: 'La ba\'sa, tahurun in sha Allah',
    english: 'No harm, it is a purification, if Allah wills.',
    amharic: 'ችግር የለም፤ አላህ ከፈቀደ ከኃጢአት ማጽጃ ነው።'
  },
  {
    id: 86, category: 'daily', count: 1,
    title_en: 'Congratulating Newlyweds',
    title_am: 'ለአዲስ ተጋቢዎች',
    title_ar: 'تهنئة المتزوج',
    arabic: 'بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ، وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
    transliteration: 'Barakallahu laka, wa baraka alayka, wa jama\'a baynakuma fi khayr',
    english: 'May Allah bless you, and shower blessings upon you, and join you together in goodness.',
    amharic: 'አላህ ይባርክልህ፤ በረከቱንም በአንተ ላይ ያውርድ፤ በመልካም ነገርም ያሰባስባችሁ።'
  },
  {
    id: 87, category: 'daily', count: 1,
    title_en: 'Dua After the Adhan',
    title_am: 'ከአዛን በኋላ ዱዓ',
    title_ar: 'دعاء بعد الأذان',
    arabic: 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
    transliteration: 'Allahumma Rabba hadhihid da\'watit tammah...',
    english: 'O Allah, Lord of this perfect call and established prayer, grant Muhammad al-wasilah and virtue, and raise him to the praised station You promised him.',
    amharic: 'የዚህ ፍጹም ጥሪና የምትቆመው ሶላት ጌታ የሆንክ አላህ ሆይ! ለሙሐመድ አል-ወሲላን (ከፍተኛውን ደረጃ) እና ብልጫን ስጠው፤ ቃል ወደገባህለትም የተመሰገነ ቦታ ቀስቅሰው።'
  },
  {
    id: 88, category: 'daily', count: 1,
    title_en: 'Blessings on the Prophet After the Adhan',
    title_am: 'በነቢዩ ላይ ሶለዋት',
    title_ar: 'الصلاة على النبي بعد الأذان',
    arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    transliteration: 'Allahumma salli ala Muhammadin wa ala ali Muhammad...',
    english: 'O Allah, send prayers upon Muhammad and the family of Muhammad, as You sent prayers upon Ibrahim and the family of Ibrahim. Indeed You are Praiseworthy, Glorious.',
    amharic: 'አላህ ሆይ! በኢብራሂምና በኢብራሂም ቤተሰቦች ላይ እዝነትህን እንዳወረድክ በሙሐመድና በሙሐመድ ቤተሰቦች ላይም እዝነትህን አውርድ። አንተ ምስጉን ልዑል ነህ።'
  },
  {
    id: 89, category: 'ramadan', count: 1,
    title_en: 'When Seeing the Crescent',
    title_am: 'አዲስ ጨረቃ ሲታይ',
    title_ar: 'عند رؤية الهلال',
    arabic: 'اللَّهُمَّ أَهْلِلْهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ',
    transliteration: 'Allahumma ahillahu alayna bil yumni wal iman, was salamati wal Islam, Rabbi wa Rabbukallah',
    english: 'O Allah, bring it over us with blessing, faith, safety, and Islam. My Lord and your Lord is Allah.',
    amharic: 'አላህ ሆይ! በበረከትና በእምነት፣ በሰላምና በእስልምና በእኛ ላይ አውጣው። የእኔም ጌታ የአንተም ጌታ አላህ ነው።'
  },
  {
    id: 90, category: 'ramadan', count: 1,
    title_en: 'Dua at Iftar Time',
    title_am: 'የኢፍጣር ጊዜ ዱዓ',
    title_ar: 'دعاء وقت الإفطار',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي',
    transliteration: 'Allahumma inni as\'aluka birahmatikal-lati wasi\'at kulla shay\'in an taghfira li',
    english: 'O Allah, I ask You by Your mercy which encompasses all things, that You forgive me.',
    amharic: 'አላህ ሆይ! ሁሉን ነገር ባካተተው እዝነትህ እንድትምረኝ እጠይቅሃለሁ።'
  },
  {
    id: 91, category: 'daily', count: 1,
    title_en: 'When Giving Zakat',
    title_am: 'ዘካ ሲሰጥ',
    title_ar: 'عند إعطاء الزكاة',
    arabic: 'اللَّهُمَّ اجْعَلْهَا مَغْنَمًا وَلَا تَجْعَلْهَا مَغْرَمًا',
    transliteration: 'Allahummaj\'alha maghnam wa la taj\'alha maghraman',
    english: 'O Allah, make it (this charity) a gain and do not make it a loss.',
    amharic: 'አላህ ሆይ! ትርፍ አድርጋት፤ ኪሳራ አታድርጋት።'
  },
  {
    id: 92, category: 'protection', count: 1,
    title_en: 'Dua of Yunus — Distress',
    title_am: 'የዩኑስ ዱዓ',
    title_ar: 'دعاء يونس عليه السلام',
    arabic: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    transliteration: 'La ilaha illa anta subhanaka inni kuntu minadh dhalimin',
    english: 'None has the right to be worshipped except You. Glory is to You. Indeed, I have been of the wrongdoers.',
    amharic: 'ከአንተ በስተቀር በእውነት የሚመለክ አምላክ የለም፤ አንተ ከጉድለት ሁሉ የጠራህ ነህ፤ እኔ ከበደለኞች ነበርኩ።'
  },
  {
    id: 93, category: 'protection', count: 1,
    title_en: 'Protection for Children',
    title_am: 'ለልጆች መጠበቂያ',
    title_ar: 'تعويذ الأولاد',
    arabic: 'أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
    transliteration: 'U\'idhukuma bi kalimatillahit tammati, min kulli shaytanin wa hammah, wa min kulli aynin lammah',
    english: 'I seek protection for you both in the perfect words of Allah from every devil and poisonous creature, and from every evil eye.',
    amharic: 'ከሰይጣን ሁሉ፣ ከመርዛማ ፍጡር ሁሉና ከክፉ ዓይን ሁሉ ፍጹም በሆኑት የአላህ ቃላት እንድትጠበቁ አደርጋለሁ።'
  },
  {
    id: 94, category: 'protection', count: 1,
    title_en: 'Before Intimacy',
    title_am: 'ባልና ሚስት ከመገናኘታቸው በፊት',
    title_ar: 'قبل الجماع',
    arabic: 'بِسْمِ اللَّهِ، اللَّهُمَّ جَنِّبْنَا الشَّيْطَانَ، وَجَنِّبِ الشَّيْطَانَ مَا رَزَقْتَنَا',
    transliteration: 'Bismillah, Allahumma jannibnash shaytan, wa jannibish shaytana ma razaqtana',
    english: 'In the name of Allah. O Allah, keep Shaytan away from us and keep Shaytan away from what You bestow upon us.',
    amharic: 'በአላህ ስም። አላህ ሆይ! ሰይጣንን ከእኛ አርቅ፤ ከምትሰጠንም ሰይጣንን አርቅ።'
  },
  {
    id: 95, category: 'protection', count: 1,
    title_en: 'Fear & Anxiety',
    title_am: 'በፍርሃት ጊዜ',
    title_ar: 'عند الخوف',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    transliteration: 'Hasbunallahu wa ni\'mal wakeel',
    english: 'Allah is sufficient for us, and He is the best Disposer of affairs.',
    amharic: 'አላህ በቂያችን ነው፤ ምን ያምርም መጠጊያ!'
  },
  {
    id: 96, category: 'protection', count: 3,
    title_en: 'Morning & Evening — 3 Quls',
    title_am: 'ሦስቱ ሱራዎች ጠዋትና ማታ',
    title_ar: 'الإخلاص والمعوذتان صباحًا ومساءً',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ — قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ — قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
    transliteration: 'Surah Al-Ikhlas, Al-Falaq, An-Nas — 3 times each',
    english: 'Recite Surah Al-Ikhlas, Al-Falaq, and An-Nas — three times each morning and evening.',
    amharic: ''
  },
  {
    id: 97, category: 'protection', count: 1,
    title_en: 'Against Evil Eye — Ruqyah',
    title_am: 'ለክፉ ዓይን ሩቅያ',
    title_ar: 'رقية من العين',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
    transliteration: 'A\'udhu bi kalimatillahit tammati min kulli shaytanin wa hammah, wa min kulli aynin lammah',
    english: 'I seek refuge in the perfect words of Allah from every devil, poisonous creature, and evil eye.',
    amharic: 'ከሰይጣን ሁሉ፣ ከመርዛማ ፍጡር ሁሉና ከክፉ ዓይን ሁሉ ፍጹም በሆኑት የአላህ ቃላት እጠበቃለሁ።'
  },
  {
    id: 98, category: 'protection', count: 1,
    title_en: 'When Frightened in Sleep',
    title_am: 'በእንቅልፍ ፍርሃት ሲሰማ',
    title_ar: 'عند الفزع في النوم',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ غَضَبِهِ وَعِقَابِهِ، وَشَرِّ عِبَادِهِ، وَمِنْ هَمَزَاتِ الشَّيَاطِينِ وَأَنْ يَحْضُرُونِ',
    transliteration: 'A\'udhu bi kalimatillahit-tammati min ghadabihi wa \'iqabihi, wa sharri \'ibadihi, wa min hamazatish-shayatini wa an yahdurun',
    english: 'I seek refuge in the perfect words of Allah from His anger and punishment, from the evil of His servants, and from the whispers of the devils and their coming to me.',
    amharic: 'ከቁጣው፣ ከቅጣቱ፣ ከባሮቹ ክፋት፣ ከሰይጣናት ጉትጎታና ወደ እኔ ከመምጣታቸው ፍጹም በሆኑት የአላህ ቃላት እጠበቃለሁ።'
  },
  {
    id: 99, category: 'after_prayer', count: 1,
    title_en: 'Seeking Knowledge Dua',
    title_am: 'ጠቃሚ ዕውቀትን መጠየቅ',
    title_ar: 'سؤال العلم النافع',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration: 'Allahumma inni as\'aluka ilman nafi\'an, wa rizqan tayyiban, wa amalan mutaqabbalan',
    english: 'O Allah, I ask You for beneficial knowledge, good provision, and accepted deeds.',
    amharic: 'አላህ ሆይ! ጠቃሚ ዕውቀት፣ መልካም ሲሳይና ተቀባይነት ያለው ሥራ እጠይቅሃለሁ።'
  },
  {
    id: 100, category: 'after_prayer', count: 1,
    title_en: 'Dua Between Adhan & Iqamah',
    title_am: 'በአዛንና በኢቃማ መካከል',
    title_ar: 'الدعاء بين الأذان والإقامة',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي',
    transliteration: 'Allahumma inni as\'aluka birahmatikal-lati wasi\'at kulla shay\'in an taghfira li',
    english: 'O Allah, I ask You by Your mercy which encompasses all things, that You forgive me.',
    amharic: 'አላህ ሆይ! ሁሉን ነገር ባካተተው እዝነትህ እንድትምረኝ እጠይቅሃለሁ።'
  }
];
