import { SANGAM_GAZETTEER } from './gazetteer';
import { THINAI_ORDER, TOLKAPPIYAM_MATRIX } from './tolkappiyamMatrix';
import type {
  GraphEdge,
  GraphNode,
  KarupporulRecord,
  KnowledgeGraphData,
  PatronRecord,
  PoemRecord,
  PoetRecord,
  ThinaiId,
} from './types';

export const KARUPPORUL_CATALOG: KarupporulRecord[] = [
  {
    id: 'karu-kurinji-flower',
    label: 'Kuriñci Flower (Strobilanthes)',
    tamilName: 'குறிஞ்சிப் பூ',
    category: 'flora',
    canonicalThinai: 'kurinji',
    aliases: ['kurinji', 'kurinci', 'neelakurinji', 'கருங்கோல் குறிஞ்சி'],
    description: 'Dark-stemmed mountain blossom that flowers once every twelve years across Western Ghats slopes.',
  },
  {
    id: 'karu-honeybee',
    label: 'Mountain Honeybee',
    tamilName: 'வண்டு / தேனீ',
    category: 'fauna',
    canonicalThinai: 'kurinji',
    aliases: ['bee', 'honeybee', 'vandu', 'வண்டு'],
    description: 'Bees that weave rich dark-stemmed kuriñci nectar into dense cliffside honeycombs.',
  },
  {
    id: 'karu-vengai',
    label: 'Vēṅkai Tree (Pterocarpus)',
    tamilName: 'வேங்கை மரம்',
    category: 'flora',
    canonicalThinai: 'kurinji',
    aliases: ['vengai', 'வேங்கை'],
    description: 'Golden-blossomed mountain tree whose tiger-striped fallen petals herald the autumn wedding season.',
  },
  {
    id: 'karu-seyon',
    label: 'Cēyōṉ / Murukaṉ',
    tamilName: 'சேயோன் (முருகன்)',
    category: 'deity',
    canonicalThinai: 'kurinji',
    aliases: ['seyon', 'murugan', 'velan', 'முருகன்', 'வேலன்'],
    description: 'Deity of the mountain tract; strictly excluded from Uḷḷuṟai allegory under Tolkāppiyam Akattiṇaiyiyal 50.',
  },
  {
    id: 'karu-mullai-jasmine',
    label: 'Mullai Jasmine',
    tamilName: 'முல்லைப் பூ',
    category: 'flora',
    canonicalThinai: 'mullai',
    aliases: ['jasmine', 'mullai', 'முல்லை'],
    description: 'White woodland jasmine that opens at monsoon dusk, signaling the promised return of the chieftain.',
  },
  {
    id: 'karu-konrai',
    label: 'Koṉṟai (Golden Shower)',
    tamilName: 'கொன்றை',
    category: 'flora',
    canonicalThinai: 'mullai',
    aliases: ['konrai', 'cassia', 'கொன்றை'],
    description: 'Cascading yellow monsoon blossoms whose untimely bloom deceives waiting heroines.',
  },
  {
    id: 'karu-deer',
    label: 'Forest Deer',
    tamilName: 'மான்',
    category: 'fauna',
    canonicalThinai: 'mullai',
    aliases: ['deer', 'stag', 'maan', 'மான்'],
    description: 'Pastoral deer grazing with their mates across fresh monsoon meadows.',
  },
  {
    id: 'karu-mayon',
    label: 'Māyōṉ / Tirumāl',
    tamilName: 'மாயோன் (திருமால்)',
    category: 'deity',
    canonicalThinai: 'mullai',
    aliases: ['mayon', 'tirumal', 'மாயோன்'],
    description: 'Dark-hued rain-cloud deity of the pastoral forest tract (Mullai).',
  },
  {
    id: 'karu-lotus',
    label: 'Tāmarai (Lotus)',
    tamilName: 'தாமரை',
    category: 'flora',
    canonicalThinai: 'marutam',
    aliases: ['lotus', 'tamarai', 'தாமரை'],
    description: 'Dawn-opening lotus of fertile riverine tanks and irrigated paddy channels.',
  },
  {
    id: 'karu-marutam-tree',
    label: 'Marutam Tree (Terminalia arjuna)',
    tamilName: 'மருத மரம்',
    category: 'flora',
    canonicalThinai: 'marutam',
    aliases: ['marutam', 'arjuna', 'மருதம்'],
    description: 'Riverside tree shading bathing ghats along the Kaveri and Vaigai plains.',
  },
  {
    id: 'karu-heron',
    label: 'White Heron (Nārai / Kuruku)',
    tamilName: 'நாரை / குருகு',
    category: 'fauna',
    canonicalThinai: 'marutam',
    secondaryThinai: ['neytal', 'kurinji'],
    aliases: ['heron', 'narai', 'kuruku', 'நாரை', 'குருகு'],
    description: 'Patient wader standing motionless in paddy channels and lagoons—a classic motif of Tiṇai Mayakkam.',
  },
  {
    id: 'karu-buffalo',
    label: 'Water Buffalo',
    tamilName: 'எருமை',
    category: 'fauna',
    canonicalThinai: 'marutam',
    aliases: ['buffalo', 'erumai', 'எருமை'],
    description: 'Ploughing buffalo trampling lotus ponds—frequently an Uḷḷuṟai emblem for a wandering hero.',
  },
  {
    id: 'karu-river',
    label: 'Fresh Flood River (Āṟu)',
    tamilName: 'புதுப்புனல் ஆறு',
    category: 'water',
    canonicalThinai: 'marutam',
    secondaryThinai: ['neytal'],
    aliases: ['river', 'aaru', 'kaveri', 'vaigai', 'ஆறு'],
    description: 'Monsoon-fed river currents nourishing alluvial deltas, urban bathing festivals, and coastal estuaries.',
  },
  {
    id: 'karu-punnai',
    label: 'Puṉṉai Tree (Calophyllum)',
    tamilName: 'புன்னை மரம்',
    category: 'flora',
    canonicalThinai: 'neytal',
    aliases: ['punnai', 'புன்னை'],
    description: 'Fragrant coastal evergreen shading sandy coves and pearl-diving shores.',
  },
  {
    id: 'karu-neytal-lily',
    label: 'Neytal Waterlily',
    tamilName: 'நெய்தல் பூ',
    category: 'flora',
    canonicalThinai: 'neytal',
    aliases: ['neytal', 'waterlily', 'நெய்தல்'],
    description: 'Dark-blue coastal lagoon lily associated with evening longing by the sea.',
  },
  {
    id: 'karu-crab',
    label: 'Shore Crab (Ñaṇṭu)',
    tamilName: 'நண்டு',
    category: 'fauna',
    canonicalThinai: 'neytal',
    aliases: ['crab', 'nandu', 'நண்டு'],
    description: 'Coastal crabs scuttling across wet sandbars as chariots roll down the beach.',
  },
  {
    id: 'karu-salt-marsh',
    label: 'Coastal Lagoon & Salt-Marsh (Kaḻi)',
    tamilName: 'கழி / உப்பளம்',
    category: 'water',
    canonicalThinai: 'neytal',
    aliases: ['lagoon', 'kazhi', 'salt', 'கழி'],
    description: 'Tidal backwaters where fisherfolk dry catches and merchant ships anchor.',
  },
  {
    id: 'karu-ya-tree',
    label: 'Yā Tree (Arid Hardwood)',
    tamilName: 'யா மரம்',
    category: 'flora',
    canonicalThinai: 'palai',
    aliases: ['ya', 'yaa', 'யா'],
    description: 'Tall drought-hardy timber of parched passes whose moist inner bark sustains thirsty elephants.',
  },
  {
    id: 'karu-elephant',
    label: 'Wild Elephant (Kaḷiṟu)',
    tamilName: 'களிறு (யானை)',
    category: 'fauna',
    canonicalThinai: 'palai',
    secondaryThinai: ['kurinji'],
    aliases: ['elephant', 'kaliru', 'yanai', 'களிறு', 'யானை'],
    description: 'Tusker roaming mountain forests and arid passes; emblem of both fierce valor and tender care.',
  },
  {
    id: 'karu-red-dog',
    label: 'Arid Red Dhole (Ceṅnāy)',
    tamilName: 'செந்நாய்',
    category: 'fauna',
    canonicalThinai: 'palai',
    aliases: ['dhole', 'red dog', 'sennai', 'செந்நாய்'],
    description: 'Swift wilderness pack-hunter inhabiting heat-cracked scrubland trails.',
  },
];

