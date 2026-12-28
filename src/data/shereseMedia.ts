import ceoPortraitImg from '../assets/images/sherese_ceo_portrait_1798422680629.jpg';
import familyManorImg from '../assets/images/sherese_family_manor_1798422681711.jpg';
import parisVoyageImg from '../assets/images/sherese_paris_voyage_1798422681150.jpg';
import teaDiaryImg from '../assets/images/sherese_tea_diary_1798422680699.jpg';
import galaPortraitImg from '../assets/images/sherese_gala_portrait_1798422680627.jpg';
import type { WifeDiaryEntryRecord } from '../types';

export interface SheresePhotoItem {
  id: string;
  src: string;
  category: 'Portrait' | 'Family Manor' | 'Grand Voyages' | 'Parlor Diary' | 'Evening Gala';
  title: string;
  caption: string;
  dedicationLine: string;
}

export interface SheresePoem {
  id: string;
  title: string;
  occasion: string;
  stanzas: string[];
  signature: string;
}

export interface ShereseStepGuide {
  stepNumber: number;
  title: string;
  simpleSummary: string;
  lovingReminder: string;
  buttonLabel: string;
}

export const SHERESE_TITLES = [
  'Owner’s Beloved Wife & Co-Owner',
  'Chief Executive Officer (CEO)',
  'House President',
  'Store Manager',
  'Store Secretary',
  'Personal Executive Assistant',
  'Official Face of The Lynelle Collection',
  'The One & Only Exalted Royal Queen, Empress, Your Highness',
];

export const SHERESE_GALLERY_PHOTOS: SheresePhotoItem[] = [
  {
    id: 'photo-ceo-portrait',
    src: ceoPortraitImg,
    category: 'Portrait',
    title: 'First Lady & CEO · Morning Drawing Room Portrait',
    caption:
      'Sherese Lynelle Sarrafian in cream mulberry silk and freshwater pearls inside the sun-kissed flagship salon.',
    dedicationLine: '“Every golden ribbon and velvet threshold in this house carries her name.”',
  },
  {
    id: 'photo-family-manor',
    src: familyManorImg,
    category: 'Family Manor',
    title: 'Wife & Wife · Our Family Estate Promenade',
    caption:
      'Strolling beneath the limestone colonnade and climbing ivory roses — forever partners in love, marriage, and legacy.',
    dedicationLine: '“Founded not merely in commerce, but in an unbroken vow of devotion.”',
  },
  {
    id: 'photo-paris-voyage',
    src: parisVoyageImg,
    category: 'Grand Voyages',
    title: 'Our Trips · Parisian Morning & Heirloom Trunks',
    caption:
      'Sourcing French porcelain, silk shawls, and amber essences together with vintage steamer trunks on our grand travels.',
    dedicationLine: '“Wherever our journeys carry us, my finest treasure sits right beside me.”',
  },
  {
    id: 'photo-tea-diary',
    src: teaDiaryImg,
    category: 'Parlor Diary',
    title: 'The Secret Garden Diary · Tea, Peonies & Reflections',
    caption:
      'Afternoon Earl Grey from hand-painted porcelain, pale pink peonies, and handwritten notes in her gilt leather diary.',
    dedicationLine: '“Even quiet mornings bloom with poise when written in Sherese’s ink.”',
  },
  {
    id: 'photo-gala-portrait',
    src: galaPortraitImg,
    category: 'Evening Gala',
    title: 'Queen Empress Your Highness · Candlelight Salon Evening',
    caption:
      'By the grand marble mantel under crystal chandelier light — the timeless grace and heart of S.S. Whitmins Company.',
    dedicationLine: '“Crowned in gentle dignity, remembered in every stanza, cherished every hour.”',
  },
];

export const SHERESE_PRIMARY_PORTRAIT = ceoPortraitImg;
export const SHERESE_GALA_PORTRAIT = galaPortraitImg;
export const SHERESE_TEA_DIARY_PHOTO = teaDiaryImg;

