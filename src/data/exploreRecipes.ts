export interface ExploreRecipe {
  id: string;
  title: string;
  category: string;
  country: string;
  prepTime: string;
  difficulty: 'Mudah' | 'Sederhana' | 'Sukar';
  calories: string;
  cost: string;
  image: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  tags: string[];
  youtubeUrl: string;
  rating: number;
  ratingCount: number;
}

export const EXPLORE_RECIPES: ExploreRecipe[] = [
  {
    id: 'exp-1',
    title: 'Creamy Carbonara Pasta Bujang',
    category: 'Western',
    country: 'Itali',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '420 kcal',
    cost: 'RM 5.50',
    rating: 4.8,
    ratingCount: 142,
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80',
    description: 'Pasta carbonara berkrim tanpa krim masakan mahal! Hanya menggunakan telur, keju dan susu segar. Sangat menyelerakan dan cepat siap.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+carbonara+simple+bujang',
    ingredients: [
      '150g Spaghetti / Penne',
      '2 ulas bawang putih (dihiris nipis)',
      '1 biji telur gred A',
      '2 sudu besar keju cheddar / parmesan parut',
      '2 keping daging hiris / sosej',
      '1/2 cawan susu segar',
      '1 sudu besar mentega',
      'Secubit lada hitam & garam'
    ],
    instructions: [
      'Rebus spaghetti dalam air mendidih bergaram sehingga al dente (8-9 minit). Simpan 3 sudu air rebusan.',
      'Pecahkan dan pukul telur bersama susu segar serta keju parut dalam mangkuk kecil sehingga sebati.',
      'Panaskan mentega di kuali, tumis bawang putih dan daging hiris sehingga garing beraroma.',
      'Masukkan spaghetti yang direbus ke dalam kuali, masukkan sedikit air rebusan pasta.',
      'Tutup api kuali, tuangkan campuran telur berkrim sambil dikacau pantas.',
      'Taburkan lada hitam dan hidangkan panas-panas.'
    ],
    tags: ['Pasta', 'Western', 'Krim', 'Itali']
  },
  {
    id: 'exp-2',
    title: 'Chicken Chop Sauce Lada Hitam Express',
    category: 'Western',
    country: 'United Kingdom',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '510 kcal',
    cost: 'RM 7.00',
    rating: 4.9,
    ratingCount: 198,
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
    description: 'Nikmati Chicken Chop ala restoran di rumah dengan sos lada hitam beraroma pekat yang dibuat dalam masa 5 minit sahaja.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chicken+chop+sos+blackpepper+simple',
    ingredients: [
      '1 keping dada / paha ayam tanpa tulang',
      '1 sudu besar sos lada hitam',
      '1 sudu besar sos tiram',
      '1 sudu kecil mentega',
      '1/2 sudu kecil serbuk bawang putih & lada sulah',
      'Potato wedges / fries sejuk beku'
    ],
    instructions: [
      'Perap isi ayam bersama serbuk bawang putih, lada sulah dan sedikit garam selama 5 minit.',
      'Goreng atau panggang ayam di kuali leper dengan sedikit minyak sehingga keperangan.',
      'Dalam periuk kecil, cairkan mentega, masukkan sos lada hitam, sos tiram dan 4 sudu besar air. Masak sehingga kuah pekat.',
      'Goreng potato wedges sehingga garing.',
      'Tuangkan sos lada hitam panas di atas ayam dan hidangkan bersama wedges.'
    ],
    tags: ['Ayam', 'Western', 'Sos Lada Hitam', 'United Kingdom']
  },
  {
    id: 'exp-3',
    title: 'Spaghetti Aglio Olio Simple',
    category: 'Western',
    country: 'Itali',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '380 kcal',
    cost: 'RM 4.50',
    rating: 4.7,
    ratingCount: 115,
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    description: 'Resepi spaghetti klasik Itali versi ekonomi. Pedas, wangi bawang putih dan minyak zaitun yang menggoda selera.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+spaghetti+aglio+olio+simple+bujang',
    ingredients: [
      '150g Spaghetti',
      '4 ulas bawang putih (dihiris nipis)',
      '3 biji cili padi (dihiris serong)',
      '2 sudu besar minyak zaitun',
      '3 biji udang / 1 batang sosej hiris',
      'Serbuk chili flakes & oregano',
      'Secubit garam'
    ],
    instructions: [
      'Rebus spaghetti sehingga lembut al dente.',
      'Panaskan minyak zaitun dengan api perlahan. Tumis bawang putih dan cili padi sehingga keemasan.',
      'Masukkan sosej atau udang, gaul sehingga masak.',
      'Masukkan spaghetti dan perasakan dengan garam, chili flakes dan oregano.',
      'Gaul rata selama 1 minit dan sedia dihidang.'
    ],
    tags: ['Pasta', 'Pedas', 'Aglio Olio', 'Itali']
  },
  {
    id: 'exp-4',
    title: 'Nasi Kabsah Ayam Rice Cooker',
    category: 'Timur Tengah',
    country: 'Saudi Arabia',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '550 kcal',
    cost: 'RM 6.50',
    rating: 4.9,
    ratingCount: 210,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    description: 'Nasi Kabsah Arab beraroma kaya rempah ratus yang dimasak terus dalam periuk nasi elektrik (Rice Cooker). Sangat mudah!',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+nasi+arab+kabsah+rice+cooker',
    ingredients: [
      '1.5 cawan beras basmathi',
      '2 keping ayam (paha/dada)',
      '1 sudu besar rempah kabsah',
      '1/2 biji bawang holland (didadu)',
      '2 ulas bawang putih (dihiris)',
      '1 sudu besar minyak sapi',
      '1/2 tiub kiub pati ayam',
      'Air mengikut sukatan nasi biasa'
    ],
    instructions: [
      'Panaskan periuk nasi, masukkan minyak sapi dan tumis bawang holland serta bawang putih.',
      'Masukkan rempah kabsah dan kacau sebentar sehingga wangi.',
      'Masukkan ayam dan beras yang telah dicuci bersih.',
      'Tuangkan air mengikut nisbah biasa beras anda dan hancurkan kiub pati ayam.',
      'Tutup periuk dan tekan butang COOK. Biarkan sehingga nasi masak!',
      'Gemburkan nasi perlahan-lahan dan sedia dinikmati.'
    ],
    tags: ['Nasi Arab', 'Timur Tengah', 'Rice Cooker']
  },
  {
    id: 'exp-5',
    title: 'Chicken Shawarma Wrap Ringkas',
    category: 'Timur Tengah',
    country: 'Lubnan',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '410 kcal',
    cost: 'RM 5.00',
    rating: 4.8,
    ratingCount: 165,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80',
    description: 'Gulungan Shawarma isi ayam berempah dengan sos putih yoghurt wangi khas Timur Tengah.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chicken+shawarma+wrap+simple',
    ingredients: [
      '2 keping Roti Tortilla / Pita',
      '150g Isi ayam (dihiris memanjang)',
      '1 sudu kecil rempah kari / shawarma',
      '1/2 sudu kecil serbuk kunyit & garam',
      '2 sudu besar mayonis / Greek Yoghurt',
      '1 ulas bawang putih (ditumbuk halus)',
      'Timun & kobis hiris halus'
    ],
    instructions: [
      'Perap isi ayam dengan rempah kari, serbuk kunyit dan sedikit garam.',
      'Tumis isi ayam dalam kuali dengan sedikit minyak sehingga garing kecoklatan.',
      'Campurkan mayonis/yoghurt bersama bawang putih tumbuk sebagai sos wangi.',
      'Panaskan roti tortilla di kuali tanpa minyak selama 30 saat.',
      'Sapu sos bawang putih, susun kobis, timun dan isi ayam garing. Gulung kemas.'
    ],
    tags: ['Wrap', 'Timur Tengah', 'Shawarma', 'Lubnan']
  },
  {
    id: 'exp-6',
    title: 'Shakshuka Telur Berempah',
    category: 'Timur Tengah',
    country: 'Tunisia',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '320 kcal',
    cost: 'RM 4.00',
    rating: 4.6,
    ratingCount: 98,
    image: 'https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=800&q=80',
    description: 'Hidangan telur poached dalam kuah tomato pekat berempah paprika dan jintan. Sangat sedap dicicah bersama roti gandum.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+shakshuka+telur+arab+simple',
    ingredients: [
      '2-3 biji telur ayam',
      '1/2 tin tomato puri / dadu tomato',
      '1/2 biji bawang holland',
      '2 ulas bawang putih',
      '1/2 sudu kecil serbuk paprika & jintan manis',
      'Garam dan gula secukup rasa',
      'Roti buku / pita'
    ],
    instructions: [
      'Tumis bawang holland dan bawang putih sehingga harum.',
      'Masukkan tomato puri, paprika, jintan manis, garam dan sedikit gula.',
      'Biarkan kuah mereneh perlahan selama 3 minit sehingga pekat.',
      'Buat lubang kecil pada kuah, pecahkan telur ke dalamnya.',
      'Tutup kuali selama 3-4 minit sehingga putih telur mengeras.',
      'Hidangkan panas bersama roti gandum.'
    ],
    tags: ['Telur', 'Timur Tengah', 'Roti', 'Tunisia']
  },
  {
    id: 'exp-7',
    title: 'Nasi Goreng Bujang Karamel',
    category: 'Melayu',
    country: 'Malaysia',
    prepTime: '8 Minit',
    difficulty: 'Mudah',
    calories: '450 kcal',
    cost: 'RM 3.00',
    rating: 4.9,
    ratingCount: 310,
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
    description: 'Nasi goreng bujang легендар! Rahsianya adalah kicap manis yang dituangkan di tepi kuali panas untuk menghasilkan aroma karamel wangi.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+nasi+goreng+bujang+sedap',
    ingredients: [
      '2 pinggan nasi sejuk semalam',
      '3 biji telur Gred B',
      '2 sudu besar kicap manis',
      '4 ulas bawang putih (diketuk lumat)',
      '1 sudu besar minyak masak',
      'Secubit garam dan lada putih'
    ],
    instructions: [
      'Panaskan minyak, tumis bawang putih sehingga keemasan.',
      'Pecahkan telur, biarkan mengeras sedikit lalu hancurkan kasar.',
      'Masukkan nasi sejuk dan gaul rata.',
      'Tuangkan kicap manis di sekeliling tebing kuali panas.',
      'Perasakan dengan garam dan lada putih. Masak api tinggi selama 2 minit.'
    ],
    tags: ['Nasi Goreng', 'Melayu', 'Malaysia', 'Express']
  },
  {
    id: 'exp-8',
    title: 'Ayam Masak Merah Kenduri',
    category: 'Melayu',
    country: 'Malaysia',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '480 kcal',
    cost: 'RM 6.00',
    rating: 4.8,
    ratingCount: 230,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam masak merah berkilat, manis-manis pedas seperti di kenduri kahwin tetapi dimasak dalam masa 15 minit sahaja.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+ayam+masak+merah+simple+bujang',
    ingredients: [
      '200g Isi ayam (digaul kunyit & garam)',
      '2 sudu besar cili kisar',
      '1/2 biji bawang holland (dihiris bulat)',
      '2 sudu besar sos cili',
      '1 sudu besar sos tiram',
      '1 sudu kecil gula & garam'
    ],
    instructions: [
      'Goreng ayam sehingga separuh masak, angkat dan ketepikan.',
      'Menggunakan minyak yang sama, tumis cili kisar sehingga pecah minyak.',
      'Masukkan sos cili, sos tiram, gula dan garam.',
      'Masukkan isi ayam goreng dan hirisan bawang holland.',
      'Kacau rata sehingga kuah pekat bersalut cantik.'
    ],
    tags: ['Ayam', 'Melayu', 'Malaysia', 'Pedas Manis']
  },
  {
    id: 'exp-9',
    title: 'Rabokki Cheese Korea',
    category: 'Asia',
    country: 'Korea Selatan',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '530 kcal',
    cost: 'RM 6.50',
    rating: 4.8,
    ratingCount: 180,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Mi ramen pedas gabungan tteokbokki/sosej dengan kepingan keju cheddar meleleh ala K-Drama!',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+rabokki+ramen+cheese+simple',
    ingredients: [
      '1 paket Ramen Pedas (Samyang / Shin Ramyun)',
      '1 keping keju cheddar',
      '3 biji sosej / kek ikan (dihiris)',
      '1 biji telur rebus',
      '1.5 cawan air'
    ],
    instructions: [
      'Didihkan air dalam periuk kecil, masukkan perencah ramen.',
      'Masukkan sosej/kek ikan dan mi ramen.',
      'Bila mi mula lembut, letakkan kepingan keju cheddar di atas mi.',
      'Tutup api, biar keju meleleh di atas ramen panas.',
      'Hidangkan bersama telur rebus di atasnya.'
    ],
    tags: ['Ramen', 'Korea Selatan', 'Cheese', 'Pedas']
  },
  {
    id: 'exp-10',
    title: 'Chicken Teriyaki Rice Bowl',
    category: 'Asia',
    country: 'Jepun',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '460 kcal',
    cost: 'RM 5.80',
    rating: 4.9,
    ratingCount: 205,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam berkilat bersos manis gurih Jepun di atas mangkuk nasi panas. Cepat dan mengenyangkan.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chicken+teriyaki+rice+bowl+simple',
    ingredients: [
      '150g Isi ayam (dihiris dadu)',
      '2 sudu besar sos teriyaki',
      '1/2 ulas bawang holland',
      '1 mangkuk nasi panas',
      'Biji bijan sangai & daun bawang'
    ],
    instructions: [
      'Panaskan minyak di kuali, tumis isi ayam.',
      'Masukkan bawang holland dan sos teriyaki.',
      'Masak sehingga sos memekat dan bersalut cantik pada ayam.',
      'Tuangkan ayam teriyaki di atas mangkuk nasi panas.',
      'Taburkan biji bijan dan daun bawang.'
    ],
    tags: ['Ayam', 'Jepun', 'Rice Bowl', 'Teriyaki']
  },
  {
    id: 'exp-11',
    title: 'Mug Cake Coklat 3 Minit',
    category: 'Fast Food',
    country: 'Amerika Syarikat',
    prepTime: '3 Minit',
    difficulty: 'Mudah',
    calories: '280 kcal',
    cost: 'RM 2.50',
    rating: 4.6,
    ratingCount: 140,
    image: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80',
    description: 'Tekanan teringin kek coklat lembap jam 12 malam? Hanya bancuh dalam cawan dan microwave selama 1.5 minit!',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chocolate+mug+cake+microwave+3+minit',
    ingredients: [
      '3 sudu besar tepung gandum',
      '2 sudu besar serbuk koko',
      '2 sudu besar gula',
      '3 sudu besar susu segar',
      '1 sudu besar minyak masak',
      '1 sudu besar coklat cip'
    ],
    instructions: [
      'Dalam cawan seramik, campurkan tepung, serbuk koko dan gula.',
      'Tuangkan susu segar dan minyak. Kacau sebati menggunakan garpu.',
      'Letakkan coklat cip di tengah-tengah bancuhan.',
      'Panaskan dalam microwave selama 70-90 saat.',
      'Biarkan sejuk sebentar dan nikmati.'
    ],
    tags: ['Pencuci Mulut', 'Kek', 'Microwave', 'Amerika Syarikat']
  },
  {
    id: 'exp-12',
    title: 'Cheesy Wedges Lelehan Mayonis',
    category: 'Fast Food',
    country: 'Amerika Syarikat',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '390 kcal',
    cost: 'RM 4.00',
    rating: 4.7,
    ratingCount: 160,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
    description: 'Potato wedges garing bersalut sos keju berkrim dan mayo meleleh ala kedai fast food terkenal.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+cheesy+wedges+home+made',
    ingredients: [
      '1 paket Potato Wedges sejuk beku',
      '2 sudu besar serbuk nacho cheese',
      '1 sudu besar mayonis',
      'Serbuk oregano'
    ],
    instructions: [
      'Goreng atau airfry potato wedges sehingga garing.',
      'Bancuh sos keju dengan air panas sehingga licin.',
      'Susun wedges di dalam pinggan.',
      'Tuangkan sos keju leleh dan lorekkan mayonis di atasnya.'
    ],
    tags: ['Snack', 'Fast Food', 'Keju', 'Amerika Syarikat']
  },
  {
    id: 'exp-13',
    title: 'Tom Yum Goong Pedas',
    category: 'Asia',
    country: 'Thailand',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '310 kcal',
    cost: 'RM 7.50',
    rating: 4.9,
    ratingCount: 220,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Sup Tom Yum udang masam pedas beraroma serai, daun limau purut dan cili padi segar ala Bangkok.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+tom+yum+goong+thailand+simple',
    ingredients: [
      '6 ekor udang segar',
      '2 sudu besar pes tom yum',
      '2 batang serai (diketuk)',
      '3 keping daun limau purut',
      '5 biji cili padi',
      '1/2 biji tomato & cendawan',
      '2 sudu besar perahan jus limau nipis'
    ],
    instructions: [
      'Didihkan 2 cawan air bersama serai, daun limau purut dan pes tom yum.',
      'Masukkan cendawan dan tomato.',
      'Masukkan udang segar dan cili padi diketuk.',
      'Tutup api, perahkan jus limau nipis dan tabur daun ketumbar.'
    ],
    tags: ['Sup', 'Tom Yum', 'Thailand', 'Pedas']
  },
  {
    id: 'exp-14',
    title: 'Pad Thai Udang Express',
    category: 'Asia',
    country: 'Thailand',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '440 kcal',
    cost: 'RM 6.00',
    rating: 4.8,
    ratingCount: 175,
    image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80',
    description: 'Kuey teow goreng asam jawa manis gurih bersama udang segar dan kacang tanah sangai tumbuk.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+pad+thai+udang+simple',
    ingredients: [
      '150g Kuey Teow halus',
      '4 ekor udang',
      '1 biji telur',
      '2 sudu besar air asam jawa & sos ikan',
      '1 sudu besar gula melaka',
      'Taugeh, kucai & kacang tanah tumbuk'
    ],
    instructions: [
      'Tumis udang dan telur sehingga separuh masak.',
      'Masukkan kuey teow, air asam jawa, sos ikan dan gula melaka.',
      'Kacau dengan api tinggi selama 2 minit.',
      'Masukkan taugeh dan kucai. Taburkan kacang tanah sebelum dihidang.'
    ],
    tags: ['Noodle', 'Thailand', 'Street Food']
  },
  {
    id: 'exp-15',
    title: 'Nasi Goreng Kampung & Sate',
    category: 'Asia',
    country: 'Indonesia',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '520 kcal',
    cost: 'RM 5.50',
    rating: 4.9,
    ratingCount: 240,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    description: 'Nasi goreng Indonesia kaya perencah ikan bilis, cili padi dan disajikan bersama telur mata & sate ayam.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+nasi+goreng+indonesia+sate',
    ingredients: [
      '2 cawan nasi sejuk',
      '2 sudu besar cili merah & bawang tumbuk',
      '2 sudu besar ikan bilis garing',
      '1 sudu besar kicap manis Bango',
      '1 biji telur mata',
      '2 cucuk sate ayam'
    ],
    instructions: [
      'Tumis bahan tumbuk sehingga garing dan wangi.',
      'Masukkan nasi sejuk, ikan bilis dan kicap manis.',
      'Gaul rata dengan api besar selama 2 minit.',
      'Hidangkan bersama telur mata kuning leleh dan sate.'
    ],
    tags: ['Nasi Goreng', 'Indonesia', 'Sate']
  },
  {
    id: 'exp-16',
    title: 'Beef Rendang Daging Padang',
    category: 'Asia',
    country: 'Indonesia',
    prepTime: '25 Minit',
    difficulty: 'Sederhana',
    calories: '580 kcal',
    cost: 'RM 9.00',
    rating: 5.0,
    ratingCount: 350,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Rendang daging lembu empuk pekat berkerisik kelapa dan santan berkrim khas Sumatera.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+rendang+daging+padang+simple',
    ingredients: [
      '250g Daging lembu (dihiris dadu)',
      '1 cawan santan pekat',
      '2 sudu besar kerisik kelapa',
      '3 sudu besar pes rempah rendang',
      '1 helai daun kunyit & daun limau purut'
    ],
    instructions: [
      'Tumis pes rempah rendang bersama daun kunyit sehingga naik minyak.',
      'Masukkan daging lembu dan gaul rata.',
      'Tuangkan santan pekat dan kerisik.',
      'Reneh dengan api perlahan sehingga kuah memekat berkilat dan daging empuk.'
    ],
    tags: ['Daging', 'Rendang', 'Indonesia']
  },
  {
    id: 'exp-17',
    title: 'Ramen Miso Cendawan & Telur',
    category: 'Asia',
    country: 'Jepun',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '410 kcal',
    cost: 'RM 6.00',
    rating: 4.8,
    ratingCount: 130,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Mi ramen kuah miso gurih beraroma minyak bijan bersama cendawan enoki dan ajitsuke tamago.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+miso+ramen+jepun+simple',
    ingredients: [
      '1 paket mi ramen',
      '1 sudu besar pes miso',
      '1 sudu kecil stok dashi / pati ayam',
      'Cendawan enoki / shiitake',
      '1 biji telur rebus separuh masak',
      'Daun bawang & rumpai laut nori'
    ],
    instructions: [
      'Rebus 2 cawan air, masukkan dashi dan larutkan pes miso.',
      'Masukkan mi ramen dan cendawan.',
      'Masak selama 3 minit.',
      'Tuang dalam mangkuk, hias dengan telur rebus dan nori.'
    ],
    tags: ['Ramen', 'Jepun', 'Miso', 'Sup']
  },
  {
    id: 'exp-18',
    title: 'Chicken Tikka Masala',
    category: 'Asia',
    country: 'India',
    prepTime: '18 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 7.00',
    rating: 4.9,
    ratingCount: 260,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam panggang berempah dalam kuah tomato berkrim dan yogurt beraroma garam masala khas India.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chicken+tikka+masala+india',
    ingredients: [
      '200g Isi ayam (diperap yogurt & garam masala)',
      '1/2 tin puri tomato',
      '2 sudu besar krim masak / santan',
      '1 sudu besar serbuk rempah tikka',
      'Bawang holland & halia lumat'
    ],
    instructions: [
      'Panggang ayam perap di kuali sehingga garing keperangan.',
      'Tumis bawang dan halia, masukkan puri tomato dan rempah tikka.',
      'Tuang krim dan masukkan ayam panggang.',
      'Reneh 5 minit sehingga kuah pekat kaya rasa.'
    ],
    tags: ['Kari', 'India', 'Ayam', 'Krim']
  },
  {
    id: 'exp-19',
    title: 'Nasi Biryani Ayam Berempah',
    category: 'Asia',
    country: 'India',
    prepTime: '22 Minit',
    difficulty: 'Sederhana',
    calories: '590 kcal',
    cost: 'RM 8.00',
    rating: 5.0,
    ratingCount: 310,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    description: 'Nasi basmathi beraroma kismis, gajus dan saffron berlapis ayam kari pekat biryani.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+nasi+biryani+ayam+hyderabad',
    ingredients: [
      '1.5 cawan beras basmathi',
      '2 keping ayam',
      '2 sudu besar rempah biryani',
      '1/2 cawan yogurt',
      'Bawang goreng, kismis & gajus'
    ],
    instructions: [
      'Perap ayam dalam yogurt dan rempah biryani.',
      'Masak beras basmathi 70% masak.',
      'Susun ayam di dasar periuk, selang-selikan dengan beras dan rempah.',
      'Tutup rapat dan tanak dengan api kecil selama 15 minit.'
    ],
    tags: ['Nasi Biryani', 'India', 'Rempah']
  },
  {
    id: 'exp-20',
    title: 'Pho Ga Sup Mi Ayam',
    category: 'Asia',
    country: 'Vietnam',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '340 kcal',
    cost: 'RM 5.50',
    rating: 4.7,
    ratingCount: 110,
    image: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80',
    description: 'Mi beras dalam kuah sup ayam bening beraroma bunga lawang, kayu manis dan basil segar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+pho+ga+vietnam+simple',
    ingredients: [
      '150g Mi beras / kuey teow halus',
      '150g Isi ayam carik',
      '3 cawan stok ayam bening',
      '1 bunga lawang & 1 kayu manis',
      'Taugeh, daun selasih (basil) & limau'
    ],
    instructions: [
      'Reneh stok ayam bersama bunga lawang dan kayu manis.',
      'Celur mi beras dan susun dalam mangkuk.',
      'Letakkan ayam carik, taugeh dan daun selasih.',
      'Tuangkan stok ayam panas dan perah limau.'
    ],
    tags: ['Sup', 'Vietnam', 'Pho', 'Sihat']
  },
  {
    id: 'exp-21',
    title: 'Hainanese Chicken Rice',
    category: 'Asia',
    country: 'Singapura',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 6.00',
    rating: 4.9,
    ratingCount: 220,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam kukus lembut dengan nasi beraroma stok ayam, halia dan minyak bijan disaji sos cili merah pedas.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+nasi+ayam+hainam+singapore',
    ingredients: [
      '1.5 cawan beras (ditumis lemak ayam & halia)',
      '2 keping ayam (direbus lembut)',
      '1 sudu besar minyak bijan & kicap cair',
      'Sos cili halia Hainan'
    ],
    instructions: [
      'Rebus ayam dalam stok halia dan daun pandan.',
      'Gunakan stok ayam untuk menanak nasi.',
      'Siram minyak bijan dan kicap cair di atas ayam rebus.',
      'Hidangkan bersama nasi wangi dan sos cili.'
    ],
    tags: ['Nasi Ayam', 'Singapura', 'Hainan']
  },
  {
    id: 'exp-22',
    title: 'Chicken Adobo Filipina',
    category: 'Asia',
    country: 'Filipina',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '430 kcal',
    cost: 'RM 5.00',
    rating: 4.8,
    ratingCount: 140,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam reneh sos kicap, cuka, bawang putih tumbuk dan lada hitam tumbuk masam gurih khas Manila.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chicken+adobo+philippines',
    ingredients: [
      '200g Isi ayam',
      '3 sudu besar kicap pekat cair',
      '2 sudu besar cuka putih',
      '5 ulas bawang putih diketuk',
      '1 sudu kecil lada hitam biji & daun salam'
    ],
    instructions: [
      'Perap ayam bersama kicap, cuka dan bawang putih.',
      'Masak ayam bersama air perapan dan lada hitam sehingga mendidih.',
      'Reneh sehingga kuah memekat bersalut pada ayam.',
      'Goreng sebentar di kuali untuk aroma garing.'
    ],
    tags: ['Ayam', 'Filipina', 'Adobo']
  },
  {
    id: 'exp-23',
    title: 'Dim Sum Siew Mai Express',
    category: 'Asia',
    country: 'China',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '310 kcal',
    cost: 'RM 5.00',
    rating: 4.7,
    ratingCount: 125,
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
    description: 'Dumpling isi ayam dan udang cincang dalam balutan kulit wonton lembut dikukus 10 minit.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+siew+mai+ayam+dimsum+simple',
    ingredients: [
      '150g Isi ayam cincang lumat',
      '50g Udang cincang',
      '1 sudu besar minyak bijan & sos tiram',
      'Kulit wonton / dumpling',
      'Parutan lobak merah untuk hiasan'
    ],
    instructions: [
      'Gaul isi ayam, udang, minyak bijan, sos tiram dan garam.',
      'Sudukan ke dalam kulit wonton dan bentukkan siew mai.',
      'Kukus selama 10 minit.',
      'Hidang panas bersama sos cili dim sum.'
    ],
    tags: ['Dim Sum', 'China', 'Kukus']
  },
  {
    id: 'exp-24',
    title: 'Beef Gyro Pita Wrap',
    category: 'Eropah',
    country: 'Greece',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '470 kcal',
    cost: 'RM 6.50',
    rating: 4.8,
    ratingCount: 155,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80',
    description: 'Roti pita gulung daging lembu rempah oregano disapu sos tzatziki timun yoghurt Greece segar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+greek+beef+gyro+tzatziki',
    ingredients: [
      '150g Daging lembu hiris',
      '1 sudu kecil oregano & serbuk bawang putih',
      'Roti pita gandum',
      'Sos Tzatziki (Greek yogurt, timun parut, jus limau)',
      'Tomato & bawang merah hiris'
    ],
    instructions: [
      'Panggang daging lembu berempah oregano sehingga garing.',
      'Panaskan roti pita.',
      'Sapu sos tzatziki segar di atas pita.',
      'Isi daging, tomato dan bawang merah lalu gulung.'
    ],
    tags: ['Greek', 'Wrap', 'Eropah', 'Tzatziki']
  },
  {
    id: 'exp-25',
    title: 'Paella Seafood Sepanyol',
    category: 'Eropah',
    country: 'Sepanyol',
    prepTime: '22 Minit',
    difficulty: 'Sederhana',
    calories: '510 kcal',
    cost: 'RM 8.50',
    rating: 4.9,
    ratingCount: 190,
    image: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=800&q=80',
    description: 'Nasi kunyit Sepanyol beraroma saffron bersama udang, sotong dan lada benggala manis.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+spanish+seafood+paella+simple',
    ingredients: [
      '1 cawan beras bomba / arborio',
      '4 ekor udang & sotong hiris',
      '1/2 sudu kecil kunyit / saffron',
      '1/2 biji lada benggala merah',
      'Stok ikan / udang'
    ],
    instructions: [
      'Tumis bawang dan lada benggala.',
      'Masukkan beras dan stok rempah kunyit.',
      'Susun udang dan sotong di atas nasi.',
      'Reneh tanpa dikacau sehingga nasi masak dan garing di dasar kuali.'
    ],
    tags: ['Sepanyol', 'Paella', 'Seafood', 'Eropah']
  },
  {
    id: 'exp-26',
    title: 'Fish and Chips Tartar Sauce',
    category: 'Eropah',
    country: 'United Kingdom',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '530 kcal',
    cost: 'RM 7.50',
    rating: 4.8,
    ratingCount: 180,
    image: 'https://images.unsplash.com/photo-1579208030886-b937da0925dc?auto=format&fit=crop&w=800&q=80',
    description: 'Kepingan dory goreng tepung celup rangup disaji kentang goreng dan sos tartar masam berkrim.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+fish+and+chips+tartar+sauce',
    ingredients: [
      '2 keping filet ikan dory / cod',
      '1/2 cawan tepung gandum & serbuk penaik',
      'Kentang goreng french fries',
      'Sos Tartar (mayonis, dille pickle, jus limau)'
    ],
    instructions: [
      'Bancuh tepung bersama air ais bergas untuk adunan rangup.',
      'Celup ikan dory dan goreng dalam minyak panas sehingga keemasan.',
      'Goreng kentang sehingga garing.',
      'Hidang bersama sos tartar dan hirisan lemon.'
    ],
    tags: ['Fish', 'United Kingdom', 'Eropah', 'Rangup']
  },
  {
    id: 'exp-27',
    title: 'Ratatouille Sayur Perancis',
    category: 'Eropah',
    country: 'Perancis',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '260 kcal',
    cost: 'RM 5.00',
    rating: 4.6,
    ratingCount: 90,
    image: 'https://images.unsplash.com/photo-1572449043416-55f4685c9bb7?auto=format&fit=crop&w=800&q=80',
    description: 'Susunan terung, zuki ni dan tomato panggang dalam sos tomato herba thyme khas Perancis.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+ratatouille+french+recipe',
    ingredients: [
      '1 biji terung & zuki ni (dihiris bulat)',
      '2 biji tomato segar',
      '1/2 tin puri tomato herba',
      'Minyak zaitun & herba thyme'
    ],
    instructions: [
      'Tuangkan sos tomato puri di dasar bekas pembakar.',
      'Susun selang-seli terung, zuki ni dan tomato.',
      'Renjis minyak zaitun dan tabur herba thyme.',
      'Bakar dalam ketuhar 20 minit sehingga sayur lembut.'
    ],
    tags: ['Perancis', 'Sayuran', 'Sihat', 'Eropah']
  },
  {
    id: 'exp-28',
    title: 'Beef Stroganoff Berkrim',
    category: 'Eropah',
    country: 'Rusia',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '520 kcal',
    cost: 'RM 8.00',
    rating: 4.8,
    ratingCount: 130,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Hiris daging lembu dan cendawan dalam sos sour cream masam berkrim di atas pasta egg noodles.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+beef+stroganoff+russian',
    ingredients: [
      '200g Daging lembu hiris nipis',
      '1 cawan cendawan butang',
      '1/2 cawan sour cream / yoghurt',
      '1 sudu besar mustard Dijon & mentega',
      'Pasta / nasi'
    ],
    instructions: [
      'Tumis daging lembu dan cendawan bersama mentega.',
      'Masukkan mustard dan stok daging.',
      'Kecilkan api, kacau masuk sour cream.',
      'Hidang di atas pasta panas.'
    ],
    tags: ['Rusia', 'Daging', 'Krim', 'Eropah']
  },
  {
    id: 'exp-29',
    title: 'Swedish Meatballs Gravy',
    category: 'Eropah',
    country: 'Sweden',
    prepTime: '18 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 6.50',
    rating: 4.9,
    ratingCount: 280,
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=800&q=80',
    description: 'Bebola daging empuk bersalut sos perang berkrim coklat ala IKEA disaji mashed potato.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+swedish+meatballs+ikea+style',
    ingredients: [
      '12 biji bebola daging',
      '2 sudu besar mentega & tepung gandum',
      '1 cawan stok lembu & krim',
      'Mashed potato & jem beri'
    ],
    instructions: [
      'Goreng bebola daging sehingga perang keemasan.',
      'Cairkan mentega, masukkan tepung dan stok lembu untuk buat sos perang.',
      'Tuangkan krim dan gaul bebola daging.',
      'Hidangkan bersama kentang lenyek.'
    ],
    tags: ['Sweden', 'Meatballs', 'IKEA', 'Eropah']
  },
  {
    id: 'exp-30',
    title: 'Chicken Schnitzel Crispy',
    category: 'Eropah',
    country: 'Jerman',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '460 kcal',
    cost: 'RM 6.00',
    rating: 4.7,
    ratingCount: 110,
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
    description: 'Dada ayam nipis disapu serbuk roti panko dan digoreng garing rangup khas Bavaria Jerman.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chicken+schnitzel+german',
    ingredients: [
      '1 keping dada ayam (diketuk nipis)',
      '1/2 cawan serbuk roti panko',
      '1 biji telur & tepung gandum',
      'Potongan lemon & salad'
    ],
    instructions: [
      'Salut dada ayam dalam tepung, telur dan serbuk roti panko.',
      'Goreng dalam minyak cetek sehingga kuning garing keemasan.',
      'Perahkan jus lemon segar sebelum dinikmati.'
    ],
    tags: ['Jerman', 'Schnitzel', 'Ayam', 'Eropah']
  },
  {
    id: 'exp-31',
    title: 'Goulash Daging Lembu Hungary',
    category: 'Eropah',
    country: 'Hungary',
    prepTime: '25 Minit',
    difficulty: 'Sederhana',
    calories: '510 kcal',
    cost: 'RM 7.50',
    rating: 4.8,
    ratingCount: 95,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Sup renehan daging lembu, kentang dan paprika merah manis khas Budapest.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+hungarian+beef+goulash',
    ingredients: [
      '200g Daging lembu dadu',
      '1 sudu besar serbuk paprika Hungary',
      '1 biji kentang & lobak merah',
      'Puri tomato & stok daging'
    ],
    instructions: [
      'Tumis daging lembu dan bawang bersama serbuk paprika.',
      'Masukkan puri tomato, kentang dan lobak.',
      'Reneh dengan api perlahan selama 20 minit sehingga kuah pekat.'
    ],
    tags: ['Hungary', 'Goulash', 'Sup', 'Eropah']
  },
  {
    id: 'exp-32',
    title: 'Pierogi Dumplings Keju & Kentang',
    category: 'Eropah',
    country: 'Poland',
    prepTime: '20 Minit',
    difficulty: 'Sederhana',
    calories: '420 kcal',
    cost: 'RM 5.00',
    rating: 4.7,
    ratingCount: 85,
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
    description: 'Dumpling lembut berinti kentang lenyek dan keju farmer disaji bawang goreng mentega garing.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+polish+pierogi+dumplings',
    ingredients: [
      'Doh dumpling gandum',
      '1 cawan kentang lenyek & keju cheddar/cottage',
      '2 sudu besar mentega & bawang holland'
    ],
    instructions: [
      'Isi kentang dan keju ke dalam doh dumpling.',
      'Rebus dalam air mendidih 3 minit.',
      'Goreng sebentar bersama mentega dan bawang holland.'
    ],
    tags: ['Poland', 'Pierogi', 'Dumpling', 'Eropah']
  },
  {
    id: 'exp-33',
    title: 'Tacos Carne Asada Mexico',
    category: 'Amerika',
    country: 'Mexico',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '430 kcal',
    cost: 'RM 6.00',
    rating: 4.9,
    ratingCount: 220,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    description: 'Roti tortilla jagung lembut diisi daging lembu panggang rempah cumin, salsa tomato & daun ketumbar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+carne+asada+tacos+mexico',
    ingredients: [
      '150g Daging lembu panggang hiris',
      '3 keping Tortilla jagung / gandum',
      'Salsa pico de gallo (tomato, bawang, ketumbar)',
      'Sos Guacamole avocado'
    ],
    instructions: [
      'Panggang daging lembu berempah cumin dan lada sulah.',
      'Layukan tortilla di kuali leper.',
      'Isikan daging panggang, salsa segar dan guacamole.'
    ],
    tags: ['Tacos', 'Mexico', 'Amerika', 'Street Food']
  },
  {
    id: 'exp-34',
    title: 'Guacamole Fresh & Tortilla Chips',
    category: 'Amerika',
    country: 'Mexico',
    prepTime: '5 Minit',
    difficulty: 'Mudah',
    calories: '290 kcal',
    cost: 'RM 4.50',
    rating: 4.8,
    ratingCount: 150,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    description: 'Snek buah avokado lenyek masam segar berseri jus limau nipis, tomato dan kepingan nachos.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+fresh+guacamole+mexican',
    ingredients: [
      '1 biji avokado masak (dilenyek)',
      '1/2 biji tomato dadu & bawang merah',
      '1 sudu besar jus limau nipis',
      'Tortilla chips / Nachos'
    ],
    instructions: [
      'Lenyekkan avokado dalam mangkuk.',
      'Campurkan tomato, bawang merah dan jus limau nipis.',
      'Perasakan dengan garam.',
      'Hidang bersama tortilla chips garing.'
    ],
    tags: ['Guacamole', 'Avocado', 'Mexico', 'Snek']
  },
  {
    id: 'exp-35',
    title: 'Cheeseburger Klasik Juicy',
    category: 'Amerika',
    country: 'Amerika Syarikat',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '550 kcal',
    cost: 'RM 6.50',
    rating: 4.9,
    ratingCount: 300,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    description: 'Pati daging lembu tebal panggang bersalut keju cheddar meleleh dalam roti bun mentega lembut.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+juicy+cheeseburger+american',
    ingredients: [
      '1 pati daging lembu (150g)',
      '1 keping keju cheddar melt',
      'Roti burger bun (disapu mentega)',
      'Pickles, tomato & sos burger'
    ],
    instructions: [
      'Panggang pati daging di kuali leper panas selama 3 minit setiap sebelah.',
      'Letakkan keju cheddar di atas pati panas hingga meleleh.',
      'Bakar bun di kuali.',
      'Susun pati keju, pickles dan sos burger.'
    ],
    tags: ['Burger', 'Amerika Syarikat', 'Fast Food']
  },
  {
    id: 'exp-36',
    title: 'Mac and Cheese Berkrim',
    category: 'Amerika',
    country: 'Amerika Syarikat',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '480 kcal',
    cost: 'RM 5.00',
    rating: 4.8,
    ratingCount: 210,
    image: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80',
    description: 'Makaroni bersalut kuah keju cheddar berkrim emas meleleh kegemaran ramai.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+macaroni+and+cheese+simple',
    ingredients: [
      '150g Makaroni (direbus)',
      '1 sudu besar mentega & tepung',
      '1 cawan susu segar',
      '1 cawan keju cheddar parut'
    ],
    instructions: [
      'Cairkan mentega, gaul tepung dan tuang susu segar.',
      'Kacau sehingga sos putih memekat.',
      'Masukkan keju cheddar sehingga meleleh.',
      'Gaul makaroni rebus ke dalam sos keju.'
    ],
    tags: ['Macaroni', 'Cheese', 'Amerika Syarikat']
  },
  {
    id: 'exp-37',
    title: 'Feijoada Daging & Kacang Hitam',
    category: 'Amerika',
    country: 'Brazil',
    prepTime: '25 Minit',
    difficulty: 'Sederhana',
    calories: '540 kcal',
    cost: 'RM 7.00',
    rating: 4.8,
    ratingCount: 105,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Renehan kacang hitam dan daging lembu berempah tradisional Rio de Janeiro Brazil.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+brazilian+feijoada+black+bean',
    ingredients: [
      '1 tin kacang hitam',
      '150g Daging lembu & sosej',
      'Bawang putih, daun salam & bacon bits',
      'Nasi putih'
    ],
    instructions: [
      'Tumis bawang putih dan bacon.',
      'Masukkan daging lembu hiris dan sosej.',
      'Tuang kacang hitam dan reneh 15 minit.',
      'Hidang panas bersama nasi putih.'
    ],
    tags: ['Brazil', 'Feijoada', 'Kacang', 'Amerika']
  },
  {
    id: 'exp-38',
    title: 'Empanadas Daging Panggang',
    category: 'Amerika',
    country: 'Argentina',
    prepTime: '18 Minit',
    difficulty: 'Mudah',
    calories: '390 kcal',
    cost: 'RM 5.00',
    rating: 4.9,
    ratingCount: 120,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    description: 'Pastri rangup berisi intipati daging cincang, telur rebus dan zaitun khas Buenos Aires.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+argentina+beef+empanadas',
    ingredients: [
      'Kulit pastri pastry dough',
      '150g Daging cincang tumis cumin',
      '1 biji telur rebus cincang',
      'Bawang holland & paprik'
    ],
    instructions: [
      'Tumis daging cincang berempah cumin dan lada.',
      'Isi ke dalam kulit pastri dan lipat kelim kemas.',
      'Bakar atau airfry 15 minit sehingga kuning garing.'
    ],
    tags: ['Argentina', 'Empanadas', 'Pastri']
  },
  {
    id: 'exp-39',
    title: 'Ceviche Ikan Segar Lemon',
    category: 'Amerika',
    country: 'Peru',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '280 kcal',
    cost: 'RM 6.50',
    rating: 4.7,
    ratingCount: 95,
    image: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=800&q=80',
    description: 'Hiris ikan segar yang dimasak secara semula jadi dengan perahan jus limau nipis, cili & ketumbar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+peruvian+ceviche+fish',
    ingredients: [
      '150g Filet ikan putih segar (didadu)',
      '1/2 cawan jus limau nipis perah',
      'Cili merah hiris, bawang merah & ketumbar'
    ],
    instructions: [
      'Rendam isi ikan dalam jus limau nipis selama 10 minit.',
      'Campurkan bawang merah hiris, cili dan ketumbar.',
      'Hidangkan sejuk segar bersama ubi keledek rebus.'
    ],
    tags: ['Peru', 'Ceviche', 'Ikan', 'Sihat']
  },
  {
    id: 'exp-40',
    title: 'Jerk Chicken Pedas Berempah',
    category: 'Karibia',
    country: 'Jamaica',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '470 kcal',
    cost: 'RM 6.50',
    rating: 4.9,
    ratingCount: 160,
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam perap rempah jamaican jerk (allspice, thyme, cili scotch bonnet) dipanggang garing beraroma asap.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+jamaican+jerk+chicken+simple',
    ingredients: [
      '2 keping paha ayam',
      '2 sudu besar pes perap Jerk (allspice, thyme, halia, cili)',
      'Nasi kacang merah (Rice and Peas)'
    ],
    instructions: [
      'Perap ayam dengan rempah Jerk selama 10 minit.',
      'Panggang di kuali leper atau airfryer sehingga garing kecoklatan.',
      'Hidang bersama nasi kacang merah.'
    ],
    tags: ['Jamaica', 'Jerk Chicken', 'Pedas']
  },
  {
    id: 'exp-41',
    title: 'Doner Kebab Daging Turki',
    category: 'Timur Tengah',
    country: 'Turki',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 6.00',
    rating: 4.9,
    ratingCount: 240,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80',
    description: 'Hiris daging lembu panggang rempah sumac dalam roti flatbread gebu bersama sos bawang putih.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+turkish+doner+kebab+simple',
    ingredients: [
      '150g Daging lembu cincang/hiris',
      '1 sudu kecil sumac & cumin',
      'Roti pita / flatbread',
      'Sos bawang putih & sos cili'
    ],
    instructions: [
      'Tumis daging bersama rempah sumac dan cumin.',
      'Bakar roti flatbread.',
      'Susun daging, salad, tomato dan tuangkan sos bawang putih.'
    ],
    tags: ['Turki', 'Kebab', 'Timur Tengah']
  },
  {
    id: 'exp-42',
    title: 'Baklava Kacang Fistik',
    category: 'Pencuci Mulut',
    country: 'Turki',
    prepTime: '20 Minit',
    difficulty: 'Sederhana',
    calories: '380 kcal',
    cost: 'RM 7.00',
    rating: 5.0,
    ratingCount: 270,
    image: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=800&q=80',
    description: 'Lapisan filo pastry rangup mentega diisi kacang pistachio tumbuk disiram sirap madu manis.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+turkish+baklava+pistachio',
    ingredients: [
      'Kulit filo pastry',
      '1 cawan kacang pistachio tumbuk',
      '1/2 cawan mentega cair',
      'Sirap madu & air mawar'
    ],
    instructions: [
      'Susun selang-sedi filo pastry disapu mentega dan kacang pistachio.',
      'Potong bentuk segi tiga.',
      'Bakar 20 minit sehingga keemasan.',
      'Siram sirap madu hangat sebaik keluar ketuhar.'
    ],
    tags: ['Turki', 'Baklava', 'Manis', 'Pencuci Mulut']
  },
  {
    id: 'exp-43',
    title: 'Koshari Mesir Rice & Pasta',
    category: 'Afrika',
    country: 'Mesir',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '450 kcal',
    cost: 'RM 4.50',
    rating: 4.7,
    ratingCount: 110,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    description: 'Campuran unik nasi, lentil, makaroni dan bawang goreng garing disiram sos tomato berempah cuka.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+egyptian+koshari+simple',
    ingredients: [
      '1 cawan nasi & makaroni rebus',
      '1/2 cawan kacang lentil coklat',
      'Bawang goreng garing melimpah',
      'Sos tomato cuka berempah cumin'
    ],
    instructions: [
      'Campurkan nasi, makaroni dan lentil rebus.',
      'Tuangkan sos tomato cuka berempah di atasnya.',
      'Tabur bawang goreng garing dengan banyak.'
    ],
    tags: ['Mesir', 'Koshari', 'Afrika', 'Vegetarian']
  },
  {
    id: 'exp-44',
    title: 'Chicken Tagine Kurma & Zaitun',
    category: 'Afrika',
    country: 'Maghribi',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '480 kcal',
    cost: 'RM 7.00',
    rating: 4.9,
    ratingCount: 140,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam reneh dalam periuk tanah liat bersama buah kurma, aprikot kering, buah zaitun dan saffron.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+moroccan+chicken+tagine',
    ingredients: [
      '2 keping ayam',
      '1 sudu besar rempah Ras el Hanout',
      'Buah kurma & aprikot kering',
      'Buah zaitun hijau & perahan lemon'
    ],
    instructions: [
      'Tumis ayam bersama rempah Ras el Hanout.',
      'Masukkan kurma, aprikot dan zaitun.',
      'Tutup periuk dan reneh 15 minit hingga mesra rasa.'
    ],
    tags: ['Maghribi', 'Tagine', 'Afrika']
  },
  {
    id: 'exp-45',
    title: 'Hummus Bawang Putih & Pita',
    category: 'Timur Tengah',
    country: 'Lubnan',
    prepTime: '5 Minit',
    difficulty: 'Mudah',
    calories: '260 kcal',
    cost: 'RM 3.50',
    rating: 4.8,
    ratingCount: 130,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    description: 'Puri kacang kuda berkrim dikisar bersama tahini sesam, minyak zaitun dan jus lemon.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+lebanese+hummus+creamy',
    ingredients: [
      '1 tin kacang kuda (chickpeas)',
      '2 sudu besar pes tahini',
      '2 sudu besar minyak zaitun',
      '1 ulas bawang putih & jus lemon'
    ],
    instructions: [
      'Kisar kacang kuda, tahini, bawang putih dan jus lemon hingga licin berkrim.',
      'Tuang dalam mangkuk, renjis minyak zaitun.',
      'Hidang bersama roti pita.'
    ],
    tags: ['Hummus', 'Lubnan', 'Timur Tengah', 'Sihat']
  },
  {
    id: 'exp-46',
    title: 'Swiss Cheese Fondue Roti',
    category: 'Eropah',
    country: 'Switzerland',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '510 kcal',
    cost: 'RM 8.00',
    rating: 4.8,
    ratingCount: 90,
    image: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80',
    description: 'Keju Gruyère meleleh panas dalam periuk seramik untuk dicicah bersama kiub roti gandum.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+swiss+cheese+fondue',
    ingredients: [
      '1.5 cawan keju Gruyère & Emmental parut',
      '1/2 cawan stok epal / susu',
      '1 sudu kecil tepung jagung & serbuk bawang putih',
      'Kiub roti gandum'
    ],
    instructions: [
      'Panaskan stok epal/susu dalam periuk.',
      'Masukkan keju parut berperingkat sambil dikacau rata.',
      'Hidangkan panas cair bersama kiub roti untuk dicicah.'
    ],
    tags: ['Switzerland', 'Keju', 'Fondue', 'Eropah']
  },
  {
    id: 'exp-47',
    title: 'Chicken Parmigiana Crispy',
    category: 'Oceania',
    country: 'Australia',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '530 kcal',
    cost: 'RM 7.50',
    rating: 4.9,
    ratingCount: 160,
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
    description: 'Dada ayam goreng tepung disiram sos tomato napoli dan dilapisi keju mozzarella meleleh.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+aussie+chicken+parmigiana',
    ingredients: [
      '1 keping chicken schnitzel',
      '3 sudu besar sos tomato napoli',
      '1/2 cawan keju mozzarella parut',
      'Fries & salad'
    ],
    instructions: [
      'Goreng schnitzel hingga garing.',
      'Sapu sos napoli di atasnya dan tabur keju mozzarella.',
      'Bakar 5 minit hingga keju cair bergelembung.'
    ],
    tags: ['Australia', 'Parmigiana', 'Ayam']
  },
  {
    id: 'exp-48',
    title: 'Poutine Cheese Gravy',
    category: 'Amerika',
    country: 'Kanada',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '520 kcal',
    cost: 'RM 5.50',
    rating: 4.7,
    ratingCount: 140,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
    description: 'Kentang goreng garing panas disiram gravy perang pekat dan ketulan keju cheese curds meleleh.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+canadian+poutine+cheese',
    ingredients: [
      '1 paket kentang goreng',
      '1 cawan sos gravy perang',
      '1/2 cawan cheese curds / mozzarella'
    ],
    instructions: [
      'Goreng kentang sehingga garing panas.',
      'Susun kentang dan gumpalan keju.',
      'Tuangkan sos gravy perang mendidih di atasnya.'
    ],
    tags: ['Kanada', 'Poutine', 'Kentang']
  },
  {
    id: 'exp-49',
    title: 'Belgian Waffle Coklat & Beri',
    category: 'Pencuci Mulut',
    country: 'Belgium',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '390 kcal',
    cost: 'RM 5.00',
    rating: 4.9,
    ratingCount: 200,
    image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80',
    description: 'Wafel gebu rangup petak bersalut sos coklat leleh, buah beri segar dan ais krim vanila.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+belgian+waffles+crispy',
    ingredients: [
      'Bancuhan tepung wafel',
      'Sos coklat leleh Nutella',
      'Buah strawberi / beri biru',
      '1 skop ais krim vanila'
    ],
    instructions: [
      'Bakar adunan dalam pembuat wafel 4 minit.',
      'Letak skop ais krim vanila di atas wafel panas.',
      'Sapu sos coklat dan hias buah beri.'
    ],
    tags: ['Belgium', 'Waffle', 'Pencuci Mulut']
  },
  {
    id: 'exp-50',
    title: 'Ropa Vieja Daging Carik',
    category: 'Karibia',
    country: 'Cuba',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '460 kcal',
    cost: 'RM 6.50',
    rating: 4.8,
    ratingCount: 85,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Daging lembu carik empuk direnah sos tomato, lada benggala dan rempah cumin khas Havana.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+cuban+ropa+vieja',
    ingredients: [
      '200g Daging lembu rebus (dicarik)',
      '1/2 tin sos tomato',
      'Lada benggala merah & hijau',
      'Nasi & pisang goreng'
    ],
    instructions: [
      'Tumis lada benggala dan bawang.',
      'Masukkan daging carik dan sos tomato.',
      'Reneh 10 minit hingga bersalut pekat.'
    ],
    tags: ['Cuba', 'Ropa Vieja', 'Karibia']
  },
  {
    id: 'exp-51',
    title: 'Irish Beef & Potato Stew',
    category: 'Eropah',
    country: 'Ireland',
    prepTime: '22 Minit',
    difficulty: 'Sederhana',
    calories: '510 kcal',
    cost: 'RM 7.00',
    rating: 4.8,
    ratingCount: 110,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Sup renehan daging lembu, kentang, lobak merah dan herba thyme kaya khasiat ala Dublin.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+traditional+irish+beef+stew',
    ingredients: [
      '200g Daging lembu dadu',
      '2 biji kentang & lobak merah',
      'Herba thyme & rosmarini',
      'Stok lembu pekat'
    ],
    instructions: [
      'Tumis daging lembu hingga perang.',
      'Masukkan kentang, lobak dan herba.',
      'Tuangkan stok lembu dan reneh 15 minit.'
    ],
    tags: ['Ireland', 'Stew', 'Daging', 'Eropah']
  },
  {
    id: 'exp-52',
    title: 'Danish Apple Cinnamon Pastry',
    category: 'Pencuci Mulut',
    country: 'Denmark',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '340 kcal',
    cost: 'RM 4.50',
    rating: 4.9,
    ratingCount: 130,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    description: 'Pastri berlapis rangup berinti kepingan epal manis dan serbuk kayu manis harum.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+danish+pastry+apple+cinnamon',
    ingredients: [
      'Puff pastry sheet',
      '1 biji epal (dihiris nipis)',
      '1 sudu besar gula perang & serbuk kayu manis',
      'Kuning telur untuk sapuan'
    ],
    instructions: [
      'Susun hiris epal di atas pastri.',
      'Tabur gula perang dan serbuk kayu manis.',
      'Sapu kuning telur dan bakar 15 minit.'
    ],
    tags: ['Denmark', 'Pastry', 'Pencuci Mulut']
  },
  {
    id: 'exp-53',
    title: 'Butter Lemon Salmon Panggang',
    category: 'Eropah',
    country: 'Norway',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '450 kcal',
    cost: 'RM 9.50',
    rating: 5.0,
    ratingCount: 220,
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    description: 'Filet salmon segar Norway dipanggang mentega lemon beraroma herba dille dan garlic.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+baked+salmon+lemon+butter',
    ingredients: [
      '1 keping filet salmon Norway',
      '1 sudu besar mentega cair & jus lemon',
      '1 ulas bawang putih & herba dill',
      'Asparagus / brokoli'
    ],
    instructions: [
      'Lumurkan mentega, jus lemon dan bawang putih pada salmon.',
      'Panggang di kuali leper 4 minit setiap sebelah.',
      'Hidangbersama asparagus tumis.'
    ],
    tags: ['Norway', 'Salmon', 'Sihat', 'Eropah']
  },
  {
    id: 'exp-54',
    title: 'Lohikeitto Sup Salmon Berkrim',
    category: 'Eropah',
    country: 'Finland',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '420 kcal',
    cost: 'RM 8.50',
    rating: 4.9,
    ratingCount: 95,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Sup berkrim tradisi Finland mengandungi ketulan salmon, kentang dan herba dill segar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+finish+lohikeitto+salmon+soup',
    ingredients: [
      '150g Salmon dadu',
      '1 biji kentang dadu',
      '1/2 cawan krim segar / milk',
      'Herba dill segar & mentega'
    ],
    instructions: [
      'Rebus kentang dalam stok ikan hingga lembut.',
      'Masukkan ketulan salmon dan krim segar.',
      'Reneh 3 minit dan tabur herba dill.'
    ],
    tags: ['Finland', 'Sup', 'Salmon', 'Eropah']
  },
  {
    id: 'exp-55',
    title: 'Pavlova Buah-Buahan Segar',
    category: 'Pencuci Mulut',
    country: 'New Zealand',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '290 kcal',
    cost: 'RM 6.00',
    rating: 4.9,
    ratingCount: 180,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
    description: 'Kek meringue putih rangup di luar lembut marshmalow di dalam dilapisi krim putar & buah kiwi/beri.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+pavlova+mini+simple',
    ingredients: [
      'Tapak Meringue Pavlova',
      '1/2 cawan whipped cream putar',
      'Buah kiwi, strawberi & passion fruit'
    ],
    instructions: [
      'Letak whipped cream di atas tapak meringue.',
      'Susun kiwi hiris dan strawberi segar.',
      'Sedia dihidang sejuk.'
    ],
    tags: ['New Zealand', 'Pavlova', 'Pencuci Mulut']
  },
  {
    id: 'exp-56',
    title: 'Stroopwafel Karamel Panas',
    category: 'Pencuci Mulut',
    country: 'Belanda',
    prepTime: '2 Minit',
    difficulty: 'Mudah',
    calories: '240 kcal',
    cost: 'RM 3.00',
    rating: 4.8,
    ratingCount: 120,
    image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80',
    description: 'Biskut wafel nipis berkintikan sirap karamel kayu manis dilembutkan di atas cawan kopi panas.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=dutch+stroopwafel+coffee+warm',
    ingredients: [
      '1 keping Stroopwafel Belanda',
      '1 cawan Kopi Panas / Teh'
    ],
    instructions: [
      'Letakkan stroopwafel di atas cawan kopi mendidih selama 2 minit.',
      'Biarkan uap panas mencairkan karamel di dalamnya.',
      'Nikmati karamel meleleh bersama kopi.'
    ],
    tags: ['Belanda', 'Stroopwafel', 'Kopi']
  },
  {
    id: 'exp-57',
    title: 'Scottish Shortbread Mentega',
    category: 'Pencuci Mulut',
    country: 'Scotland',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '260 kcal',
    cost: 'RM 3.50',
    rating: 4.8,
    ratingCount: 110,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    description: 'Biskut mentega kaya rasa eropah tradisional cair di dalam mulut.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+scottish+butter+shortbread',
    ingredients: [
      '1 cawan mentega tulen',
      '1/2 cawan gula kaster',
      '2 cawan tepung gandum'
    ],
    instructions: [
      'Pukul mentega dan gula hingga kembang.',
      'Uli tepung dan tekap bentuk biskut.',
      'Bakar 15 minit sehingga kekuningan.'
    ],
    tags: ['Scotland', 'Biskut', 'Mentega']
  },
  {
    id: 'exp-58',
    title: 'Bandeja Paisa Rice & Egg',
    category: 'Amerika',
    country: 'Colombia',
    prepTime: '20 Minit',
    difficulty: 'Sederhana',
    calories: '610 kcal',
    cost: 'RM 7.50',
    rating: 4.8,
    ratingCount: 90,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    description: 'Mangkuk hidangan lengkap Colombia beras, kacang merah, daging cincang, telur mata & pisang goreng.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+colombian+bandeja+paisa',
    ingredients: [
      'Nasi putih & kacang merah',
      'Daging lembu cincang tumis',
      '1 biji telur mata & avokado',
      'Pisang goreng (platano)'
    ],
    instructions: [
      'Susun nasi dan kacang merah dalam pinggan besar.',
      'Letakkan daging cincang dan pisang goreng.',
      'Hias telur mata di atasnya.'
    ],
    tags: ['Colombia', 'Amerika', 'Kenyang']
  },
  {
    id: 'exp-59',
    title: 'Bobotie Rempah Daging Cincang',
    category: 'Afrika',
    country: 'Afrika Selatan',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '470 kcal',
    cost: 'RM 6.00',
    rating: 4.7,
    ratingCount: 80,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Daging cincang berempah kari manis kismis dibakar bersama lapisan kastard telur di atasnya.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+south+african+bobotie',
    ingredients: [
      '200g Daging cincang tumis serbuk kari & kismis',
      '1 biji telur dipukul bersama 1/2 cawan susu',
      'Daun salam'
    ],
    instructions: [
      'Tumis daging bersama rempah kari dan kismis.',
      'Ratakan dalam bekas pembakar.',
      'Tuang adunan telur dan susu di atasnya.',
      'Bakar 15 minit hingga lapisan telur mengeras keemasan.'
    ],
    tags: ['Afrika Selatan', 'Bobotie', 'Afrika']
  },
  {
    id: 'exp-60',
    title: 'Pastel de Nata Tart Telur',
    category: 'Pencuci Mulut',
    country: 'Portugal',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '280 kcal',
    cost: 'RM 4.00',
    rating: 5.0,
    ratingCount: 290,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    description: 'Tart telur karamel pastri rangup keemasan khas Lisbon Portugal.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+portuguese+egg+tart+pastel+de+nata',
    ingredients: [
      'Kulit puff pastry',
      '4 kuning telur',
      '1 cawan susu & gula',
      'Serbuk kayu manis'
    ],
    instructions: [
      'Masak susu, gula dan kuning telur hingga pekat.',
      'Tuang kastard ke dalam mangkuk puff pastry.',
      'Bakar pada suhu tinggi hingga permukaan terkaramel keperangan.'
    ],
    tags: ['Portugal', 'Tart Telur', 'Pencuci Mulut']
  },
  {
    id: 'exp-61',
    title: 'Nasi Lemak Sambal Sotong',
    category: 'Melayu',
    country: 'Malaysia',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '560 kcal',
    cost: 'RM 6.50',
    rating: 5.0,
    ratingCount: 380,
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
    description: 'Nasi santan beraroma pandan disajikan bersama sambal sotong manis pedas, telur rebus, timun dan kacang garing.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+nasi+lemak+sambal+sotong+simple',
    ingredients: [
      '2 cawan beras (ditanak dengan santan & daun pandan)',
      '150g sotong segar (dihiris)',
      '3 sudu besar cili kisar',
      '1 biji telur rebus & hiris timun',
      'Ikan bilis & kacang tanah goreng'
    ],
    instructions: [
      'Tanak beras bersama santan, hiris halia dan daun pandan sehingga harum.',
      'Tumis cili kisar dan bawang putih sehingga pecah minyak, kemudian masukkan sotong dan gaul rata.',
      'Hidangkan nasi santan bersama sambal sotong, telur rebus, timun dan ikan bilis goreng.'
    ],
    tags: ['Nasi Lemak', 'Malaysia', 'Melayu', 'Sambal']
  },
  {
    id: 'exp-62',
    title: 'Laksa Sarawak Berkrim',
    category: 'Melayu',
    country: 'Malaysia',
    prepTime: '20 Minit',
    difficulty: 'Sederhana',
    calories: '530 kcal',
    cost: 'RM 7.00',
    rating: 4.9,
    ratingCount: 260,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Bihun kuah rempah laksa Sarawak, santan pekat, udang segar, isi ayam carik & telor dadar hiris.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+laksa+sarawak+simple',
    ingredients: [
      'Bihun dicelur',
      '2 sudu besar pes Laksa Sarawak',
      '1/2 cawan santan pekat & stok udang',
      'Udang segar, ayam carik & telur dadar'
    ],
    instructions: [
      'Reneh pes laksa Sarawak bersama stok udang dan santan.',
      'Susun bihun, udang, ayam carik dan telur dadar hiris.',
      'Tuangkan kuah laksa panas dan perah sambal belacan limau.'
    ],
    tags: ['Laksa', 'Sarawak', 'Malaysia', 'Bihun']
  },
  {
    id: 'exp-63',
    title: 'Pizza Margherita Keju Leleh',
    category: 'Western',
    country: 'Itali',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '450 kcal',
    cost: 'RM 6.00',
    rating: 4.9,
    ratingCount: 290,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    description: 'Doh pizza nipis rangup disapu sos tomato, daun basil segar dan limpahan keju mozzarella meleleh.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+margherita+pizza+home+made',
    ingredients: [
      '1 keping roti pizza / naan',
      '3 sudu besar sos tomato pizza',
      '1 cawan keju mozzarella parut',
      'Daun basil segar & minyak zaitun',
      'Secubit oregano'
    ],
    instructions: [
      'Sapu sos tomato di atas doh pizza.',
      'Tabur keju mozzarella melimpah dan susun daun basil.',
      'Bakar dalam oven / airfryer 8 minit sehingga keju cair keemasan.'
    ],
    tags: ['Pizza', 'Itali', 'Keju', 'Western']
  },
  {
    id: 'exp-64',
    title: 'Spaghetti Bolognese Daging Cincang',
    category: 'Western',
    country: 'Itali',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '480 kcal',
    cost: 'RM 5.80',
    rating: 4.8,
    ratingCount: 310,
    image: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281318?auto=format&fit=crop&w=800&q=80',
    description: 'Pasta spaghetti disiram sos bolognese daging cincang tomato pekat beraroma herba oregano Itali.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+spaghetti+bolognese+simple+bujang',
    ingredients: [
      '150g Spaghetti (direbus al dente)',
      '100g Daging lembu cincang',
      '1/2 tin sos bolognese / puri tomato',
      '1/2 biji bawang holland & 2 ulas bawang putih',
      'Keju parmesan parut & oregano'
    ],
    instructions: [
      'Tumis bawang holland dan bawang putih hingga wangi.',
      'Masukkan daging cincang, masak hingga keperangan.',
      'Tuang sos bolognese dan reneh 5 minit.',
      'Tuang sos di atas spaghetti dan tabur keju.'
    ],
    tags: ['Pasta', 'Itali', 'Daging', 'Western']
  },
  {
    id: 'exp-65',
    title: 'Lasagna Daging Berkeju',
    category: 'Western',
    country: 'Itali',
    prepTime: '25 Minit',
    difficulty: 'Sederhana',
    calories: '560 kcal',
    cost: 'RM 8.50',
    rating: 5.0,
    ratingCount: 240,
    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=800&q=80',
    description: 'Lapisan kepingan pasta, sos daging bolognese, sos putih bechamel dan keju mozzarella bakar tebal.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+beef+lasagna+cheese',
    ingredients: [
      '4 keping kepingan lasagna',
      '1 cawan sos bolognese daging',
      '1/2 cawan sos bechamel putih',
      '1 cawan keju mozzarella & cheddar'
    ],
    instructions: [
      'Susun selang-seli kepingan lasagna, sos daging, sos bechamel dan keju.',
      'Ulang sehingga 3 lapisan.',
      'Bakar 20 minit sehingga keju di atas perang keemasan.'
    ],
    tags: ['Lasagna', 'Itali', 'Keju', 'Western']
  },
  {
    id: 'exp-66',
    title: 'Katsu Curry Rice Jepun',
    category: 'Asia',
    country: 'Jepun',
    prepTime: '18 Minit',
    difficulty: 'Mudah',
    calories: '530 kcal',
    cost: 'RM 7.00',
    rating: 4.9,
    ratingCount: 230,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam goreng panko rangup disajikan bersama kuah kari pekat Jepun yang manis gurih dan kentang.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+japanese+chicken+katsu+curry',
    ingredients: [
      '1 keping dada ayam panko rangup',
      '1 tiub blok kari Jepun (S&B)',
      '1/2 biji kentang & lobak merah dadu',
      '1 mangkuk nasi putih Jepun'
    ],
    instructions: [
      'Rebus kentang dan lobak, masukkan tiub kari Jepun hingga pekat.',
      'Goreng ayam katsu panko hingga keemasan.',
      'Hiris ayam katsu, susun sebelah nasi dan tuang kuah kari.'
    ],
    tags: ['Jepun', 'Kari', 'Katsu', 'Asia']
  },
  {
    id: 'exp-67',
    title: 'Takoyaki Sotong Jepun',
    category: 'Asia',
    country: 'Jepun',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '380 kcal',
    cost: 'RM 5.50',
    rating: 4.8,
    ratingCount: 190,
    image: 'https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?auto=format&fit=crop&w=800&q=80',
    description: 'Bebola takoyaki lembut berisi ketulan sotong, disapu sos takoyaki manis, mayonis & kepingan bonito flakes.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+takoyaki+home+made+simple',
    ingredients: [
      'Adunan tepung takoyaki',
      'Ketulan sotong octopus / crabstick',
      'Sos takoyaki & mayonis',
      'Bonito flakes & serbuk nori'
    ],
    instructions: [
      'Tuang adunan dalam acuan takoyaki, masukkan ketulan sotong.',
      'Pusingkan bebola hingga bulat keemasan.',
      'Sapu sos takoyaki, lorek mayonis dan tabur bonito flakes.'
    ],
    tags: ['Jepun', 'Takoyaki', 'Snek']
  },
  {
    id: 'exp-68',
    title: 'Bibimbap Nasi Campur Korea',
    category: 'Asia',
    country: 'Korea Selatan',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '470 kcal',
    cost: 'RM 6.50',
    rating: 4.9,
    ratingCount: 210,
    image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?auto=format&fit=crop&w=800&q=80',
    description: 'Mangkuk nasi Korea dihiasi pelbagai sayur celur, daging tumis, telur mata & sos gochujang pedas manis.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+bibimbap+korea+simple',
    ingredients: [
      '1 mangkuk nasi panas',
      '100g Daging lembu tumis kicap',
      'Bayam, taugeh & lobak merah celur',
      '1 biji telur mata',
      '2 sudu besar sos Gochujang & minyak bijan'
    ],
    instructions: [
      'Susun sayuran celur dan daging di atas nasi.',
      'Letakkan telur mata di tengah.',
      'Kacau rata bersama sos Gochujang dan minyak bijan.'
    ],
    tags: ['Korea', 'Bibimbap', 'Nasi', 'Gochujang']
  },
  {
    id: 'exp-69',
    title: 'Tteokbokki Pedas Cheese',
    category: 'Asia',
    country: 'Korea Selatan',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '420 kcal',
    cost: 'RM 5.50',
    rating: 4.8,
    ratingCount: 270,
    image: 'https://images.unsplash.com/photo-1623653387945-2fd25214f8fc?auto=format&fit=crop&w=800&q=80',
    description: 'Kek beras tteokbokki kenyal direnah sos gochujang manis pedas dilapisi keju mozzarella leleh.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+tteokbokki+cheese+simple',
    ingredients: [
      '150g Kek beras (tteokbokki)',
      '2 sudu besar Gochujang',
      '1 sudu besar gula & kicap cair',
      'Kek ikan & sosej hiris',
      'Keju mozzarella parut'
    ],
    instructions: [
      'Didihkan 1 cawan air bersama gochujang, gula dan kicap.',
      'Masukkan tteokbokki, kek ikan dan sosej.',
      'Reneh hingga sos pekat berkilat.',
      'Tabur keju mozzarella di atasnya hingga leleh.'
    ],
    tags: ['Korea', 'Tteokbokki', 'Cheese', 'Pedas']
  },
  {
    id: 'exp-70',
    title: 'Massaman Curry Daging Lembu',
    category: 'Asia',
    country: 'Thailand',
    prepTime: '20 Minit',
    difficulty: 'Sederhana',
    calories: '550 kcal',
    cost: 'RM 7.50',
    rating: 5.0,
    ratingCount: 180,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Kari Thailand terbaik dunia! Kuah santan pekat rempah ratus, daging empuk, kentang & kacang tanah.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+massaman+curry+thai+beef',
    ingredients: [
      '200g Daging lembu hiris',
      '2 sudu besar pes Massaman curry',
      '1 cawan santan pekat',
      '1 biji kentang dadu & kacang tanah',
      'Asam jawa & gula melaka'
    ],
    instructions: [
      'Tumis pes Massaman bersama santan hingga pecah minyak.',
      'Masukkan daging dan kentang.',
      'Perasakan dengan asam jawa dan gula melaka.',
      'Reneh 15 minit hingga empuk.'
    ],
    tags: ['Thailand', 'Kari', 'Massaman', 'Daging']
  },
  {
    id: 'exp-71',
    title: 'Mango Sticky Rice Pulut Mangga',
    category: 'Pencuci Mulut',
    country: 'Thailand',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '380 kcal',
    cost: 'RM 4.50',
    rating: 4.9,
    ratingCount: 320,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
    description: 'Pulut manis kukus santan disajikan bersama buah mangga harum manis kuning segar dan kuah santan pekat.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+pulut+mangga+thailand+simple',
    ingredients: [
      '1 cawan pulut kukus santan',
      '1 biji mangga harum manis segar',
      '1/2 cawan kuah santan pekat manis',
      'Biji bijan sangai'
    ],
    instructions: [
      'Susun pulut dan hiris mangga kuning manis dalam pinggan.',
      'Tuang kuah santan pekat bergaram sedikit.',
      'Tabur biji bijan sangai.'
    ],
    tags: ['Thailand', 'Pulut Mangga', 'Pencuci Mulut']
  },
  {
    id: 'exp-72',
    title: 'Ayam Bakar Taliwang Pedas',
    category: 'Asia',
    country: 'Indonesia',
    prepTime: '18 Minit',
    difficulty: 'Mudah',
    calories: '480 kcal',
    cost: 'RM 6.50',
    rating: 4.9,
    ratingCount: 160,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam panggang rempah cili merah, kencur dan terasi Lombok beraroma asap yang sangat menyelerakan.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+ayam+bakar+taliwang+lombok',
    ingredients: [
      '2 keping paha ayam',
      '3 sudu besar pes sambal Taliwang (cili, kencur, belacan, bawang)',
      '1 sudu besar santan & gula merah',
      'Perahan limau nipis'
    ],
    instructions: [
      'Ungkep ayam bersama pes Taliwang dan santan hingga meresap.',
      'Panggang ayam di kuali leper hingga berkaramel garing.',
      'Sapu baki sambal dan perah limau nipis.'
    ],
    tags: ['Indonesia', 'Ayam Bakar', 'Pedas']
  },
  {
    id: 'exp-73',
    title: 'Soto Ayam Madura Kuah Kuning',
    category: 'Asia',
    country: 'Indonesia',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '390 kcal',
    cost: 'RM 5.00',
    rating: 4.8,
    ratingCount: 175,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Sup ayam kuah rempah kunyit wangi disaji suhun celur, ayam carik, telur rebus & serbuk koya gurih.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+soto+ayam+madura+simple',
    ingredients: [
      '2 cawan kuah soto ayam kunyit',
      'Bihun / suhun celur',
      'Ayam carik & telur rebus',
      'Taugeh, krupuk & sambal kicap'
    ],
    instructions: [
      'Didihkan kuah soto berempah halia dan kunyit.',
      'Isikan suhun, ayam carik dan taugeh dalam mangkuk.',
      'Tuangkan kuah soto panas dan nikmati bersama sambal kicap.'
    ],
    tags: ['Indonesia', 'Soto', 'Sup', 'Ayam']
  },
  {
    id: 'exp-74',
    title: 'Dim Sum Hakau Udang Transparan',
    category: 'Asia',
    country: 'China',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '280 kcal',
    cost: 'RM 6.00',
    rating: 4.9,
    ratingCount: 150,
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
    description: 'Dumpling kulit lutsinar lembut berisi udang segar manis berkilat dikukus segar panas.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+hakau+udang+dimsum+simple',
    ingredients: [
      '150g Udang segar cincang kasar',
      'Kulit hakau tepung teng flour',
      '1 sudu kecil minyak bijan & lada sulah',
      'Sos cili dimsum'
    ],
    instructions: [
      'Gaul udang bersama minyak bijan dan lada sulah.',
      'Bungkuskan dalam kulit hakau.',
      'Kukus selama 7 minit hingga kulit transparan berkilat.'
    ],
    tags: ['China', 'Dim Sum', 'Hakau', 'Udang']
  },
  {
    id: 'exp-75',
    title: 'Chow Mein Mi Goreng Cendawan',
    category: 'Asia',
    country: 'China',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '410 kcal',
    cost: 'RM 4.80',
    rating: 4.7,
    ratingCount: 130,
    image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80',
    description: 'Mi egg noodles digoreng api tinggi bersama kicap soya, sos tiram, cendawan & kobis garing.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+vegetable+chow+mein+chinese',
    ingredients: [
      '150g Egg noodles',
      '1/2 cawan cendawan butang / shiitake',
      '2 sudu besar sos tiram & kicap cair',
      'Kobis & lobak merah hiris halus'
    ],
    instructions: [
      'Rebus mi egg noodles 2 minit, toskan.',
      'Tumis cendawan dan sayuran dalam kuali panas.',
      'Masukkan mi dan sos tiram, kilaskan dengan api besar.'
    ],
    tags: ['China', 'Chow Mein', 'Noodle']
  },
  {
    id: 'exp-76',
    title: 'Butter Chicken Masala',
    category: 'Asia',
    country: 'India',
    prepTime: '18 Minit',
    difficulty: 'Mudah',
    calories: '520 kcal',
    cost: 'RM 7.00',
    rating: 5.0,
    ratingCount: 340,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam perap yogurt dipanggang mentega dan direnah dalam kuah tomato berkrim gulai Murgh Makhani.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+indian+butter+chicken+masala',
    ingredients: [
      '200g Dada ayam (diperap yogurt & rempah)',
      '2 sudu besar mentega',
      '1/2 tin puri tomato',
      '1/2 cawan krim segar',
      'Garam masala & kasoori methi'
    ],
    instructions: [
      'Panggang ayam bermentega di kuali.',
      'Masak puri tomato, rempah dan krim segar.',
      'Campurkan ayam panggang dan reneh hingga kuah pekat kaya rasa.'
    ],
    tags: ['India', 'Butter Chicken', 'Kari']
  },
  {
    id: 'exp-77',
    title: 'Garlic Butter Naan & Hummus',
    category: 'Asia',
    country: 'India',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '360 kcal',
    cost: 'RM 4.00',
    rating: 4.9,
    ratingCount: 210,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80',
    description: 'Roti naan bawang putih mentega lembut gelembung dicicah kuah dhal atau kari pekat.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+garlic+butter+naan+pan',
    ingredients: [
      '1 keping roti Naan',
      '2 sudu besar mentega cair',
      '2 ulas bawang putih cincang & daun ketumbar'
    ],
    instructions: [
      'Panggang roti naan di atas kuali leper panas.',
      'Sapu campuran mentega, bawang putih cincang dan ketumbar.',
      'Hidang panas-panas.'
    ],
    tags: ['India', 'Roti Naan', 'Garlic Butter']
  },
  {
    id: 'exp-78',
    title: 'Beef Enchiladas Keju Melt',
    category: 'Amerika',
    country: 'Mexico',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '510 kcal',
    cost: 'RM 6.50',
    rating: 4.8,
    ratingCount: 140,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    description: 'Gulungan tortilla berisi daging cincang berempah disiram sos enchilada merah & keju melimpah dibakar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+beef+enchiladas+mexican',
    ingredients: [
      '3 keping tortilla',
      '150g Daging cincang tumis cumin',
      '1/2 cawan sos enchilada tomato',
      '1 cawan keju cheddar/mozzarella'
    ],
    instructions: [
      'Isikan daging cincang dalam tortilla dan gulung.',
      'Susun dalam bekas, tuang sos enchilada dan tabur keju.',
      'Bakar 12 minit sehingga keju meleleh bergelembung.'
    ],
    tags: ['Mexico', 'Enchiladas', 'Keju', 'Amerika']
  },
  {
    id: 'exp-79',
    title: 'Quesadilla Daging & Keju',
    category: 'Amerika',
    country: 'Mexico',
    prepTime: '8 Minit',
    difficulty: 'Mudah',
    calories: '440 kcal',
    cost: 'RM 5.00',
    rating: 4.9,
    ratingCount: 195,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    description: 'Tortilla lipat berintikan daging tumis & keju melt rangup garing dipanggang di kuali leper.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+beef+quesadilla+simple',
    ingredients: [
      '2 keping tortilla gandum',
      '100g Daging tumis lada benggala',
      '1 cawan keju cheddar melt'
    ],
    instructions: [
      'Letak daging dan keju di atas sebelah tortilla, lipat dua.',
      'Panggang di kuali leper mentega 2 minit setiap sebelah hingga rangup.',
      'Potong segi tiga dan hidangkan.'
    ],
    tags: ['Mexico', 'Quesadilla', 'Snek']
  },
  {
    id: 'exp-80',
    title: 'Buffalo Chicken Wings Pedas',
    category: 'Amerika',
    country: 'Amerika Syarikat',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 6.50',
    rating: 4.8,
    ratingCount: 220,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
    description: 'Kepak ayam goreng garing bersalut sos buffalo pedas masam bermentega ala New York.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+spicy+buffalo+chicken+wings',
    ingredients: [
      '6 ketul kepak ayam goreng tepung',
      '2 sudu besar sos cili hot sauce',
      '1 sudu besar mentega cair',
      '1 sudu kecil madu & serbuk bawang putih'
    ],
    instructions: [
      'Goreng kepak ayam hingga garing.',
      'Campurkan hot sauce, mentega cair dan madu dalam mangkuk.',
      'Gaul kepak ayam panas hingga bersalut merah berkilat.'
    ],
    tags: ['Amerika Syarikat', 'Chicken Wings', 'Pedas']
  },
  {
    id: 'exp-81',
    title: 'Philly Cheesesteak Sandwich',
    category: 'Amerika',
    country: 'Amerika Syarikat',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '540 kcal',
    cost: 'RM 7.00',
    rating: 4.9,
    ratingCount: 180,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    description: 'Roti hoagie roll diisi daging lembu hiris nipis tumis bawang holland & keju cheddar cair meleleh.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+philly+cheesesteak+sandwich',
    ingredients: [
      '150g Daging lembu hiris nipis',
      '1/2 biji bawang holland hiris',
      '2 keping keju cheddar melt',
      'Roti panjang hoagie / baguette'
    ],
    instructions: [
      'Tumis daging lembu dan bawang holland di kuali panas.',
      'Letak keju cheddar di atas daging hingga cair.',
      'Kaup daging berkeju ke dalam roti hoagie bakar.'
    ],
    tags: ['Amerika Syarikat', 'Sandwich', 'Cheesesteak']
  },
  {
    id: 'exp-82',
    title: 'French Onion Soup Keju Bakar',
    category: 'Eropah',
    country: 'Perancis',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '340 kcal',
    cost: 'RM 5.50',
    rating: 4.8,
    ratingCount: 110,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Sup bawang karamel manis legat kaya stok lembu dilapisi roti baguette & keju Gruyère dibakar perang.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+french+onion+soup+cheese',
    ingredients: [
      '2 biji bawang holland hiris',
      '2 sudu besar mentega',
      '2 cawan stok daging lembu',
      'Roti baguette & keju swiss parut'
    ],
    instructions: [
      'Tumis bawang holland perlahan 15 minit hingga karamel coklat.',
      'Tuang stok daging dan reneh 5 minit.',
      'Tuang sup dalam mangkuk, letak roti baguette dan keju, bakar hingga perang.'
    ],
    tags: ['Perancis', 'Sup', 'Bawang', 'Eropah']
  },
  {
    id: 'exp-83',
    title: 'Croissant Mentega & Coklat Nutella',
    category: 'Pencuci Mulut',
    country: 'Perancis',
    prepTime: '5 Minit',
    difficulty: 'Mudah',
    calories: '320 kcal',
    cost: 'RM 4.50',
    rating: 5.0,
    ratingCount: 260,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    description: 'Roti croissant mentega berlapis rangup diisi limpahan coklat Nutella hangat.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+nutella+croissant+warm',
    ingredients: [
      '1 keping croissant mentega fresh',
      '2 sudu besar sos coklat Nutella',
      'Serbuk gula aising'
    ],
    instructions: [
      'Belah tengah croissant, panaskan dalam airfryer 2 minit.',
      'Sapu Nutella melimpah di tengah.',
      'Tabur gula aising dan sedia dinikmati.'
    ],
    tags: ['Perancis', 'Croissant', 'Nutella']
  },
  {
    id: 'exp-84',
    title: 'Shepherd Pie Daging & Potato',
    category: 'Eropah',
    country: 'United Kingdom',
    prepTime: '20 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 6.50',
    rating: 4.8,
    ratingCount: 160,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Inti daging cincang berkuah perang dilapisi kentang lenyek mentega gebu dibakar bergarpu garing.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+traditional+shepherd+pie+beef',
    ingredients: [
      '200g Daging cincang tumis sos perang',
      '2 biji kentang lenyek (mashing potato)',
      '1/2 cawan kacang pea & lobak merah',
      'Keju cheddar parut'
    ],
    instructions: [
      'Masak daging cincang bersama kacang pea dan sos perang.',
      'Ratakan dalam bekas pembakar.',
      'Sapu kentang lenyek di atasnya, corak garpu dan tabur keju.',
      'Bakar 15 minit hingga keemasan.'
    ],
    tags: ['United Kingdom', 'Pie', 'Daging', 'Eropah']
  },
  {
    id: 'exp-85',
    title: 'Kebab Lamb Shish Berempah',
    category: 'Timur Tengah',
    country: 'Turki',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '480 kcal',
    cost: 'RM 7.50',
    rating: 4.9,
    ratingCount: 170,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80',
    description: 'Cucukan daging kambing berempah sumac & paprika dipanggang di kuali leper disaji sos yoghurt.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+turkish+lamb+shish+kebab',
    ingredients: [
      '200g Daging kambing dadu',
      '1 sudu besar rempah kebab (sumac, cumin, paprika)',
      '1/2 biji lada benggala & bawang merah',
      'Sos Yoghurt Bawang Putih'
    ],
    instructions: [
      'Cucuk daging kambing dan lada benggala pada lada sate.',
      'Panggang di kuali panas bermentega hingga wangi beraroma.',
      'Hidang bersama sos yoghurt bawang putih.'
    ],
    tags: ['Turki', 'Kebab', 'Kambing']
  },
  {
    id: 'exp-86',
    title: 'Banh Mi Sandwich Daging Vietnam',
    category: 'Asia',
    country: 'Vietnam',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '420 kcal',
    cost: 'RM 5.50',
    rating: 4.8,
    ratingCount: 140,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    description: 'Roti baguette rangup diisi isi ayam/daging panggang, lobak merah pickled, timun, pate & daun ketumbar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+vietnamese+banh+mi+sandwich',
    ingredients: [
      '1 roti baguette mini',
      '100g Isi ayam / daging panggang',
      'Acar lobak merah & timun',
      'Mayonis & daun ketumbar segar'
    ],
    instructions: [
      'Bakar baguette mini hingga rangup.',
      'Sapu mayonis, susun daging panggang dan acar lobak.',
      'Hias ketumbar segar dan sos cili.'
    ],
    tags: ['Vietnam', 'Banh Mi', 'Sandwich']
  },
  {
    id: 'exp-87',
    title: 'Churros Coklat Leleh',
    category: 'Pencuci Mulut',
    country: 'Sepanyol',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '360 kcal',
    cost: 'RM 4.00',
    rating: 4.9,
    ratingCount: 280,
    image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80',
    description: 'Pastri bintang goreng garing bersalut gula kayu manis dicicah sos coklat pekat panas.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+churros+chocolate+dip+simple',
    ingredients: [
      '1 cawan tepung, air & mentega',
      '1 sudu besar gula & serbuk kayu manis',
      'Sos Coklat pekat (dark chocolate & krim)'
    ],
    instructions: [
      'Masak air, mentega dan tepung hingga jadi doh.',
      'Tekan bentuk churros guna piping bag, goreng hingga keemasan.',
      'Gaul dalam gula kayu manis dan cicah sos coklat.'
    ],
    tags: ['Sepanyol', 'Churros', 'Pencuci Mulut']
  },
  {
    id: 'exp-88',
    title: 'Chicken Karahi Berempah',
    category: 'Asia',
    country: 'Pakistan',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '470 kcal',
    cost: 'RM 6.00',
    rating: 4.8,
    ratingCount: 130,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam kuali wok pekat tumis tomato, halia hiris & cili hijau beraroma garam masala khas Lahore.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+pakistani+chicken+karahi',
    ingredients: [
      '200g Isi ayam',
      '2 biji tomato dadu',
      'Halia hiris memanjang & cili hijau',
      '1 sudu besar garam masala & ketumbar'
    ],
    instructions: [
      'Goreng ayam dalam wok kuali panas.',
      'Masukkan tomato dadu dan halia hiris.',
      'Masak api tinggi hingga tomato hancur memekat bersalut pada ayam.'
    ],
    tags: ['Pakistan', 'Karahi', 'Ayam', 'Pedas']
  },
  {
    id: 'exp-89',
    title: 'Chelow Kebab Daging Saffron',
    category: 'Timur Tengah',
    country: 'Iran',
    prepTime: '18 Minit',
    difficulty: 'Mudah',
    calories: '510 kcal',
    cost: 'RM 7.00',
    rating: 4.9,
    ratingCount: 100,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80',
    description: 'Nasi basmathi kuning saffron mentega disaji bersama kebab daging lembu cincang panggang & tomato.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+persian+chelow+kebab+koobideh',
    ingredients: [
      '1.5 cawan beras basmathi saffron',
      '150g Daging cincang panggang',
      '1 sudu besar mentega & sumac',
      'Tomato panggang'
    ],
    instructions: [
      'Tanak beras basmathi bersama titisan air saffron.',
      'Panggang daging cincang berempah di kuali.',
      'Hidang nasi kuning bermentega bersama kebab dan tomato.'
    ],
    tags: ['Iran', 'Chelow Kebab', 'Saffron']
  },
  {
    id: 'exp-90',
    title: 'Schnitzel Wiener Daging Rangup',
    category: 'Eropah',
    country: 'Austria',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '460 kcal',
    cost: 'RM 6.50',
    rating: 4.8,
    ratingCount: 95,
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
    description: 'Daging lembu nipis diketuk lembut disalut serbuk roti garing digoreng emas ala Vienna Austria.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+austrian+wiener+schnitzel',
    ingredients: [
      '1 keping daging lembu ketuk nipis',
      'Serbuk roti & tepung',
      '1 biji telur',
      'Potongan lemon & potato salad'
    ],
    instructions: [
      'Salut daging dalam tepung, telur dan serbuk roti.',
      'Goreng mentega hingga garing emas bergelembung.',
      'Perah lemon sebelum makan.'
    ],
    tags: ['Austria', 'Schnitzel', 'Eropah']
  },
  {
    id: 'exp-91',
    title: 'Mee Rebus Johor Daging & Telur',
    category: 'Melayu',
    country: 'Malaysia',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 5.50',
    rating: 4.9,
    ratingCount: 230,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    description: 'Mee kuning kuah keledek manis gurih pekat beraroma udang kering disaji telur rebus, tauhu & lime.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+mee+rebus+johor+simple',
    ingredients: [
      'Mee kuning celur',
      'Kuah mee rebus keledek & udang kering',
      '1 biji telur rebus & tauhu goreng',
      'Cili hijau hiris, bawang goreng & limau kasturi'
    ],
    instructions: [
      'Didihkan kuah keledek manis pekat.',
      'Isikan mee kuning, tauhu dan telur dalam mangkuk.',
      'Tuang kuah pekat panas, perah limau kasturi.'
    ],
    tags: ['Malaysia', 'Mee Rebus', 'Melayu']
  },
  {
    id: 'exp-92',
    title: 'Ayam Percik Kelantan Rice',
    category: 'Melayu',
    country: 'Malaysia',
    prepTime: '20 Minit',
    difficulty: 'Sederhana',
    calories: '510 kcal',
    cost: 'RM 6.50',
    rating: 5.0,
    ratingCount: 310,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
    description: 'Ayam panggang arang disiram sos kuah percik santan serai halia putih pekat lemak manis.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+ayam+percik+kelantan+simple',
    ingredients: [
      '2 keping paha ayam',
      '1 cawan santan pekat',
      'Pes percik (serai, halia, bawang, serbuk ketumbar)',
      'Asam keping & gula melaka'
    ],
    instructions: [
      'Masak sos percik santan hingga pekat.',
      'Panggang ayam di kuali leper.',
      'Celup ayam dalam kuah percik dan panggang semula hingga berkaramel.'
    ],
    tags: ['Malaysia', 'Ayam Percik', 'Melayu']
  },
  {
    id: 'exp-93',
    title: 'Sup Tulang Merah Singapore',
    category: 'Asia',
    country: 'Singapura',
    prepTime: '25 Minit',
    difficulty: 'Sederhana',
    calories: '580 kcal',
    cost: 'RM 8.50',
    rating: 4.9,
    ratingCount: 190,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Tulang kambing/lembu berotak direnah kuah merah pedas manis pekat dicicah roti perancis.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+sup+tulang+merah+singapore',
    ingredients: [
      '3 ketul tulang lembu / kambing berotak',
      'Pes rempah sup merah (sos tomato, rempah sup, cili)',
      'Roti perancis / roti paun'
    ],
    instructions: [
      'Reneh tulang hingga empuk.',
      'Tumis pes sup merah dan masukkan kuah tulang.',
      'Reneh hingga pekat merah berkilat, cicah roti.'
    ],
    tags: ['Singapura', 'Sup Tulang', 'Merah']
  },
  {
    id: 'exp-94',
    title: 'Chicken Karahi Tikka',
    category: 'Asia',
    country: 'Pakistan',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '460 kcal',
    cost: 'RM 6.00',
    rating: 4.8,
    ratingCount: 110,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    description: 'Ketul ayam tandoori tumis kuali wok beraroma rempah fenugreek & tomato segar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+chicken+tikka+karahi',
    ingredients: [
      '200g Ayam tikka tandoori',
      'Tomato dadu & cili hijau',
      'Serbuk garam masala'
    ],
    instructions: [
      'Tumis ayam tikka bersama tomato dan cili.',
      'Kacau api tinggi hingga kuah tomato pekat melekat pada ayam.'
    ],
    tags: ['Pakistan', 'Karahi', 'Ayam']
  },
  {
    id: 'exp-95',
    title: 'Couscous Ayam & Sayuran Maghribi',
    category: 'Afrika',
    country: 'Maghribi',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '410 kcal',
    cost: 'RM 5.50',
    rating: 4.8,
    ratingCount: 105,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Bijirin couscous steam gebu disajikan bersama renehan ayam, labu kuning & kacang kuda berrempah.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+moroccan+couscous+chicken',
    ingredients: [
      '1 cawan bijirin couscous (disiram air mendidih)',
      '150g Ayam & labu kuning dadu',
      'Rempah Ras el hanout & kacang kuda'
    ],
    instructions: [
      'Gemburkan couscous bermentega.',
      'Rebus ayam dan labu bersama rempah ras el hanout.',
      'Tuangkan di atas couscous gebu.'
    ],
    tags: ['Maghribi', 'Couscous', 'Afrika']
  },
  {
    id: 'exp-96',
    title: 'Pavlova Strawberry Vanilla',
    category: 'Pencuci Mulut',
    country: 'Australia',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '280 kcal',
    cost: 'RM 5.50',
    rating: 4.9,
    ratingCount: 160,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
    description: 'Pavlova meringue manis rangup dilapisi krim vanilla putar & buah strawberi segar perah lemon.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+strawberry+pavlova+mini',
    ingredients: [
      'Meringue pavlova mini',
      'Whipped cream vanilla',
      'Buah strawberi segar'
    ],
    instructions: [
      'Sapu whipped cream di atas pavlova.',
      'Susun buah strawberi segar.'
    ],
    tags: ['Australia', 'Pavlova', 'Pencuci Mulut']
  },
  {
    id: 'exp-97',
    title: 'Tacos Al Pastor Nenas',
    category: 'Amerika',
    country: 'Mexico',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '420 kcal',
    cost: 'RM 5.50',
    rating: 4.9,
    ratingCount: 200,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
    description: 'Tortilla jagung berisi isi ayam/daging perap achiote berempah, potongan nenas manis & ketumbar.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+tacos+al+pastor+pineapple',
    ingredients: [
      '150g Daging perap achiote & cili achiote',
      'Potongan nenas segar dadu',
      '3 keping tortilla',
      'Daun ketumbar & bawang merah'
    ],
    instructions: [
      'Panggang daging dan nenas di kuali leper.',
      'Isikan dalam tortilla layu.',
      'Tabur ketumbar dan perah limau.'
    ],
    tags: ['Mexico', 'Tacos', 'Al Pastor']
  },
  {
    id: 'exp-98',
    title: 'Gyoza Ayam Panggang Kuali',
    category: 'Asia',
    country: 'Jepun',
    prepTime: '10 Minit',
    difficulty: 'Mudah',
    calories: '320 kcal',
    cost: 'RM 4.80',
    rating: 4.9,
    ratingCount: 250,
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
    description: 'Dumpling Jepun gyoza isi ayam cincang & kobis, garing di dasar dan lembut kukus di atas.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+pan+fried+chicken+gyoza',
    ingredients: [
      '8 ketul gyoza ayam',
      '1 sudu besar minyak sesam',
      '1/4 cawan air',
      'Sos pencicah ponzu gyoza'
    ],
    instructions: [
      'Susun gyoza di kuali bergaris minyak 2 minit hingga garing di bawah.',
      'Tuang 1/4 cawan air dan tutup kuali 3 minit untuk kukus.',
      'Hidang bersama sos ponzu.'
    ],
    tags: ['Jepun', 'Gyoza', 'Dumpling']
  },
  {
    id: 'exp-99',
    title: 'Croque Monsieur Sandwich Keju',
    category: 'Eropah',
    country: 'Perancis',
    prepTime: '8 Minit',
    difficulty: 'Mudah',
    calories: '450 kcal',
    cost: 'RM 5.00',
    rating: 4.8,
    ratingCount: 140,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    description: 'Sandwich roti bakar berlapik daging hiris, sos bechamel berkrim & keju Gruyère leleh dibakar perang.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+croque+monsieur+french+sandwich',
    ingredients: [
      '2 keping roti paun',
      '2 keping daging hiris',
      '2 sudu besar sos bechamel',
      '1 cawan keju swiss melt'
    ],
    instructions: [
      'Sapu bechamel pada roti, susun daging hiris dan keju.',
      'Tutup roti, sapu sos dan keju di atas roti.',
      'Bakar 8 minit hingga keju membuih keemasan.'
    ],
    tags: ['Perancis', 'Sandwich', 'Keju']
  },
  {
    id: 'exp-100',
    title: 'Chilli Crab Singapore',
    category: 'Asia',
    country: 'Singapura',
    prepTime: '20 Minit',
    difficulty: 'Sederhana',
    calories: '520 kcal',
    cost: 'RM 9.50',
    rating: 5.0,
    ratingCount: 310,
    image: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=800&q=80',
    description: 'Ketam segar direnah sos cili tomato pekat bersirat telur dicicah roti mantou goreng garing.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+singapore+chilli+crab+mantou',
    ingredients: [
      '1 ekor ketam (dikerat)',
      '1/2 cawan sos cili & tomato',
      '1 biji telur dipukul',
      'Roti mantou goreng'
    ],
    instructions: [
      'Tumis cili kisar, sos cili dan tomato.',
      'Masukkan ketam dan air, reneh 10 minit.',
      'Tuang telur pukul perlahan sambil dikacau bersirat.',
      'Hidang bersama mantou goreng panas.'
    ],
    tags: ['Singapura', 'Chilli Crab', 'Seafood']
  },
  {
    id: 'exp-101',
    title: 'Crepe Nutella Pisang Perancis',
    category: 'Pencuci Mulut',
    country: 'Perancis',
    prepTime: '8 Minit',
    difficulty: 'Mudah',
    calories: '310 kcal',
    cost: 'RM 4.00',
    rating: 4.9,
    ratingCount: 220,
    image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=800&q=80',
    description: 'Lempeng crepe nipis lembut disapu sos Nutella leleh & hiris pisang segar lipat segi tiga.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+french+crepe+nutella+banana',
    ingredients: [
      'Adunan crepe nipis',
      '2 sudu besar Nutella',
      '1 biji pisang hiris'
    ],
    instructions: [
      'Masak crepe nipis di kuali leper 1 minit.',
      'Sapu Nutella dan susun hiris pisang.',
      'Lipat segi tiga dan tabur gula aising.'
    ],
    tags: ['Perancis', 'Crepe', 'Nutella']
  },
  {
    id: 'exp-102',
    title: 'Beef Rendang Minang Hitam',
    category: 'Melayu',
    country: 'Malaysia',
    prepTime: '25 Minit',
    difficulty: 'Sederhana',
    calories: '590 kcal',
    cost: 'RM 8.50',
    rating: 5.0,
    ratingCount: 410,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    description: 'Rendang daging pekat hitam bersalut kerisik sangai & daun kunyit hiris tradisi Perak/Negeri Sembilan.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+rendang+daging+hitam+minang',
    ingredients: [
      '250g Daging lembu',
      '1 cawan santan pekat',
      '3 sudu besar kerisik sangai gelap',
      'Halia, serai, lengkuas & cili kisar',
      'Daun kunyit hiris halus'
    ],
    instructions: [
      'Tumis bahan kisar hingga wangi.',
      'Masukkan daging dan santan pekat.',
      'Masukkan kerisik sangai dan reneh api kecil hingga kering pekat hitam berkilat.'
    ],
    tags: ['Malaysia', 'Rendang', 'Daging', 'Melayu']
  },
  {
    id: 'exp-103',
    title: 'Suppli Di Riso Arancini Keju',
    category: 'Western',
    country: 'Itali',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '410 kcal',
    cost: 'RM 5.50',
    rating: 4.8,
    ratingCount: 130,
    image: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80',
    description: 'Bebola nasi risotto sos tomato berintikan keju mozzarella bertali cair digoreng garing panko.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+italian+arancini+rice+balls',
    ingredients: [
      '1 cawan nasi risotto tomato',
      'Keju mozzarella dadu',
      'Serbuk roti panko & telur'
    ],
    instructions: [
      'Kepal nasi risotto selitkan keju mozzarella di tengah.',
      'Salut telur dan serbuk roti panko.',
      'Goreng hingga garing keemasan.'
    ],
    tags: ['Itali', 'Arancini', 'Keju']
  },
  {
    id: 'exp-104',
    title: 'Teriyaki Salmon Rice Bowl',
    category: 'Asia',
    country: 'Jepun',
    prepTime: '12 Minit',
    difficulty: 'Mudah',
    calories: '490 kcal',
    cost: 'RM 9.00',
    rating: 5.0,
    ratingCount: 280,
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    description: 'Filet salmon dipanggang sos teriyaki manis berkilat disaji atas mangkuk nasi Jepun & rumpai laut.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+teriyaki+salmon+rice+bowl',
    ingredients: [
      '1 keping salmon Norway',
      '2 sudu besar sos teriyaki Jepun',
      '1 mangkuk nasi Jepun',
      'Biji bijan & nori hiris'
    ],
    instructions: [
      'Panggang salmon di kuali leper bersama sos teriyaki hingga memekat berkilat.',
      'Susun atas mangkuk nasi hangat.',
      'Tabur biji bijan dan nori.'
    ],
    tags: ['Jepun', 'Salmon', 'Teriyaki']
  },
  {
    id: 'exp-105',
    title: 'Macaroni Cheese Burger Double',
    category: 'Amerika',
    country: 'Amerika Syarikat',
    prepTime: '15 Minit',
    difficulty: 'Mudah',
    calories: '620 kcal',
    cost: 'RM 7.50',
    rating: 4.9,
    ratingCount: 190,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    description: 'Gabungan mantap double pati burger daging panggang, mac and cheese melimpah & roti bun brioche.',
    youtubeUrl: 'https://www.youtube.com/results?search_query=resepi+mac+and+cheese+burger',
    ingredients: [
      '2 pati burger daging panggang',
      '1/2 cawan mac and cheese pekat',
      'Roti bun brioche mentega',
      'Keju cheddar melt'
    ],
    instructions: [
      'Panggang 2 pati burger bersama keju melt.',
      'Susun pati burger di roti bun.',
      'Limpahkan mac and cheese panas di atasnya dan tutup bun.'
    ],
    tags: ['Amerika Syarikat', 'Burger', 'Mac Cheese']
  }
];