export const POETS_CATALOG: PoetRecord[] = [
  {
    id: 'poet-devakulathar',
    name: 'Tēvakulattār',
    tamilName: 'தேவகுலத்தார்',
    era: 'Early Sangam',
    biography: 'Author of the celebrated Kuruntokai 3 (Nilattinum peritē), praised for cosmic spatial scale in four compact lines.',
  },
  {
    id: 'poet-sembulappeyanirar',
    name: 'Cempulappeyalnīrār',
    tamilName: 'செம்புலப்பெயல்நீரார்',
    era: 'Early Sangam',
    biography: 'Named after his luminous metaphor of rain dissolving into red earth in Kuruntokai 40.',
  },
  {
    id: 'poet-kapilar',
    name: 'Kapilar',
    tamilName: 'கபிலர்',
    era: 'Middle Sangam',
    biography: 'Master of Kuriñci poetics and devoted friend-laureate of Vēḷ Pāri of Parambu Malai; composed over 230 surviving Sangam poems.',
  },
  {
    id: 'poet-palai-perunkadunko',
    name: 'Pālai Pāṭiya Peruṅkaṭuṅkō',
    tamilName: 'பாலை பாடிய பெருங்கடுங்கோ',
    era: 'Middle Sangam',
    biography: 'Cēra royal poet renowned for tender Pālai landscapes and nuanced Iṟaicchi emotional resonance.',
  },
  {
    id: 'poet-ammuvanar',
    name: 'Ammūvaṉār',
    tamilName: 'அம்மூவனார்',
    era: 'Middle Sangam',
    biography: 'Preeminent poet of the Neytal littoral, evoking coastal coves, salt-traders, and receding tides.',
  },
  {
    id: 'poet-orampokiyar',
    name: 'Ōrampōkiyār',
    tamilName: 'ஓரம்போகியார்',
    era: 'Middle Sangam',
    biography: 'Specialist in Marutam riverine poetics and ironic Uḷḷuṟai domestic allegories.',
  },
  {
    id: 'poet-peyanar',
    name: 'Pēyaṉār',
    tamilName: 'பேயனார்',
    era: 'Middle Sangam',
    biography: 'Author of the Mullai hundred in Aiṅkuṟunūṟu, capturing monsoon clouds and pastoral tenderness.',
  },
  {
    id: 'poet-uruttirankannanar',
    name: 'Kaṭiyalūr Uruttiraṅkaṇṇaṉār',
    tamilName: 'கடியலூர் உருத்திரங்கண்ணனார்',
    era: 'Middle Sangam',
    biography: 'Composer of Paṭṭiṉappālai and Perumpāṇāṟṟuppaṭai, preserving vivid trade topographies of Poompuhar.',
  },
  {
    id: 'poet-kaniyan-pungundranar',
    name: 'Kaṇiyaṉ Pūṅkuṉṟaṉār',
    tamilName: 'கணியன் பூங்குன்றனார்',
    era: 'Early–Middle Sangam',
    biography: 'Philosopher-poet of Puranānūru 192 (Yātum ūrē yāvarum kēḷir), articulating universal kinship and Kāñci equanimity.',
  },
  {
    id: 'poet-avvaiyar',
    name: 'Auvaiyār (Sangam)',
    tamilName: 'ஔவையார்',
    era: 'Middle Sangam',
    biography: 'Diplomat, bard, and close confidante of chieftain Atiyamāṉ Neṭumāṉ Añci, celebrated for Puranānūru Pāṭāṇ verses.',
  },
  {
    id: 'poet-erukkaddur-tayankannanar',
    name: 'Erukkāṭṭūr Tāyaṅkaṇṇaṉār',
    tamilName: 'எருக்காட்டூர் தாயங்கண்ணனார்',
    era: 'Middle Sangam',
    biography: 'Sangam poet documenting maritime Roman trade at Muziris in Akanānūru 149.',
  },
  {
    id: 'poet-mankudi-marutanar',
    name: 'Māṅkuṭi Marutaṉār',
    tamilName: 'மாங்குடி மருதனார்',
    era: 'Middle Sangam',
    biography: 'Laureate of Pāṇḍya King Neṭuñceḻiyaṉ and author of Maturaikkāñci, chronicling Madurai and Korkai.',
  },
];

export const PATRONS_CATALOG: PatronRecord[] = [
  {
    id: 'patron-pari',
    name: 'Vēḷ Pāri',
    tamilName: 'வேள் பாரி',
    dynasty: 'Vēḷir of Parambu',
    seatPlaceId: 'place-parambu',
    biography: 'Famed among the Seven Last Patrons (Kaṭaiyēḻu Vaḷḷalkaḷ), celebrated for giving his golden chariot to a climbing mullai vine.',
  },
  {
    id: 'patron-karikalan',
    name: 'Karikālaṉ Cōḻaṉ',
    tamilName: 'கரிகாலன் சோழன்',
    dynasty: 'Cōḻa',
    seatPlaceId: 'place-uraiyur',
    biography: 'Early Cōḻa sovereign honored in Paṭṭiṉappālai for elevating Poompuhar and Uraiyur.',
  },
  {
    id: 'patron-neduncheliyan',
    name: 'Neṭuñceḻiyaṉ (Talaiyālaṅkāṉattu)',
    tamilName: 'நெடுஞ்செழியன்',
    dynasty: 'Pāṇḍya',
    seatPlaceId: 'place-madurai',
    biography: 'Young Pāṇḍya victor of Talaiyālaṅkāṉam celebrated in Maturaikkāñci and Puranānūru.',
  },
  {
    id: 'patron-selvakkadunko',
    name: 'Celvakkaṭuṅkō Vāḻiyātaṉ',
    tamilName: 'செல்வக்கடுங்கோ வாழியாதன்',
    dynasty: 'Cēra',
    seatPlaceId: 'place-karur',
    biography: 'Cēra ruler of Karuvūr praised by Kapilar in Patirruppattu for generous patronage across Kongu and Kodumanal.',
  },
  {
    id: 'patron-valvil-ori',
    name: 'Valvil Ōri',
    tamilName: 'வல்வில் ஓரி',
    dynasty: 'Vēḷir of Kolli Hills',
    seatPlaceId: 'place-kolli',
    biography: 'Master archer and highland patron of Kolli Malai famed in both Akam and Puram poetry.',
  },
];

/**
 * Flagship Sangam Corpus (18 poems spanning all 5 Ainthinai + 7 Purathinai).
 * Strict provenance: Tamil moolam from PD Tamil Wikisource / Project Madurai;
 * original plain-prose English translations and scholarly notes under CC BY 4.0.
 */