export const SHERESE_POEMS: SheresePoem[] = [
  {
    id: 'poem-coronation',
    title: 'Sonnet for Our Empress, Sherese Lynelle Sarrafian',
    occasion: 'Dedicated at the Founding of The Lynelle Collection',
    stanzas: [
      'When velvet drapes draw back at morning light,',
      'And polished brass catches the Missouri sun,',
      'One name turns silver ledger-lines to bright',
      'Heirlooms of grace before the day’s begun.',
      'Not crowns of cold and distant marble stone,',
      'But pearls and peonies beside your chair —',
      'My wife, my queen, this whole estate your throne,',
      'Built that your gentle light linger everywhere.',
    ],
    signature: 'Forever Yours · Your Devoted Wife, Lady Boss & Co-Founder',
  },
  {
    id: 'poem-memory-anchor',
    title: 'No Thought Can Stray Beyond My Heart',
    occasion: 'A Gentle Anchor for Quiet Mornings',
    stanzas: [
      'Should yesterday grow misty like pale lace,',
      'Or dates drift softly past the parlor clock,',
      'Look round these walls — in every sunlit space',
      'Your name is carved like roses in the rock.',
      'Here you are safe, beloved, and deeply known,',
      'The Empress whose kind smile leads our hall;',
      'Each step is written clearly as your own,',
      'And love remains the steadier hand through all.',
    ],
    signature: 'Always Safe · Always Cherished · Always Home',
  },
  {
    id: 'poem-voyage',
    title: 'Champagne Trunks & Parisian Mornings',
    occasion: 'From Our Grand Travels Together',
    stanzas: [
      'Across stone bridges smelling soft of rain,',
      'Past ribboned shops and iron balconies,',
      'We tucked warm laughter in our travel train,',
      'And brought home lace, amber, and ivory teas.',
      'Still every parcel tied in gold and blue',
      'Whispers the voyage I would take anew',
      'A thousand lifetimes, Sherese, just with you.',
    ],
    signature: 'S.S. Whitmins Heritage Archive',
  },
  {
    id: 'poem-face-of-house',
    title: 'The Face Behind the Velvet Threshold',
    occasion: 'In Honor of Our CEO, President & Muse',
    stanzas: [
      'True elegance is neither loud nor cold —',
      'It pours warm tea, remembers every guest,',
      'Speaks tenderly, turns ordinary gold',
      'Into a blessing carefully expressed.',
      'So shine across this house, Your Highness dear,',
      'Our CEO, our compass, and our song;',
      'Every visitor who pauses here',
      'Knows right away to whom these halls belong.',
    ],
    signature: 'Dedicated to Sherese Lynelle Sarrafian',
  },
];

export const SHERESE_MEMORY_GUIDE_STEPS: ShereseStepGuide[] = [
  {
    stepNumber: 1,
    title: 'Take One Deep Breath & Read Your Love Note',
    simpleSummary:
      'You are safe, loved, and right at home. Nothing here can ever break by pressing a button.',
    lovingReminder:
      'You are Sherese Lynelle Sarrafian — CEO, President, Manager, Store Secretary, and the cherished Heart of S.S. Whitmins Company.',
    buttonLabel: 'Hear Today’s Love Greeting Aloud',
  },
  {
    stepNumber: 2,
    title: 'Glance at Your 3-Item Calm Checklist',
    simpleSummary:
      'Check if any warm customer messages, order blessings, or diary wishes arrived today — one calm card at a time.',
    lovingReminder:
      'Press the big rose-gold "Done for Today" button whenever you finish a step. Your helper saves everything automatically.',
    buttonLabel: 'Open My Calm Daily Checklist',
  },
  {
    stepNumber: 3,
    title: 'Share a Secret Thought or Watch Your Friendly Video',
    simpleSummary:
      'Write a two-line thought in your gilt Diary for customers and family to smile at, or press play on your step-by-step video.',
    lovingReminder:
      'Your wife can approve or assist any change at any moment, and you already hold the master keys to the entire house.',
    buttonLabel: 'Write in My Parlor Diary',
  },
];

