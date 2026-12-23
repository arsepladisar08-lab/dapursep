import type { CategoryRecord, RecipeRecord } from '../types/contract';

const SEED_TS = '2026-12-23T08:00:00+07:00';

export const SEED_CATEGORIES: CategoryRecord[] = [
  {
    id: 'SEED-CAT-001',
    slug: 'masakan-rumahan',
    name: 'Masakan Rumahan',
    description: 'Hidangan keluarga sehari-hari yang hangat dan mengenyangkan.',
    sort_order: 1,
    status: 'ACTIVE',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-CAT-002',
    slug: 'lauk-harian',
    name: 'Lauk Harian',
    description: 'Olahan ayam, ikan, tempe, dan tahu praktis pendamping nasi.',
    sort_order: 2,
    status: 'ACTIVE',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-CAT-003',
    slug: 'sarapan-cepat',
    name: 'Sarapan Cepat',
    description: 'Menu pagi siap dalam 15–30 menit sebelum beraktivitas.',
    sort_order: 3,
    status: 'ACTIVE',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-CAT-004',
    slug: 'sayur-sup',
    name: 'Sayur & Sup',
    description: 'Sajian berkuah bening maupun santan segar untuk keluarga.',
    sort_order: 4,
    status: 'ACTIVE',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-CAT-005',
    slug: 'camilan-dessert',
    name: 'Camilan & Dessert',
    description: 'Gorengan renyah dan jajanan pasar manis favorit.',
    sort_order: 5,
    status: 'ACTIVE',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-CAT-006',
    slug: 'minuman',
    name: 'Minuman',
    description: 'Minuman dingin segar tradisional Nusantara.',
    sort_order: 6,
    status: 'ACTIVE',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  }
];