export const FLAGSHIP_POEMS: PoemRecord[] = [
  {
    id: 'kuruntokai-003',
    corpusDivision: 'akam',
    work: 'Kuruntokai',
    workTamil: 'குறுந்தொகை',
    poemNumber: 3,
    title: 'Wider Than the Earth',
    titleTamil: 'நிலத்தினும் பெரிதே',
    thinai: 'kurinji',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-devakulathar',
    patronId: null,
    speaker: 'Thalaivi',
    thurai: 'Siraippuram — Thalaivi praising Thalaivan’s love within earshot when Thozhi feigns reproach',
    era: 'Early Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'நிலத்தினும் பெரிதே வானினும் உயர்ந்தன்று',
      'நீரினும் ஆரள வின்றே சாரல்',
      'கருங்கோல் குறிஞ்சிப் பூக்கொண்டு',
      'பெருந்தேன் இழைக்கும் நாடனொடு நட்பே.',
    ],
    transliteration: [
      'nilattiṉum peritē vāṉiṉum uyarntaṉṟu',
      'nīriṉum āraḷa viṉṟē cāral',
      'karuṅkōl kuṟiñcip pūkkoṇṭu',
      'peruntēṉ iḻaikkum nāṭaṉoṭu naṭpē.',
    ],
    translation:
      'Wider than the earth, higher than the sky, and deeper than the ocean waters is my bond with the lord of mountain slopes, where bees gather dark-stemmed kuriñci blossoms to weave abundant honey.',
    mutalporul: {
      land: 'kurinji',
      perumpoluthu: null,
      sirupoluthu: null,
    },
    uriporul: 'Punartal',
    karupporul: {
      deity: [],
      flora: ['karu-kurinji-flower'],
      fauna: ['karu-honeybee'],
      water: [],
    },
    attestedPlaces: [],
    archetypalRegionAnchor: {
      region: 'Western Ghats Kurinji',
      coords: [8.6163, 77.2457],
    },
    ullurai: {
      subtype: 'Uvama Ullurai',
      literalElements: ['karu-kurinji-flower', 'karu-honeybee'],
      impliedMeaning:
        'Just as mountain bees gather the rare twelve-year kuriñci bloom into rich, lasting honey, the lovers’ union is rare, sweet, and enduring.',
    },
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'kuruntokai-040',
        score: 0.86,
        reason: 'Shared cosmic-elemental scale celebrating inseparable union (Puṇartal).',
      },
      {
        targetPoemId: 'narrinai-201',
        score: 0.78,
        reason: 'Kuriñci hillside flora and enduring vow motifs.',
      },
    ],
  },
  {
    id: 'kuruntokai-040',
    corpusDivision: 'akam',
    work: 'Kuruntokai',
    workTamil: 'குறுந்தொகை',
    poemNumber: 40,
    title: 'Red Earth and Pouring Rain',
    titleTamil: 'யாயும் ஞாயும் யாரா கியரோ',
    thinai: 'kurinji',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-sembulappeyanirar',
    patronId: null,
    speaker: 'Thalaivan',
    thurai: 'Iyarkai Punarchikku Pin — Thalaivan reassuring Thalaivi of their spontaneous, indivisible union',
    era: 'Early Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'யாயும் ஞாயும் யாரா கியரோ',
      'எந்தையும் நுந்தையும் எம்முறைக் கேளிர்',
      'யானும் நீயும் எவ்வழி அறிதும்',
      'செம்புலப் பெயல்நீர் போல',
      'அன்புடை நெஞ்சம் தாம் கலந்தனவே.',
    ],
    transliteration: [
      'yāyum ñāyum yārā kiyarō',
      'entaiyum nuntaiyum emmuṟaik kēḷir',
      'yāṉum nīyum evvaḻi aṟitum',
      'cempulap peyalnīr pōla',
      'aṉpuṭai neñcam tām kalantaṉavē.',
    ],
    translation:
      'What could my mother be to yours, or what kin was my father to yours? How did you and I ever come to know one another? Yet like rain falling upon red earth, our loving hearts have mingled into one.',
    mutalporul: {
      land: 'kurinji',
      perumpoluthu: 'koothir',
      sirupoluthu: 'yamam',
    },
    uriporul: 'Punartal',
    karupporul: {
      deity: [],
      flora: [],
      fauna: [],
      water: [],
    },
    attestedPlaces: [],
    archetypalRegionAnchor: {
      region: 'Southern Western Ghats Foothills',
      coords: [9.45, 77.38],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'kuruntokai-003',
        score: 0.86,
        reason: 'Elemental imagery affirming unbreakable Kuriñci union.',
      },
      {
        targetPoemId: 'purananuru-192',
        score: 0.74,
        reason: 'Shared rhetorical questioning of kinship bounds expanded across Akam and Puram.',
      },
    ],
  },
  {
    id: 'narrinai-201',
    corpusDivision: 'akam',
    work: 'Naṟṟiṇai',
    workTamil: 'நற்றிணை',
    poemNumber: 201,
    title: 'Vēṅkai Blossoms of Kolli Slopes',
    titleTamil: 'கொல்லிச் சாரல் வேங்கை',
    thinai: 'kurinji',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-kapilar',
    patronId: 'patron-valvil-ori',
    speaker: 'Thozhi',
    thurai: 'Varaivu Kaṭātal — Thozhi urging the hero to formalize marriage as autumn vēṅkai blooms',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'கொல்லிச் சாரல் வேங்கை மலர',
      'அருவி முழங்கும் உயர்வரை நாட',
      'களவொழிந்து வரைதல் நன்றெனக் கருதி',
      'நின்வரவு நோக்கும் எமதுயிர் தோழி.',
    ],
    transliteration: [
      'kollic cāral vēṅkai malara',
      'aruvi muḻaṅkum uyarvarai nāṭa',
      'kaḷavoḻintu varaital naṉṟeṉak karuti',
      'niṉvaravu nōkkum ematuyir tōḻi.',
    ],
    translation:
      'Lord of the high Kolli slopes where waterfalls resound and golden vēṅkai trees burst into bloom: my dear friend watches for your coming, hoping you will turn from secret meetings to open marriage.',
    mutalporul: {
      land: 'kurinji',
      perumpoluthu: 'koothir',
      sirupoluthu: 'yamam',
    },
    uriporul: 'Punartal',
    karupporul: {
      deity: [],
      flora: ['karu-vengai', 'karu-kurinji-flower'],
      fauna: ['karu-elephant'],
      water: [],
    },
    attestedPlaces: ['place-kolli'],
    archetypalRegionAnchor: {
      region: 'Kolli Hills',
      coords: [11.32, 78.38],
    },
    ullurai: {
      subtype: 'Karu-Varaivu Ullurai',
      literalElements: ['karu-vengai'],
      impliedMeaning:
        'The bursting of golden vēṅkai flowers on Kolli’s slopes marks the auspicious autumn wedding season—signaling that clandestine trysts must now become marriage.',
    },
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'kuruntokai-003',
        score: 0.78,
        reason: 'Mountain slope (cāral) Kuriñci ecology and faithful union.',
      },
      {
        targetPoemId: 'purananuru-109',
        score: 0.73,
        reason: 'Shared highland authorship by Kapilar celebrating Vēḷir hills.',
      },
    ],
  },
  {
    id: 'akanānuru-012',
    corpusDivision: 'akam',
    work: 'Akanānūru',
    workTamil: 'அகநானூறு',
    poemNumber: 12,
    title: 'Mist Descending on Podhigai Peak',
    titleTamil: 'பொதிகை மாமலை முகில்',
    thinai: 'kurinji',
    purathinai: null,
    thinaiMayakkam: ['mullai'],
    poetId: 'poet-kapilar',
    patronId: null,
    speaker: 'Thozhi',
    thurai: 'Iravukkuṟi Vilakkal — Warning the hero of nocturnal mountain hazards along Podhigai trails',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'பொதிகை மாமலை முகில்தவழ் சாரல்',
      'கருங்கால் வேங்கைப் பூவுதிர் கானத்து',
      'இருள்புகு யாமத்து வாரல் ஐய',
      'களிமத யானை திரிதரும் நெறியே.',
    ],
    transliteration: [
      'potikai māmalai mukiltavaḻ cāral',
      'karuṅkāl vēṅkaip pūvutir kāṉattu',
      'iruḷpuku yāmattu vāral aiya',
      'kaḷimata yāṉai tiritarum neṟiyē.',
    ],
    translation:
      'Do not walk by midnight along the cloud-wrapped slopes of great Podhigai where dark-trunked vēṅkai petals scatter across forest tracks—for musth elephants wander those perilous paths.',
    mutalporul: {
      land: 'kurinji',
      perumpoluthu: 'munpani',
      sirupoluthu: 'yamam',
    },
    uriporul: 'Punartal',
    karupporul: {
      deity: [],
      flora: ['karu-vengai', 'karu-mullai-jasmine'],
      fauna: ['karu-elephant'],
      water: [],
    },
    attestedPlaces: ['place-agasthyamalai'],
    archetypalRegionAnchor: {
      region: 'Podhigai (Agasthyamalai)',
      coords: [8.6163, 77.2457],
    },
    ullurai: null,
    iraicchi: {
      ecologicalCue: 'Musth elephants pacing cloud-wrapped foothills at midnight',
      elements: ['karu-elephant'],
      emotionalResonance:
        'Evokes the heroine’s sleepless dread for the hero’s safety, gently pressing him toward daylight marriage.',
    },
    resonatesWith: [
      {
        targetPoemId: 'narrinai-201',
        score: 0.82,
        reason: 'Kapilar’s mountain night-tryst persuasion using vēṅkai and elephant imagery.',
      },
    ],
  },
  {
    id: 'kuruntokai-066',
    corpusDivision: 'akam',
    work: 'Kuruntokai',
    workTamil: 'குறுந்தொகை',
    poemNumber: 66,
    title: 'Foolish Koṉṟai Blooming Early',
    titleTamil: 'மடவ மன்ற தடநிலை கொன்றை',
    thinai: 'mullai',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-peyanar',
    patronId: null,
    speaker: 'Thalaivi',
    thurai: 'Paruvam Kaṇṭu Aḻiṅkiya — Thalaivi speaking to premature monsoon blossoms while awaiting her lord',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'மடவ மன்ற தடநிலை கொன்றை',
      'கல்பிறங்கு அத்தத்துச் சென்றோர் கூறிய',
      'பருவம் வாரா அளவை நெரிதரக்',
      'கொம்புசேர் கொடியிணர் ஊழ்த்த',
      'வம்ப மாரியைக் காரென மதித்தே.',
    ],
    transliteration: [
      'maṭava maṉṟa taṭanilai koṉṟai',
      'kalpiṟaṅku attattuc ceṉṟōr kūṟiya',
      'paruvam vārā aḷavai neritarak',
      'kompucēr koṭiyiṇar ūḻtta',
      'vampa māriyaik kāreṉa matittē.',
    ],
    translation:
      'Truly innocent are these broad-limbed koṉṟai trees: mistaking an unseasonable shower for the true monsoon promised by my absent lord, they have hung every bough with garlands of golden blossoms.',
    mutalporul: {
      land: 'mullai',
      perumpoluthu: 'kar',
      sirupoluthu: 'malai',
    },
    uriporul: 'Iruttal',
    karupporul: {
      deity: [],
      flora: ['karu-konrai'],
      fauna: [],
      water: [],
    },
    attestedPlaces: [],
    archetypalRegionAnchor: {
      region: 'Kongu Pastoral Uplands',
      coords: [10.75, 77.65],
    },
    ullurai: {
      subtype: 'Mullai Paruvam Ullurai',
      literalElements: ['karu-konrai'],
      impliedMeaning:
        'By calling the koṉṟai trees naive for trusting premature rain, the heroine consoles herself that her lover has not broken his monsoon vow.',
    },
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'ainkurunuru-412',
        score: 0.85,
        reason: 'Monsoon dusk anticipation (Iruttal) centered on woodland blossoms.',
      },
    ],
  },
  {
    id: 'ainkurunuru-412',
    corpusDivision: 'akam',
    work: 'Aiṅkuṟunūṟu',
    workTamil: 'ஐங்குறுநூறு',
    poemNumber: 412,
    title: 'Jasmine Buds in the Evening Rain',
    titleTamil: 'முல்லை அரும்பும் கார்மாலை',
    thinai: 'mullai',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-peyanar',
    patronId: null,
    speaker: 'Thalaivan',
    thurai: 'Viṉai Muṟṟi Mīḷum — Chieftain urging his charioteer homeward as monsoon jasmine opens',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'கார்வானம் முழங்கக் கானம் தழைப்ப',
      'மான்இனம் துள்ளும் முல்லைப் புறவில்',
      'தேர்செல ஊர்க பாக நம்',
      'காரிகை நுதற்பசப்பு ஆற்றும் மாலை.',
    ],
    transliteration: [
      'kārvāṉam muḻaṅkak kāṉam taḻaippa',
      'māṉiṉam tuḷḷum mullaip puṟavil',
      'tērcela ūrka pāka nam',
      'kārikai nutaṟpacappu āṟṟum mālai.',
    ],
    translation:
      'Drive the chariot swiftly, charioteer, across the jasmine woods where monsoon thunder rolls and herds of deer leap through fresh grass—so we reach her this evening and soothe the longing on her brow.',
    mutalporul: {
      land: 'mullai',
      perumpoluthu: 'kar',
      sirupoluthu: 'malai',
    },
    uriporul: 'Iruttal',
    karupporul: {
      deity: [],
      flora: ['karu-mullai-jasmine', 'karu-konrai'],
      fauna: ['karu-deer'],
      water: [],
    },
    attestedPlaces: [],
    archetypalRegionAnchor: {
      region: 'Pastoral Uplands near Madurai',
      coords: [10.18, 77.92],
    },
    ullurai: null,
    iraicchi: {
      ecologicalCue: 'Leaping deer couples rejoicing in newly green monsoon meadows',
      elements: ['karu-deer', 'karu-mullai-jasmine'],
      emotionalResonance:
        'Heightens the chieftain’s urgency to reunite with his patient wife before evening deepens.',
    },
    resonatesWith: [
      {
        targetPoemId: 'kuruntokai-066',
        score: 0.85,
        reason: 'Paired Mullai monsoon dusk longing and promised return.',
      },
    ],
  },
  {
    id: 'ainkurunuru-061',
    corpusDivision: 'akam',
    work: 'Aiṅkuṟunūṟu',
    workTamil: 'ஐங்குறுநூறு',
    poemNumber: 61,
    title: 'Buffalo in the Uraiyur Lotus Pond',
    titleTamil: 'உறந்தை மருதப் பொய்கை',
    thinai: 'marutam',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-orampokiyar',
    patronId: null,
    speaker: 'Thozhi',
    thurai: 'Vāyil Maṟuttal — Thozhi refusing entry to the hero returning at dawn from courtesans',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'உறந்தை வளவயல் மருதத் துறைவ',
      'கருங்கோட்டு எருமை தாமரை கலக்கிப்',
      'புதுப்புனல் படியும் வைகறைப் பொழுதில்',
      'எம்தலை நின்மொழி நம்புவம் கொல்லோ.',
    ],
    transliteration: [
      'uṟantai vaḷavayal marutat tuṟaiva',
      'karuṅkōṭṭu erumai tāmarai kalakkip',
      'putuppuṉal paṭiyum vaikaṟaip poḻutil',
      'emtalai niṉmoḻi nampuvam kollō.',
    ],
    translation:
      'Lord of Uraiyur’s rich marutam riverbanks, where dark-horned buffaloes stir up the lotus pond at pre-dawn and plunge into fresh floodwaters: how can we trust your sweet words at our doorway?',
    mutalporul: {
      land: 'marutam',
      perumpoluthu: 'ilavenil',
      sirupoluthu: 'vaikarai',
    },
    uriporul: 'Oodal',
    karupporul: {
      deity: [],
      flora: ['karu-marutam-tree', 'karu-lotus'],
      fauna: ['karu-buffalo'],
      water: ['karu-river'],
    },
    attestedPlaces: ['place-uraiyur'],
    archetypalRegionAnchor: {
      region: 'Uraiyur Kaveri Plains',
      coords: [10.8308, 78.6799],
    },
    ullurai: {
      subtype: 'Marutam Oodal Ullurai',
      literalElements: ['karu-buffalo', 'karu-lotus', 'karu-river'],
      impliedMeaning:
        'The dark buffalo trampling the home lotus pond to wallow in new floodwaters mirrors the hero neglecting his noble household for fleeting urban pleasures.',
    },
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'kuruntokai-025',
        score: 0.77,
        reason: 'Dawn riverine irony and quiet reproach in Marutam water imagery.',
      },
      {
        targetPoemId: 'akanānuru-036',
        score: 0.81,
        reason: 'Urban Marutam riverbanks and Kaveri–Vaigai fertile plains.',
      },
    ],
  },
  {
    id: 'kuruntokai-025',
    corpusDivision: 'akam',
    work: 'Kuruntokai',
    workTamil: 'குறுந்தொகை',
    poemNumber: 25,
    title: 'Only the White Heron Watched',
    titleTamil: 'யாரும் இல்லை தானே கள்வன்',
    thinai: 'kurinji',
    purathinai: null,
    thinaiMayakkam: ['marutam'],
    poetId: 'poet-kapilar',
    patronId: null,
    speaker: 'Thalaivi',
    thurai: 'Ciṟaippuṟam — Thalaivi recalling their solitary vow when only a green-legged heron stood by',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'யாரும் இல்லை தானே கள்வன்',
      'தானது பொய்ப்பின் யான்எவன் செய்கோ',
      'தினைத்தாள் அன்ன சிறுபசுங் கால',
      'ஒழுகுநீர் ஆரல் பார்க்கும்',
      'குருகும் உண்டுதான் மணந்த ஞான்றே.',
    ],
    transliteration: [
      'yārum illai tāṉē kaḷvaṉ',
      'tāṉatu poyppiṉ yāṉevaṉ ceykō',
      'tiṉaittāḷ aṉṉa ciṟupacuṅ kāla',
      'oḻukunīr āral pārkkum',
      'kurukum uṇṭutāṉ maṇanta ñāṉṟē.',
    ],
    translation:
      'No one else was there—only that thief himself; if he breaks his word, what can I do? Only a white heron with thin green legs like millet stalks stood watching for eels in the running water on the day he took me.',
    mutalporul: {
      land: 'kurinji',
      perumpoluthu: 'koothir',
      sirupoluthu: 'vaikarai',
    },
    uriporul: 'Punartal',
    karupporul: {
      deity: [],
      flora: [],
      fauna: ['karu-heron'],
      water: ['karu-river'],
    },
    attestedPlaces: [],
    archetypalRegionAnchor: {
      region: 'Kaveri–Kolli Foothill Streams',
      coords: [11.12, 78.25],
    },
    ullurai: {
      subtype: 'Tiṇai Mayakkam Ullurai',
      literalElements: ['karu-heron', 'karu-river'],
      impliedMeaning:
        'A heron (canonical to Marutam/Neytal streams) appearing inside a Kuriñci poem illustrates sanctioned Karupporuḷ Tiṇai Mayakkam: the bird was absorbed in hunting eels, leaving the heroine without a human witness.',
    },
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'ainkurunuru-061',
        score: 0.77,
        reason: 'Shared Marutam water-and-bird imagery crossing into Kuriñci via Tiṇai Mayakkam.',
      },
    ],
  },
  {
    id: 'akanānuru-036',
    corpusDivision: 'akam',
    work: 'Akanānūru',
    workTamil: 'அகநானூறு',
    poemNumber: 36,
    title: 'Vaigai Floods Around Ancient Madurai',
    titleTamil: 'கூடல் வையைப் புதுப்புனல்',
    thinai: 'marutam',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-mankudi-marutanar',
    patronId: 'patron-neduncheliyan',
    speaker: 'Thalaivi',
    thurai: 'Ūṭal — Heroine rebuking the hero after Vaigai festival bathing in Madurai',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'தென்னவன் கூடல் வையைப் புதுப்புனல்',
      'மருத நிழற்கரை மலர்தா மரைசூழ்',
      'நாரை ஆர்ப்ப வைகறை வாராய்',
      'ஊரவர் அலர்தூற்ற நீநகைத் தனையே.',
    ],
    transliteration: [
      'teṉṉavaṉ kūṭal vaiyaip putuppuṉal',
      'maruta niḻaṟkarai malartā maraicūḻ',
      'nārai ārppa vaikaṟai vārāy',
      'ūravar alartūṟṟa nīnakait taṉaiyē.',
    ],
    translation:
      'Along the fresh Vaigai currents of the Pāṇḍya’s Madurai, where marutam shade cools blooming lotuses and herons cry at dawn, you linger smiling while town gossip spreads across the street.',
    mutalporul: {
      land: 'marutam',
      perumpoluthu: 'kar',
      sirupoluthu: 'vaikarai',
    },
    uriporul: 'Oodal',
    karupporul: {
      deity: [],
      flora: ['karu-marutam-tree', 'karu-lotus'],
      fauna: ['karu-heron'],
      water: ['karu-river'],
    },
    attestedPlaces: ['place-madurai'],
    archetypalRegionAnchor: {
      region: 'Madurai & Vaigai Plain',
      coords: [9.9252, 78.1198],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'ainkurunuru-061',
        score: 0.81,
        reason: 'Parallel urban riverine Oodal settings at Madurai and Uraiyur.',
      },
    ],
  },
  {
    id: 'narrinai-023',
    corpusDivision: 'akam',
    work: 'Naṟṟiṇai',
    workTamil: 'நற்றிணை',
    poemNumber: 23,
    title: 'Pearl Shores of Ancient Korkai',
    titleTamil: 'கொற்கை முன்துறை முத்து',
    thinai: 'neytal',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-ammuvanar',
    patronId: 'patron-neduncheliyan',
    speaker: 'Thozhi',
    thurai: 'Kuṟi Peyarntīṭal — Thozhi gently turning the hero away from the puṉṉai grove by Korkai harbor',
    era: 'Early–Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'கொற்கை முன்துறைப் பொலங்கல வெறுக்கை',
      'வலம்புரி முத்தம் விளங்கும் எக்கர்',
      'புன்னை நிழற்கழி நண்டுகள் ஓட',
      'எற்பாடு கழிந்தது சேர்ப்ப வாரல்.',
    ],
    transliteration: [
      'koṟkai muntuṟaip polaṅkala veṟukkai',
      'valampuri muttam viḷaṅkum ekkar',
      'puṉṉai niḻaṟkaḻi naṇṭukaḷ ōṭa',
      'eṟpāṭu kaḻintatu cērppa vāral.',
    ],
    translation:
      'At the gleaming outer harbor of Korkai—where golden-prowed ships trade and right-whorled conches and pearls shine on the sandbanks—crabs scatter beneath the puṉṉai shade as sunset fades; do not linger secretly here, lord of the shore.',
    mutalporul: {
      land: 'neytal',
      perumpoluthu: 'munpani',
      sirupoluthu: 'erpadu',
    },
    uriporul: 'Irangal',
    karupporul: {
      deity: [],
      flora: ['karu-punnai', 'karu-neytal-lily'],
      fauna: ['karu-crab'],
      water: ['karu-salt-marsh'],
    },
    attestedPlaces: ['place-korkai'],
    archetypalRegionAnchor: {
      region: 'Korkai Pearl Harbor',
      coords: [8.6333, 78.0667],
    },
    ullurai: {
      subtype: 'Neytal Harbor Ullurai',
      literalElements: ['karu-punnai', 'karu-crab', 'karu-salt-marsh'],
      impliedMeaning:
        'Just as shore crabs retreat into burrows before the approaching chariot wheels, the heroine’s shyness withdraws when rumors spread along Korkai’s bustling quay.',
    },
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'pattinappalai-126',
        score: 0.84,
        reason: 'Paired Sangam maritime emporia—Pāṇḍya Korkai and Cōḻa Poompuhar.',
      },
      {
        targetPoemId: 'akanānuru-149',
        score: 0.82,
        reason: 'Indian Ocean ship trade across east- and west-coast Sangam ports.',
      },
    ],
  },
  {
    id: 'pattinappalai-126',
    corpusDivision: 'akam',
    work: 'Paṭṭiṉappālai (Pattuppāṭṭu)',
    workTamil: 'பட்டினப்பாலை',
    poemNumber: 126,
    title: 'Warehouses and Beacons of Poompuhar',
    titleTamil: 'பூம்புகார் நாவாய்த் துறை',
    thinai: 'neytal',
    purathinai: null,
    thinaiMayakkam: ['palai'],
    poetId: 'poet-uruttirankannanar',
    patronId: 'patron-karikalan',
    speaker: 'Thalaivan',
    thurai: 'Celavu Aḻuṅkal — Hero declaring he would not leave his beloved even to win prosperous Poompuhar',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'நீரின் வந்த நிமிர்பரிப் புரவியும்',
      'காலின் வந்த கருங்கறி மூடையும்',
      'புகார் முன்துறைப் புலிப்பொறி பொறித்துப்',
      'பெறினும் பிரியேன் என்நெஞ்சு அறியே.',
    ],
    transliteration: [
      'nīriṉ vanta nimirparip puraviyum',
      'kāliṉ vanta karuṅkaṟi mūṭaiyum',
      'pukār muntuṟaip pulippoṟi poṟittup',
      'peṟiṉum piriyēṉ eṉṉeñcu aṟiyē.',
    ],
    translation:
      'Swift steeds arriving by sea and black pepper sacks arriving by cart stand stamped with the Cōḻa tiger seal along Poompuhar’s harbor—yet even were all this port mine, my heart refuses to part from her.',
    mutalporul: {
      land: 'neytal',
      perumpoluthu: 'ilavenil',
      sirupoluthu: 'erpadu',
    },
    uriporul: 'Irangal',
    karupporul: {
      deity: [],
      flora: ['karu-punnai'],
      fauna: [],
      water: ['karu-salt-marsh', 'karu-river'],
    },
    attestedPlaces: ['place-poompuhar'],
    archetypalRegionAnchor: {
      region: 'Poompuhar (Kāvērippūmpaṭṭiṉam)',
      coords: [11.144, 79.855],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'narrinai-023',
        score: 0.84,
        reason: 'Maritime customs and coastal trade imagery linking Poompuhar and Korkai.',
      },
      {
        targetPoemId: 'akanānuru-149',
        score: 0.88,
        reason: 'Black pepper trade and maritime ships linking Cōḻa Poompuhar with Cēra Muziris.',
      },
    ],
  },
  {
    id: 'akanānuru-149',
    corpusDivision: 'akam',
    work: 'Akanānūru',
    workTamil: 'அகநானூறு',
    poemNumber: 149,
    title: 'Yavana Ships at Muziris Harbor',
    titleTamil: 'யவனர் தந்த வினைமாண் நன்கலம்',
    thinai: 'neytal',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-erukkaddur-tayankannanar',
    patronId: 'patron-selvakkadunko',
    speaker: 'Thozhi',
    thurai: 'Varavu Uṇarttal — Comparing the bustling clamor of town rumors to busy Muziris on the Periyar',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'சேரலர் சுள்ளியம் பேரியாற்று வெண்ணுரை கலங்க',
      'யவனர் தந்த வினைமாண் நன்கலம்',
      'பொன்னொடு வந்து கறியொடு பெயரும்',
      'வளங்கெழு முசிறி ஆர்ப்பெழ வளைஇ.',
    ],
    transliteration: [
      'cēralar cuḷḷiyam pēriyāṟṟu veṇṇurai kalaṅka',
      'yavaṉar tanta viṉaimāṇ naṉkalam',
      'poṉṉoṭu vantu kaṟiyoṭu peyarum',
      'vaḷaṅkeḻu muciṟi ārppu-eḻa vaḷaii.',
    ],
    translation:
      'Churning the white foam of the Cēras’ great Periyar River, finely built Yavana vessels arrive laden with gold and depart filled with pepper—and such is the clamor of prosperous Muziris.',
    mutalporul: {
      land: 'neytal',
      perumpoluthu: 'koothir',
      sirupoluthu: 'erpadu',
    },
    uriporul: 'Irangal',
    karupporul: {
      deity: [],
      flora: ['karu-neytal-lily'],
      fauna: [],
      water: ['karu-salt-marsh', 'karu-river'],
    },
    attestedPlaces: ['place-muziris'],
    archetypalRegionAnchor: {
      region: 'Muziris / Pattanam (Periyar Delta)',
      coords: [10.1568, 76.2093],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'pattinappalai-126',
        score: 0.88,
        reason: 'Direct inter-coastal pepper and gold trade across Muziris and Poompuhar.',
      },
      {
        targetPoemId: 'akanānuru-227',
        score: 0.79,
        reason: 'Maritime anchorage and littoral longing across Alagankulam and Thondi.',
      },
    ],
  },
  {
    id: 'akanānuru-227',
    corpusDivision: 'akam',
    work: 'Akanānūru',
    workTamil: 'அகநானூறு',
    poemNumber: 227,
    title: 'Twilight Sails off Maruṅkūr & Thondi',
    titleTamil: 'மருங்கூர்ப் பட்டினம் நெய்தல்',
    thinai: 'neytal',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-ammuvanar',
    patronId: null,
    speaker: 'Thalaivi',
    thurai: 'Mālai Iraṅkal — Watching eastern Palk Bay sails at dusk while awaiting the hero’s return',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'மருங்கூர்ப் பட்டினத்து ஓங்குமணல் எக்கர்',
      'தொண்டிக் கடற்கழி நெய்தல் கூம்ப',
      'வங்கம் அணையும் எற்பாடு காணின்',
      'என்கண் பனித்துயர் ஆற்றல் அரிதே.',
    ],
    transliteration: [
      'maruṅkūrp paṭṭiṉattu ōṅkumaṇal ekkar',
      'toṇṭik kaṭaṟkaḻi neytal kūmpa',
      'vaṅkam aṇaiyum eṟpāṭu kāṇiṉ',
      'eṉkaṇ paṉittuyar āṟṟal aritē.',
    ],
    translation:
      'Along the high sandspits of Maruṅkūr and the tidal lagoons of eastern Thondi, when neytal lilies fold and sea-vessels glide ashore at sunset, it is hard to bear the tears of longing in my eyes.',
    mutalporul: {
      land: 'neytal',
      perumpoluthu: 'pinpani',
      sirupoluthu: 'erpadu',
    },
    uriporul: 'Irangal',
    karupporul: {
      deity: [],
      flora: ['karu-neytal-lily', 'karu-punnai'],
      fauna: ['karu-crab'],
      water: ['karu-salt-marsh'],
    },
    attestedPlaces: ['place-alagankulam', 'place-thondi-pandya'],
    archetypalRegionAnchor: {
      region: 'Alagankulam & Palk Bay Littoral',
      coords: [9.55, 78.99],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'narrinai-023',
        score: 0.8,
        reason: 'Pāṇḍya eastern littoral dusk longing (Iraṅkal).',
      },
    ],
  },
  {
    id: 'kuruntokai-037',
    corpusDivision: 'akam',
    work: 'Kuruntokai',
    workTamil: 'குறுந்தொகை',
    poemNumber: 37,
    title: 'The Elephant Stripping Yā Bark',
    titleTamil: 'யாஅம் பொழிந்த வறள்நிலம்',
    thinai: 'palai',
    purathinai: null,
    thinaiMayakkam: [],
    poetId: 'poet-palai-perunkadunko',
    patronId: null,
    speaker: 'Thozhi',
    thurai: 'Pirivin Āṟṟuvittal — Thozhi consoling the heroine by describing tender wildlife on the arid path',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'நசைபெரிது உடையர் நல்கலும் நல்குவர்',
      'பிடிபசி களைஇய பெருங்கை வேழம்',
      'மென்சினை யாஅம் பொளிக்கும்',
      'அன்பின தோழிஅவர் சென்ற ஆறே.',
    ],
    transliteration: [
      'nacaiperitu uṭaiyar nalkalum nalkuvar',
      'piṭipaci kaḷaiiya peruṅkai vēḻam',
      'meṉciṉai yāam poḷikkum',
      'aṉpiṉa tōḻi-avar ceṉṟa āṟē.',
    ],
    translation:
      'He holds deep affection and will surely return with grace: even along the parched wilderness trail he travels, a mighty bull elephant strips the tender moist bark of the yā tree to soothe the hunger of his mate.',
    mutalporul: {
      land: 'palai',
      perumpoluthu: 'mutuvenil',
      sirupoluthu: 'nanpakal',
    },
    uriporul: 'Pirital',
    karupporul: {
      deity: [],
      flora: ['karu-ya-tree'],
      fauna: ['karu-elephant'],
      water: [],
    },
    attestedPlaces: [],
    archetypalRegionAnchor: {
      region: 'Kongu–Palghat Arid Pass',
      coords: [10.78, 76.95],
    },
    ullurai: null,
    iraicchi: {
      ecologicalCue: 'Bull elephant peeling moist yā bark for its thirsty mate in midday drought',
      elements: ['karu-elephant', 'karu-ya-tree'],
      emotionalResonance:
        'Canonical textbook example of Iṟaicchi (Tolkāppiyam Poruḷiyal 35): witnessing such compassion along the dry pass reassures the heroine that her distant lover will never forget her.',
    },
    resonatesWith: [
      {
        targetPoemId: 'patirruppattu-074',
        score: 0.76,
        reason: 'Arid Kongu interior tracks connecting Palghat passes and Kodumanal.',
      },
    ],
  },
  {
    id: 'patirruppattu-074',
    corpusDivision: 'puram',
    work: 'Patirruppattu',
    workTamil: 'பதிற்றுப்பத்து',
    poemNumber: 74,
    title: 'Jewels and Furnaces of Kodumanal',
    titleTamil: 'கொடுமணம் பட்ட வினைமாண் அருங்கலம்',
    thinai: 'palai',
    purathinai: 'padan',
    thinaiMayakkam: [],
    poetId: 'poet-kapilar',
    patronId: 'patron-selvakkadunko',
    speaker: 'Poet',
    thurai: 'Pāṭāṇ — Praising Cēra wealth crafted in Kodumanal and Karuvūr',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'கொடுமணம் பட்ட வினைமாண் அருங்கலம்',
      'பந்தர்ப் பயந்த பலர்புகழ் முத்தம்',
      'கருவூர் ஆன்பொருநை வளநாட',
      'பாணர் கைநிறைய நல்கும் வேந்தே.',
    ],
    transliteration: [
      'koṭumaṇam paṭṭa viṉaimāṇ aruṅkalam',
      'pantarp payanta palarpukaḻ muttam',
      'karuvūr āṉporunai vaḷanāṭa',
      'pāṇar kainiṟaiya nalkum vēntē.',
    ],
    translation:
      'Rare, finely wrought ornaments crafted at Kodumanal and famed pearls brought through Panthar—lord of Karuvūr on the Amaravati, you shower them freely into the hands of visiting bards.',
    mutalporul: {
      land: 'palai',
      perumpoluthu: 'ilavenil',
      sirupoluthu: 'nanpakal',
    },
    uriporul: null,
    karupporul: {
      deity: [],
      flora: ['karu-ya-tree'],
      fauna: ['karu-red-dog'],
      water: ['karu-river'],
    },
    attestedPlaces: ['place-kodumanal', 'place-karur'],
    archetypalRegionAnchor: {
      region: 'Kodumanal & Karur Corridor',
      coords: [11.0125, 78.16],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'kuruntokai-037',
        score: 0.76,
        reason: 'Kongu interior landscape linking Pālai transit tracks to Kodumanal.',
      },
      {
        targetPoemId: 'purananuru-109',
        score: 0.82,
        reason: 'Kapilar’s Pāṭāṇ–Uḻiñai courtly network linking Cēra and Vēḷir patrons.',
      },
    ],
  },
  {
    id: 'purananuru-109',
    corpusDivision: 'puram',
    work: 'Puranānūru',
    workTamil: 'புறநானூறு',
    poemNumber: 109,
    title: 'Parambu Hill Cannot Be Taken by Siege',
    titleTamil: 'அளிதோ தானே பாரியது பறம்பே',
    thinai: 'kurinji',
    purathinai: 'ulinai',
    thinaiMayakkam: [],
    poetId: 'poet-kapilar',
    patronId: 'patron-pari',
    speaker: 'Poet',
    thurai: 'Nocci / Uḻiñai — Kapilar challenging the Three Crowned Kings besieging Vēḷ Pāri’s self-sustaining Parambu Hill',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'அளிதோ தானே பாரியது பறம்பே',
      'நளிகொள் முரசின் மூவிரும் முற்றினும்',
      'உழவர் உழாதன நான்குபயன் உடைத்தே',
      'ஒன்றே சிறியிலை வெதிரின் நெல்விளை யும்மே.',
    ],
    transliteration: [
      'aḷitō tāṉē pāriyatu paṟampē',
      'naḷikoḷ muraciṉ mūvirum muṟṟiṉum',
      'uḻavar uḻātaṉa nāṉkupayaṉ uṭaittē',
      'oṉṟē ciṟiyilai vetiriṉ nelviḷai yummē.',
    ],
    translation:
      'Pitiable indeed you think Pāri’s Parambu Hill—yet even if all three drum-beating kings besiege it together, it yields four unploughed harvests of bamboo rice, jackfruit, sweet roots, and cliffside honey.',
    mutalporul: {
      land: 'kurinji',
      perumpoluthu: 'koothir',
      sirupoluthu: 'yamam',
    },
    uriporul: null,
    karupporul: {
      deity: [],
      flora: ['karu-kurinji-flower', 'karu-vengai'],
      fauna: ['karu-honeybee'],
      water: [],
    },
    attestedPlaces: ['place-parambu'],
    archetypalRegionAnchor: {
      region: 'Parambu Malai (Piranmalai)',
      coords: [10.2359, 78.438],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'patirruppattu-074',
        score: 0.82,
        reason: 'Kapilar’s poetic diplomacy across Vēḷir and Cēra royal courts.',
      },
      {
        targetPoemId: 'purananuru-192',
        score: 0.72,
        reason: 'Puranānūru ethical courage in the face of royal power.',
      },
    ],
  },
  {
    id: 'purananuru-192',
    corpusDivision: 'puram',
    work: 'Puranānūru',
    workTamil: 'புறநானூறு',
    poemNumber: 192,
    title: 'Every Town Is Ours, All Are Kin',
    titleTamil: 'யாதும் ஊரே யாவரும் கேளிர்',
    thinai: 'palai',
    purathinai: 'kanci',
    thinaiMayakkam: [],
    poetId: 'poet-kaniyan-pungundranar',
    patronId: null,
    speaker: 'Poet',
    thurai: 'Poruṇmoḻikkāñci — Philosophical counsel on universal kinship and equanimity before destiny',
    era: 'Early–Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'யாதும் ஊரே யாவரும் கேளிர்',
      'தீதும் நன்றும் பிறர்தர வாரா',
      'நோதலும் தணிதலும் அவற்றோ ரன்ன',
      'சாதலும் புதுவது அன்றே வாழ்தல்.',
    ],
    transliteration: [
      'yātum ūrē yāvarum kēḷir',
      'tītum naṉṟum piṟartara vārā',
      'nōtalum taṇitalum avaṟṟō raṉṉa',
      'cātalum putuvatu aṉṟē vāḻtal.',
    ],
    translation:
      'Every town is our hometown, and all people are our kin. Neither evil nor good comes to us from others; pain and its easing arise likewise from within. Death is nothing new, nor do we marvel at life as mere sweetness.',
    mutalporul: {
      land: 'palai',
      perumpoluthu: 'pinpani',
      sirupoluthu: 'nanpakal',
    },
    uriporul: null,
    karupporul: {
      deity: [],
      flora: [],
      fauna: [],
      water: ['karu-river'],
    },
    attestedPlaces: [],
    archetypalRegionAnchor: {
      region: 'Ancient Tamilakam Heartlands',
      coords: [10.28, 78.52],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'kuruntokai-040',
        score: 0.74,
        reason: 'Transcending lineage boundaries through universal kinship.',
      },
      {
        targetPoemId: 'purananuru-235',
        score: 0.79,
        reason: 'Puranānūru stoic contemplation on impermanence and honor.',
      },
    ],
  },
  {
    id: 'purananuru-235',
    corpusDivision: 'puram',
    work: 'Puranānūru',
    workTamil: 'புறநானூறு',
    poemNumber: 235,
    title: 'When Wine Was Little He Gave It All',
    titleTamil: 'சிறியகட் பெறினே எமக்கீயும் மன்னே',
    thinai: 'mullai',
    purathinai: 'padan',
    thinaiMayakkam: [],
    poetId: 'poet-avvaiyar',
    patronId: 'patron-neduncheliyan',
    speaker: 'Bard',
    thurai: 'Kaiyaṟunilai / Pāṭāṇ — Auvaiyār mourning the unmatched hospitality of her fallen patron',
    era: 'Middle Sangam',
    textSource: 'Tamil Wikisource / Project Madurai (PD)',
    translationLicense: 'CC BY 4.0 (Project Original)',
    moolam: [
      'சிறியகட் பெறினே எமக்கீயும் மன்னே',
      'பெரியகட் பெறினே',
      'யாம் பாடத் தான்மகிழ்ந்து உண்ணும் மன்னே',
      'சிறுசோற் றானும் நனிபல கலத்தன் மன்னே.',
    ],
    transliteration: [
      'ciṟiyakaṭ peṟiṉē emakkīyum maṉṉē',
      'periyakaṭ peṟiṉē',
      'yām pāṭat tāṉmakiḻntu uṇṇum maṉṉē',
      'ciṟucōṟ ṟāṉum naṉipala kalattaṉ maṉṉē.',
    ],
    translation:
      'When he had only a little palm-wine, he gave it all to us; when he had much, he delighted in sharing it while we sang. Even with a modest meal, he served many bowls beside his own.',
    mutalporul: {
      land: 'mullai',
      perumpoluthu: 'kar',
      sirupoluthu: 'malai',
    },
    uriporul: null,
    karupporul: {
      deity: [],
      flora: ['karu-mullai-jasmine'],
      fauna: [],
      water: [],
    },
    attestedPlaces: ['place-madurai'],
    archetypalRegionAnchor: {
      region: 'Tagadur–Vaigai Bardic Road',
      coords: [10.45, 78.15],
    },
    ullurai: null,
    iraicchi: null,
    resonatesWith: [
      {
        targetPoemId: 'purananuru-192',
        score: 0.79,
        reason: 'Shared Puranānūru reflection on mortality, patronage, and noble character.',
      },
      {
        targetPoemId: 'purananuru-109',
        score: 0.76,
        reason: 'Bardic devotion to generous Sangam patrons.',
      },
    ],
  },
];