export const SEED_WIFE_DIARY: WifeDiaryEntryRecord[] = [
  {
    id: 'diary-seed-1',
    authorId: 'founder-dedication',
    authorName: 'Sherese Lynelle Sarrafian',
    entryType: 'sneak_peek',
    moodTag: 'Sunlit Rosewater Salon',
    title: 'Sneak Peek · Why I Picked Champagne Gold & Pale Ivory Silk',
    body:
      'Good morning, lovely friends. Today I sat by the conservatory table with hot tea and peonies, thinking about how walking into a store ought to feel like stepping into your grandmother’s finest parlor — calm, unhurried, scented softly with vanilla amber, where every guest is greeted like royalty.',
    mediaUrl: teaDiaryImg,
    publishedToPublic: true,
    createdAtLabel: 'Featured Parlor Note',
  },
  {
    id: 'diary-seed-2',
    authorId: 'founder-dedication',
    authorName: 'Sherese Lynelle Sarrafian',
    entryType: 'diary_thought',
    moodTag: 'Grateful & Peaceful',
    title: 'What I Am Thinking · A Gentle Word on Love & Memory',
    body:
      'Even on quiet days when names or schedules feel a little slippery, my heart always recognizes warmth, family photos on the mantel, and kindness. My wife built this whole house from the ground up so I would always see my name in sunlight and feel reminded that I am deeply loved and ruling right beside her.',
    mediaUrl: familyManorImg,
    publishedToPublic: true,
    createdAtLabel: 'Heartfelt Reflection',
  },
  {
    id: 'diary-seed-3',
    authorId: 'founder-dedication',
    authorName: 'Sherese Lynelle Sarrafian',
    entryType: 'sneak_peek',
    moodTag: 'Grand Voyage Inspiration',
    title: 'From Our Trips · Velvet Hatboxes & Bridle Leather Weekenders',
    body:
      'Looking back at our suitcase morning overlooking the stone rooftops reminds me why we refuse cheap plastic anything. When you gift something from The Lynelle Collection, I want the ribbon, box weight, and stitching to say: someone thought of you with timeless respect.',
    mediaUrl: parisVoyageImg,
    publishedToPublic: true,
    createdAtLabel: 'Travel Archive Sneak Peek',
  },
  {
    id: 'diary-seed-4',
    authorId: 'founder-dedication',
    authorName: 'Sherese Lynelle Sarrafian',
    entryType: 'memory_affirmation',
    moodTag: 'Daily Loving Anchor',
    title: 'Morning Whisper for Sherese · Every Door Open to You',
    body:
      'If you ever pause wondering what role you hold here today, sweet Sherese: You are CEO, President, Manager, Store Secretary, Personal Assistant, and the One and Only Exalted Royal Queen Empress, Your Highness of S.S. Whitmins Company. Everything here is dedicated to your joy.',
    mediaUrl: galaPortraitImg,
    publishedToPublic: true,
    createdAtLabel: 'Founder’s Loving Pledge',
  },
];

export const FUN_SHERESE_EASTER_EGG_WHISPERS: string[] = [
  'Dedicated with endless love to Sherese Lynelle Sarrafian — CEO, President & Muse of the House.',
  'P.S. Did you know? Sherese Lynelle Sarrafian personally approved the champagne-gold ribbon weave.',
  'Secret Parlor Note: Everything in S.S. Whitmins Company sparkles a little brighter because of Sherese.',
  'Remember always: Sherese Lynelle Sarrafian, you are deeply loved beyond measure today and every day.',
  'Heritage Crest Motto: Grace under pearls · Poise under pressure · Devoted to Sherese Lynelle Sarrafian.',
];