export const SEED_RECIPES: RecipeRecord[] = [
  {
    id: 'SEED-RCP-001',
    slug: 'ayam-bakar-madu-teflon',
    title: 'Ayam Bakar Madu Teflon',
    category_id: 'SEED-CAT-002',
    summary: 'Praktis dipanggang di teflon dengan olesan madu, bawang putih, dan kecap manis yang meresap.',
    ingredients_json: JSON.stringify([
      '500 g paha ayam fillet',
      '3 sdm madu murni',
      '3 sdm kecap manis',
      '4 siung bawang putih halus',
      '1 sdm saus tiram',
      '1 buah jeruk nipis'
    ]),
    steps_json: JSON.stringify([
      'Lumuri ayam dengan air jeruk nipis dan garam selama 10 menit.',
      'Campur madu, kecap manis, bawang putih halus, dan saus tiram.',
      'Masak ayam di wajan teflon dengan api sedang sambil diolesi bumbu hingga matang kecokelatan.'
    ]),
    prep_time_minutes: 10,
    cook_time_minutes: 25,
    servings: 4,
    difficulty: 'MUDAH',
    is_popular: 'TRUE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-002',
    slug: 'nasi-goreng-kampung-spesial',
    title: 'Nasi Goreng Kampung Spesial',
    category_id: 'SEED-CAT-003',
    summary: 'Nasi goreng rumahan dengan bumbu ulek terasi, kecap manis, kerupuk renyah, dan telur mata sapi.',
    ingredients_json: JSON.stringify([
      '2 piring nasi putih dingin',
      '2 butir telur ayam',
      '5 butir bawang merah',
      '3 siung bawang putih',
      '2 sdm kecap manis',
      '1/2 sdt terasi bakar',
      'Kerupuk & timun secukupnya'
    ]),
    steps_json: JSON.stringify([
      'Ulek kasar bawang merah, bawang putih, cabai rawit, dan terasi.',
      'Tumis bumbu hingga harum, masukkan nasi putih dingin dan aduk rata di api besar.',
      'Tuang kecap manis dan garam, aduk hingga nasi beraroma smokey.',
      'Sajikan dengan telur mata sapi, irisan timun, dan kerupuk.'
    ]),
    prep_time_minutes: 10,
    cook_time_minutes: 20,
    servings: 4,
    difficulty: 'MUDAH',
    is_popular: 'TRUE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-003',
    slug: 'rendang-daging-sapi-minang',
    title: 'Rendang Daging Sapi Minang',
    category_id: 'SEED-CAT-001',
    summary: 'Daging sapi empuk dimasak perlahan bersama santan kental, serai, dan daun kunyit hingga berkaramel harum.',
    ingredients_json: JSON.stringify([
      '1 kg daging sapi has dalam',
      '1,5 liter santan kental',
      '10 butir bawang merah',
      '6 siung bawang putih',
      '15 buah cabai merah keriting',
      '2 batang serai memarkan',
      '1 lembar daun kunyit & 4 daun jeruk'
    ]),
    steps_json: JSON.stringify([
      'Haluskan bawang merah, bawang putih, cabai, lengkuas, dan jahe.',
      'Masak santan bersama bumbu halus, serai, daun kunyit, dan daun jeruk hingga mendidih.',
      'Masukkan potongan daging sapi, masak api kecil sambil sesekali diaduk hingga kuah menyusut cokelat gelap.'
    ]),
    prep_time_minutes: 20,
    cook_time_minutes: 100,
    servings: 6,
    difficulty: 'SULIT',
    is_popular: 'TRUE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-004',
    slug: 'soto-ayam-lamongan-koya-gurih',
    title: 'Soto Ayam Lamongan Koya Gurih',
    category_id: 'SEED-CAT-004',
    summary: 'Kuah kuning berempah serai dan kunyit dengan taburan koya udang renyah dan perasan jeruk nipis.',
    ingredients_json: JSON.stringify([
      '500 g dada ayam kampung bertulang, belah 2',
      '1,5 L air bersih untuk kuah kaldu',
      '2 btg serai, memarkan bagian putihnya',
      '4 lbr daun jeruk purut & 2 lbr daun salam',
      '6 siung bawang merah (haluskan)',
      '4 siung bawang putih (haluskan)',
      '3 cm kunyit bakar & 2 cm jahe (haluskan)',
      '3 btr kemiri sangrai (haluskan)',
      '50 g soun, seduh air hangat & tiriskan',
      '4 btr telur ayam rebus, belah dua',
      '5 keping kerupuk udang goreng + 2 sdm bawang putih goreng (untuk koya)',
      'Secukupnya garam, gula pasir, merica, daun bawang, & jeruk nipis'
    ]),
    steps_json: JSON.stringify([
      'Rebus ayam untuk kaldu gurih: Didihkan 1,5 liter air dalam panci, masukkan dada ayam bersama serai, daun jeruk, dan daun salam. Masak api sedang 20 menit hingga empuk lalu sisihkan kaldunya.',
      'Haluskan dan tumis bumbu kuning: Haluskan bawang merah, bawang putih, kunyit bakar, kemiri sangrai, dan jahe. Tumis dengan 3 sdm minyak hingga matang, harum, dan tidak berbau langu.',
      'Campurkan bumbu ke dalam kuah kaldu: Masukkan tumisan bumbu ke panci kaldu, bumbui garam, gula pasir, dan merica bubuk lalu masak api kecil 10 menit.',
      'Buat bubuk koya udang khas Lamongan: Haluskan kerupuk udang goreng bersama bawang putih goreng hingga menjadi bubuk kasar gurih.',
      'Goreng sebentar dan suwir daging ayam: Goreng ayam rebus sebentar hingga sedikit kecokelatan, angkat, tiriskan, lalu suwir dagingnya.',
      'Tata mangkuk dan sajikan hangat: Tata soun, telur rebus, dan suwiran ayam, siram kuah soto panas, taburi daun bawang serta 1 sdm bubuk koya.'
    ]),
    prep_time_minutes: 15,
    cook_time_minutes: 30,
    servings: 4,
    difficulty: 'SEDANG',
    is_popular: 'TRUE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-005',
    slug: 'sayur-asem-jakarta-segar',
    title: 'Sayur Asem Jakarta Segar',
    category_id: 'SEED-CAT-004',
    summary: 'Kuah bening segar asam manis dari asam jawa muda, jagung manis, labu siam, dan kacang panjang.',
    ingredients_json: JSON.stringify([
      '1 buah jagung manis potong',
      '1 buah labu siam potong dadu',
      '1 ikat kacang panjang',
      '50 g melinjo & daun melinjo',
      '3 sdm air asam jawa',
      '3 cm lengkuas & 2 daun salam'
    ]),
    steps_json: JSON.stringify([
      'Didihkan 1,2 liter air bersama jagung manis, melinjo, lengkuas, dan daun salam.',
      'Masukkan bumbu ulek bawang merah, cabai merah, kemiri, dan terasi.',
      'Tambahkan labu siam, kacang panjang, air asam jawa, gula merah, dan garam hingga matang segar.'
    ]),
    prep_time_minutes: 10,
    cook_time_minutes: 20,
    servings: 4,
    difficulty: 'MUDAH',
    is_popular: 'FALSE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-006',
    slug: 'tempe-orek-kecap-cabai-iris',
    title: 'Tempe Orek Kecap Cabai Iris',
    category_id: 'SEED-CAT-002',
    summary: 'Potongan tempe goreng kering berbalut kecap manis, lengkuas, dan irisan cabai merah yang gurih.',
    ingredients_json: JSON.stringify([
      '1 papan tempe potong korek api',
      '4 siung bawang merah iris',
      '3 siung bawang putih iris',
      '3 buah cabai merah besar iris serong',
      '3 sdm kecap manis',
      '2 lbr daun salam & 2 cm lengkuas'
    ]),
    steps_json: JSON.stringify([
      'Goreng potongan tempe hingga kering keemasan lalu tiriskan.',
      'Tumis bawang merah, bawang putih, cabai iris, daun salam, dan lengkuas hingga harum.',
      'Masukkan tempe goreng, kecap manis, dan sedikit air, aduk cepat hingga bumbu meresap.'
    ]),
    prep_time_minutes: 10,
    cook_time_minutes: 15,
    servings: 4,
    difficulty: 'MUDAH',
    is_popular: 'FALSE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-007',
    slug: 'bakwan-jagung-manis-renyah',
    title: 'Bakwan Jagung Manis Renyah',
    category_id: 'SEED-CAT-005',
    summary: 'Gorengan jagung pipil renyah di luar dan lembut di dalam dengan aroma daun jeruk serta seledri.',
    ingredients_json: JSON.stringify([
      '2 bonggol jagung manis pipil',
      '5 sdm tepung terigu & 2 sdm tepung beras',
      '1 butir telur ayam',
      '2 batang daun bawang & seledri iris',
      '3 siung bawang putih halus',
      '100 ml air dingin'
    ]),
    steps_json: JSON.stringify([
      'Ulek kasar sebagian jagung pipil agar manisnya keluar, campur dengan sisa jagung utuh.',
      'Aduk bersama tepung terigu, tepung beras, telur, bawang putih halus, daun bawang, dan air dingin.',
      'Goreng sesendok demi sesendok dalam minyak panas hingga kuning keemasan dan renyah.'
    ]),
    prep_time_minutes: 10,
    cook_time_minutes: 15,
    servings: 6,
    difficulty: 'MUDAH',
    is_popular: 'FALSE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-008',
    slug: 'sop-buntut-rempah-kuah-bening',
    title: 'Sop Buntut Rempah Kuah Bening',
    category_id: 'SEED-CAT-001',
    summary: 'Buntut sapi empuk berkuah kaldu bening harum pala, cengkeh, wortel, dan kentang lembut.',
    ingredients_json: JSON.stringify([
      '750 g buntut sapi potong',
      '2 buah wortel & 2 buah kentang potong',
      '1/2 butir pala memarkan',
      '3 butir cengkeh & 1 kayu manis kecil',
      '5 siung bawang putih tumis',
      'Daun bawang, seledri, & bawang goreng'
    ]),
    steps_json: JSON.stringify([
      'Rebus buntut sapi 10 menit, buang air rebusan pertama agar kuah tetap bening.',
      'Rebus kembali dengan air baru, pala, cengkeh, dan kayu manis hingga buntut empuk.',
      'Masukkan tumisan bawang putih, wortel, dan kentang, bumbui garam merica, sajikan hangat.'
    ]),
    prep_time_minutes: 15,
    cook_time_minutes: 75,
    servings: 4,
    difficulty: 'SEDANG',
    is_popular: 'FALSE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  },
  {
    id: 'SEED-RCP-009',
    slug: 'es-cendol-dawet-gula-aren',
    title: 'Es Cendol Dawet Gula Aren',
    category_id: 'SEED-CAT-006',
    summary: 'Minuman segar pandan kenyal berpadu santan gurih dingin dan sirup gula aren kental.',
    ingredients_json: JSON.stringify([
      '250 g cendol pandan siap pakai',
      '200 g gula aren sisir halus',
      '300 ml santan kental matang',
      '2 lembar daun pandan simpul',
      '1/4 sdt garam',
      'Es batu secukupnya'
    ]),
    steps_json: JSON.stringify([
      'Rebus gula aren bersama 100 ml air dan 1 lembar daun pandan hingga larut mengental, lalu saring.',
      'Masak santan bersama garam dan 1 lembar daun pandan sambil terus diaduk agar tidak pecah, lalu dinginkan.',
      'Susun es batu, cendol pandan, sirup gula aren, dan siram santan dingin di gelas saji.'
    ]),
    prep_time_minutes: 10,
    cook_time_minutes: 10,
    servings: 4,
    difficulty: 'MUDAH',
    is_popular: 'FALSE',
    file_id: '',
    file_url: '',
    status: 'PUBLISHED',
    is_seed: 'TRUE',
    created_at: SEED_TS,
    updated_at: SEED_TS
  }
];