/**
 * Taxonomy Normalization Dictionary resolving Sangam aliases to canonical IDs.
 */
export const ALIAS_DICTIONARY: Record<string, string> = {
  murugan: 'karu-seyon',
  velan: 'karu-seyon',
  seyon: 'karu-seyon',
  kurinji: 'thinai-kurinji',
  kurinci: 'thinai-kurinji',
  pukar: 'place-poompuhar',
  kaveripoompattinam: 'place-poompuhar',
  khaberis: 'place-poompuhar',
  kolchi: 'place-korkai',
  kolkhoi: 'place-korkai',
  kudal: 'place-madurai',
  keezhadi: 'place-madurai',
  urantai: 'place-uraiyur',
  argaru: 'place-uraiyur',
  vanci: 'place-karur',
  pattanam: 'place-muziris',
  muciri: 'place-muziris',
  podhigai: 'place-agasthyamalai',
  piranmalai: 'place-parambu',
};

const THINAI_CENTERS: Record<ThinaiId, [number, number, number]> = {
  kurinji: [-12, 8.5, -6],
  mullai: [-7, 2.5, 11],
  marutam: [11, 1.5, 8],
  neytal: [13, -4.5, -7],
  palai: [0, -7.5, -13],
};

function seededOffset(seed: string, scale: number): [number, number, number] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rx = ((h & 0xff) / 255 - 0.5) * 2 * scale;
  const ry = (((h >>> 8) & 0xff) / 255 - 0.5) * 2 * scale;
  const rz = (((h >>> 16) & 0xff) / 255 - 0.5) * 2 * scale;
  return [rx, ry, rz];
}

export function buildKnowledgeGraph(): KnowledgeGraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const nodeMap: Record<string, GraphNode> = Object.create(null);

  const addNode = (node: GraphNode) => {
    nodes.push(node);
    nodeMap[node.id] = node;
  };

  // 1. Five Thinai Hub Nodes
  for (const tId of THINAI_ORDER) {
    const entry = TOLKAPPIYAM_MATRIX[tId];
    addNode({
      id: `thinai-${tId}`,
      type: 'thinai',
      label: entry.name,
      tamilLabel: entry.tamilName,
      thinai: tId,
      glyph: entry.glyph,
      position: [...THINAI_CENTERS[tId]],
      degree: 0,
      summary: `${entry.land} · ${entry.uriporul} (${entry.uriporulMeaning})`,
    });
  }

  // 2. Twelve Verified Sangam Place Nodes
  for (const place of SANGAM_GAZETTEER) {
    const center = THINAI_CENTERS[place.thinai];
    const [ox, oy, oz] = seededOffset(place.id, 5.4);
    addNode({
      id: place.id,
      type: 'place',
      label: place.label,
      tamilLabel: place.tamilName,
      thinai: place.thinai,
      glyph: TOLKAPPIYAM_MATRIX[place.thinai].glyph,
      position: [center[0] + ox * 1.15, center[1] + oy * 0.7 - 1.5, center[2] + oz * 1.15],
      degree: 0,
      summary: `${place.dynasty} · ${place.certaintyDetail}`,
    });
    edges.push({
      id: `edge-${place.id}-thinai`,
      source: place.id,
      target: `thinai-${place.thinai}`,
      type: 'BELONGS_TO_THINAI',
      weight: 0.65,
    });
  }

  // 3. Karupporul Ecological Nodes
  for (const karu of KARUPPORUL_CATALOG) {
    const center = THINAI_CENTERS[karu.canonicalThinai];
    const [ox, oy, oz] = seededOffset(karu.id, 4.8);
    addNode({
      id: karu.id,
      type: 'karupporul',
      label: karu.label,
      tamilLabel: karu.tamilName,
      thinai: karu.canonicalThinai,
      glyph: TOLKAPPIYAM_MATRIX[karu.canonicalThinai].glyph,
      position: [center[0] + ox, center[1] + oy + 2.2, center[2] + oz],
      degree: 0,
      summary: `${karu.category.toUpperCase()} · ${karu.description}`,
    });
    edges.push({
      id: `edge-${karu.id}-thinai`,
      source: karu.id,
      target: `thinai-${karu.canonicalThinai}`,
      type: 'BELONGS_TO_THINAI',
      weight: 0.55,
    });
  }

  // 4. Poets & Patrons (clustered softly toward upper/central court canopy)
  POETS_CATALOG.forEach((poet, idx) => {
    const angle = (idx / POETS_CATALOG.length) * Math.PI * 2;
    addNode({
      id: poet.id,
      type: 'poet',
      label: poet.name,
      tamilLabel: poet.tamilName,
      thinai: 'puram',
      glyph: 'crest',
      position: [Math.cos(angle) * 7.5, 9.8 + (idx % 3) * 1.4, Math.sin(angle) * 7.5],
      degree: 0,
      summary: `${poet.era} · ${poet.biography}`,
    });
  });

  PATRONS_CATALOG.forEach((patron, idx) => {
    const angle = (idx / PATRONS_CATALOG.length) * Math.PI * 2 + 0.4;
    addNode({
      id: patron.id,
      type: 'patron',
      label: patron.name,
      tamilLabel: patron.tamilName,
      thinai: 'puram',
      glyph: 'crest',
      position: [Math.cos(angle) * 5.2, 13.0, Math.sin(angle) * 5.2],
      degree: 0,
      summary: `${patron.dynasty} · ${patron.biography}`,
    });
    if (nodeMap[patron.seatPlaceId]) {
      edges.push({
        id: `edge-${patron.id}-seat`,
        source: patron.id,
        target: patron.seatPlaceId,
        type: 'ATTESTED_AT',
        weight: 0.75,
        label: 'Royal Seat',
      });
    }
  });

  // 5. Flagship Poem Nodes + Typed Semantic / Ullurai / Iraicchi / Resonance Edges
  for (const poem of FLAGSHIP_POEMS) {
    const center = THINAI_CENTERS[poem.thinai];
    const [ox, oy, oz] = seededOffset(poem.id, 4.2);
    const isPuram = poem.corpusDivision === 'puram';
    addNode({
      id: poem.id,
      type: 'poem',
      label: `${poem.work} ${poem.poemNumber}: ${poem.title}`,
      tamilLabel: poem.titleTamil,
      thinai: isPuram ? 'puram' : poem.thinai,
      glyph: isPuram ? 'crest' : TOLKAPPIYAM_MATRIX[poem.thinai].glyph,
      position: [
        center[0] * 0.72 + ox,
        (isPuram ? 6.2 : center[1]) + oy * 0.65,
        center[2] * 0.72 + oz,
      ],
      degree: 0,
      summary: `${poem.work} ${poem.poemNumber} · ${poem.thurai}`,
    });

    edges.push({
      id: `edge-${poem.id}-thinai`,
      source: poem.id,
      target: `thinai-${poem.thinai}`,
      type: 'BELONGS_TO_THINAI',
      weight: 0.9,
    });

    edges.push({
      id: `edge-${poem.id}-poet`,
      source: poem.id,
      target: poem.poetId,
      type: 'COMPOSED_BY',
      weight: 0.85,
    });

    if (poem.patronId) {
      edges.push({
        id: `edge-${poem.id}-patron`,
        source: poem.id,
        target: poem.patronId,
        type: 'PRAISES_PATRON',
        weight: 0.9,
      });
    }

    // Strict textual provenance: ONLY attestedPlaces emit ATTESTED_AT edges
    for (const placeId of poem.attestedPlaces) {
      if (nodeMap[placeId]) {
        edges.push({
          id: `edge-${poem.id}-place-${placeId}`,
          source: poem.id,
          target: placeId,
          type: 'ATTESTED_AT',
          weight: 0.92,
        });
      }
    }

    const allKaru = [
      ...poem.karupporul.deity,
      ...poem.karupporul.flora,
      ...poem.karupporul.fauna,
      ...poem.karupporul.water,
    ];
    for (const karuId of allKaru) {
      if (nodeMap[karuId]) {
        edges.push({
          id: `edge-${poem.id}-karu-${karuId}`,
          source: poem.id,
          target: karuId,
          type: 'CONTAINS_KARU',
          weight: 0.7,
        });
      }
    }

    for (const blendThinai of poem.thinaiMayakkam) {
      edges.push({
        id: `edge-${poem.id}-mayakkam-${blendThinai}`,
        source: poem.id,
        target: `thinai-${blendThinai}`,
        type: 'THINAI_MAYAKKAM_WITH',
        weight: 0.75,
        label: 'Tiṇai Mayakkam',
      });
    }

    if (poem.ullurai) {
      for (const karuId of poem.ullurai.literalElements) {
        if (nodeMap[karuId]) {
          edges.push({
            id: `edge-${poem.id}-ullurai-${karuId}`,
            source: poem.id,
            target: karuId,
            type: 'ULLURAI_MAPS',
            weight: 1.0,
            label: poem.ullurai.subtype,
          });
        }
      }
    }

    if (poem.iraicchi) {
      for (const karuId of poem.iraicchi.elements) {
        if (nodeMap[karuId]) {
          edges.push({
            id: `edge-${poem.id}-iraicchi-${karuId}`,
            source: poem.id,
            target: karuId,
            type: 'IRAICCHI_RESONATES',
            weight: 1.0,
            label: 'Iṟaicchi',
          });
        }
      }
    }
  }

  // 6. Deduplicated Semantic Resonance Edges
  const seenResonance = new Set<string>();
  for (const poem of FLAGSHIP_POEMS) {
    for (const res of poem.resonatesWith) {
      if (!nodeMap[res.targetPoemId]) continue;
      const pairKey = [poem.id, res.targetPoemId].sort().join('--');
      if (seenResonance.has(pairKey)) continue;
      seenResonance.add(pairKey);
      edges.push({
        id: `edge-res-${pairKey}`,
        source: poem.id,
        target: res.targetPoemId,
        type: 'RESONATES_WITH',
        weight: res.score,
        label: `${Math.round(res.score * 100)}% resonance`,
      });
    }
  }

  // Compute node degrees
  for (const edge of edges) {
    if (nodeMap[edge.source]) nodeMap[edge.source].degree += 1;
    if (nodeMap[edge.target]) nodeMap[edge.target].degree += 1;
  }

  return { nodes, edges, nodeMap };
}

export const KNOWLEDGE_GRAPH = buildKnowledgeGraph();

function indexById<T extends { id: string }>(
  items: readonly T[],
): Record<string, T> {
  const map: Record<string, T> = Object.create(null);
  for (const item of items) {
    map[item.id] = item;
  }
  return map;
}

export const POEM_MAP: Record<string, PoemRecord> = indexById(FLAGSHIP_POEMS);
export const PLACE_MAP = indexById(SANGAM_GAZETTEER);
export const KARU_MAP = indexById(KARUPPORUL_CATALOG);
export const POET_MAP = indexById(POETS_CATALOG);
export const PATRON_MAP = indexById(PATRONS_CATALOG);

function appendPoemIndex(
  index: Record<string, PoemRecord[]>,
  key: string,
  poem: PoemRecord,
): void {
  const bucket = index[key];
  if (bucket) bucket.push(poem);
  else index[key] = [poem];
}

export const POEMS_BY_PLACE: Record<string, PoemRecord[]> = Object.create(null);
export const POEMS_BY_KARU: Record<string, PoemRecord[]> = Object.create(null);
export const POEMS_BY_POET: Record<string, PoemRecord[]> = Object.create(null);
export const POEMS_BY_PATRON: Record<string, PoemRecord[]> = Object.create(null);
export const POEMS_BY_THINAI: Record<string, PoemRecord[]> = Object.create(null);

for (const poem of FLAGSHIP_POEMS) {
  appendPoemIndex(POEMS_BY_THINAI, poem.thinai, poem);
  appendPoemIndex(POEMS_BY_POET, poem.poetId, poem);
  if (poem.patronId) appendPoemIndex(POEMS_BY_PATRON, poem.patronId, poem);
  for (const placeId of poem.attestedPlaces) {
    appendPoemIndex(POEMS_BY_PLACE, placeId, poem);
  }
  const seenKaru = new Set<string>();
  for (const karuId of poem.karupporul.deity) seenKaru.add(karuId);
  for (const karuId of poem.karupporul.flora) seenKaru.add(karuId);
  for (const karuId of poem.karupporul.fauna) seenKaru.add(karuId);
  for (const karuId of poem.karupporul.water) seenKaru.add(karuId);
  for (const karuId of seenKaru) {
    appendPoemIndex(POEMS_BY_KARU, karuId, poem);
  }
}
