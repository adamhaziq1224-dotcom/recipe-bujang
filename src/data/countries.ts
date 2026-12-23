export interface Country {
  id: string;
  name: string;
  flag: string;
  region: string;
  famousDish: string;
  recommendedIngredients: string[];
}

export const POPULAR_COUNTRIES: Country[] = [
  { 
    id: 'MY', 
    name: 'Malaysia', 
    flag: '🇲🇾', 
    region: 'Asia Tenggara', 
    famousDish: 'Nasi Lemak & Rendang',
    recommendedIngredients: ['Nasi / Beras', 'Santan', 'Serai', 'Cili Kisar', 'Ikan Bilis', 'Bawang Merah', 'Halia', 'Kunyit', 'Telur', 'Ayam', 'Kerisik']
  },
  { 
    id: 'TH', 
    name: 'Thailand', 
    flag: '🇹🇭', 
    region: 'Asia Tenggara', 
    famousDish: 'Tom Yum & Pad Thai',
    recommendedIngredients: ['Pes Tom Yum', 'Serai', 'Daun Limau Purut', 'Cili Padi', 'Udang', 'Sos Ikan', 'Kuey Teow', 'Jus Limau Nipis', 'Cendawan']
  },
  { 
    id: 'ID', 
    name: 'Indonesia', 
    flag: '🇮🇩', 
    region: 'Asia Tenggara', 
    famousDish: 'Nasi Goreng & Sate',
    recommendedIngredients: ['Nasi Sejuk', 'Kicap Manis Bango', 'Cili Merah', 'Ikan Bilis', 'Sate Ayam', 'Kacang Tanah', 'Bawang Merah', 'Telur Mata']
  },
  { 
    id: 'JP', 
    name: 'Jepun', 
    flag: '🇯🇵', 
    region: 'Asia Timur', 
    famousDish: 'Ramen, Sushi & Teriyaki',
    recommendedIngredients: ['Mi Ramen', 'Sos Teriyaki', 'Pes Miso', 'Minyak Bijan', 'Kicap Soya', 'Cendawan Enoki', 'Telur Rebus', 'Rumpai Laut Nori', 'Dada Ayam']
  },
  { 
    id: 'KR', 
    name: 'Korea Selatan', 
    flag: '🇰🇷', 
    region: 'Asia Timur', 
    famousDish: 'Bibimbap & Tteokbokki',
    recommendedIngredients: ['Ramen Pedas Samyang', 'Keju Cheddar', 'Gochujang', 'Sosej', 'Kimchi', 'Kek Ikan', 'Bawang Putih', 'Minyak Bijan', 'Tteokbokki']
  },
  { 
    id: 'CN', 
    name: 'China', 
    flag: '🇨🇳', 
    region: 'Asia Timur', 
    famousDish: 'Dim Sum & Peking Duck',
    recommendedIngredients: ['Kulit Wonton', 'Ayam Cincang', 'Udang', 'Minyak Bijan', 'Sos Tiram', 'Bawang Putih', 'Halia', 'Kicap Cair']
  },
  { 
    id: 'IN', 
    name: 'India', 
    flag: '🇮🇳', 
    region: 'Asia Selatan', 
    famousDish: 'Tikka Masala & Biryani',
    recommendedIngredients: ['Beras Basmathi', 'Yogurt / Dahi', 'Rempah Biryani', 'Garam Masala', 'Puri Tomato', 'Ayam', 'Halia', 'Bawang Holland']
  },
  { 
    id: 'IT', 
    name: 'Itali', 
    flag: '🇮🇹', 
    region: 'Eropah', 
    famousDish: 'Pizza & Carbonara',
    recommendedIngredients: ['Spaghetti', 'Pasta Penne', 'Keju Parmesan / Cheddar', 'Minyak Zaitun', 'Cendawan', 'Sos Tomato / Puri', 'Lada Hitam', 'Bawang Putih', 'Mayonis', 'Oregano', 'Daging Cincang']
  },
  { 
    id: 'FR', 
    name: 'Perancis', 
    flag: '🇫🇷', 
    region: 'Eropah', 
    famousDish: 'Ratatouille & Croissant',
    recommendedIngredients: ['Mentega Pure', 'Terung', 'Zucchini', 'Puri Tomato', 'Herba Thyme', 'Minyak Zaitun', 'Keju Cream', 'Bawang Putih']
  },
  { 
    id: 'MX', 
    name: 'Mexico', 
    flag: '🇲🇽', 
    region: 'Amerika', 
    famousDish: 'Tacos & Guacamole',
    recommendedIngredients: ['Tortilla Jagung', 'Daging Kisir', 'Avocado', 'Lada Benggala', 'Salsa Tomato', 'Keju Melt', 'Cumin', 'Daun Ketumbar', 'Jus Limau']
  },
  { 
    id: 'US', 
    name: 'Amerika Syarikat', 
    flag: '🇺🇸', 
    region: 'Amerika', 
    famousDish: 'Burger & Mac Cheese',
    recommendedIngredients: ['Pati Burger Daging', 'Potato Wedges / Fries', 'Keju Cheddar', 'Mayonis', 'Sos Lada Hitam', 'Roti Bun', 'Sosej', 'Makaroni']
  },
  { 
    id: 'ES', 
    name: 'Sepanyol', 
    flag: '🇪🇸', 
    region: 'Eropah', 
    famousDish: 'Paella & Tapas',
    recommendedIngredients: ['Beras Bomba / Arborio', 'Udang', 'Sotong', 'Kunyit / Saffron', 'Lada Benggala', 'Minyak Zaitun', 'Bawang Putih']
  },
  { 
    id: 'GB', 
    name: 'United Kingdom', 
    flag: '🇬🇧', 
    region: 'Eropah', 
    famousDish: 'Fish and Chips & Chicken Chop',
    recommendedIngredients: ['Filet Ikan Dory', 'Dada Ayam', 'Sos Lada Hitam', 'Kentang Wedges', 'Mentega', 'Tepung Wheat', 'Sos Tartar', 'Mayonis']
  },
  { 
    id: 'TR', 
    name: 'Turki', 
    flag: '🇹🇷', 
    region: 'Timur Tengah', 
    famousDish: 'Kebab & Baklava',
    recommendedIngredients: ['Roti Pita / Flatbread', 'Daging Hiris', 'Sumac', 'Sos Bawang Putih', 'Pistachio', 'Madu', 'Kebab Sauce', 'Kulit Filo']
  },
  { 
    id: 'VN', 
    name: 'Vietnam', 
    flag: '🇻🇳', 
    region: 'Asia Tenggara', 
    famousDish: 'Pho Ga & Banh Mi',
    recommendedIngredients: ['Mi Beras', 'Ayam Carik', 'Stok Ayam Bening', 'Bunga Lawang', 'Kayu Manis', 'Taugeh', 'Daun Selasih (Basil)', 'Roti Baguette']
  },
  { 
    id: 'PH', 
    name: 'Filipina', 
    flag: '🇵🇭', 
    region: 'Asia Tenggara', 
    famousDish: 'Chicken Adobo',
    recommendedIngredients: ['Isi Ayam', 'Kicap Pekat', 'Cuka Putih', 'Bawang Putih Tumbuk', 'Lada Hitam Biji', 'Daun Salam']
  },
  { 
    id: 'SG', 
    name: 'Singapura', 
    flag: '🇸🇬', 
    region: 'Asia Tenggara', 
    famousDish: 'Hainanese Chicken Rice',
    recommendedIngredients: ['Beras', 'Ayam Kukus', 'Minyak Bijan', 'Kicap Cair', 'Halia Tumbuk', 'Sos Cili Hainan', 'Daun Pandan']
  },
  { 
    id: 'BR', 
    name: 'Brazil', 
    flag: '🇧🇷', 
    region: 'Amerika', 
    famousDish: 'Feijoada & Churrasco',
    recommendedIngredients: ['Kacang Hitam', 'Daging Lembu Hiris', 'Sosej', 'Bawang Putih', 'Daun Salam', 'Nasi Putih']
  },
  { 
    id: 'AR', 
    name: 'Argentina', 
    flag: '🇦🇷', 
    region: 'Amerika', 
    famousDish: 'Empanadas & Asado',
    recommendedIngredients: ['Daging Cincang', 'Kulit Pastri', 'Telur Rebus', 'Cumin', 'Bawang Holland', 'Sos Chimichurri']
  },
  { 
    id: 'GR', 
    name: 'Greece', 
    flag: '🇬🇷', 
    region: 'Eropah', 
    famousDish: 'Beef Gyro & Moussaka',
    recommendedIngredients: ['Daging Lembu Panggang', 'Roti Pita', 'Greek Yogurt', 'Timun Parut', 'Oregano', 'Jus Limau', 'Tomato']
  },
  { 
    id: 'DE', 
    name: 'Jerman', 
    flag: '🇩🇪', 
    region: 'Eropah', 
    famousDish: 'Chicken Schnitzel & Bratwurst',
    recommendedIngredients: ['Dada Ayam Ketuk', 'Serbuk Roti Panko', 'Telur', 'Sosej Bratwurst', 'Mustard', 'Lemon']
  },
  { 
    id: 'PK', 
    name: 'Pakistan', 
    flag: '🇵🇰', 
    region: 'Asia Selatan', 
    famousDish: 'Chicken Karahi & Nihari',
    recommendedIngredients: ['Isi Ayam', 'Puri Tomato', 'Halia Hiris', 'Cili Hijau', 'Garam Masala', 'Minyak Sapi', 'Roti Naan']
  },
  { 
    id: 'IR', 
    name: 'Iran', 
    flag: '🇮🇷', 
    region: 'Timur Tengah', 
    famousDish: 'Chelow Kebab',
    recommendedIngredients: ['Beras Basmathi', 'Daging Cincang', 'Saffron', 'Mentega', 'Sumac', 'Tomato Panggang']
  },
  { 
    id: 'EG', 
    name: 'Mesir', 
    flag: '🇪🇬', 
    region: 'Afrika / Timur Tengah', 
    famousDish: 'Koshari & Ful Medames',
    recommendedIngredients: ['Nasi', 'Makaroni', 'Kacang Lentil Coklat', 'Bawang Goreng', 'Sos Tomato Cuka', 'Kacang Fava']
  },
  { 
    id: 'MA', 
    name: 'Maghribi', 
    flag: '🇲🇦', 
    region: 'Afrika', 
    famousDish: 'Chicken Tagine & Couscous',
    recommendedIngredients: ['Ayam', 'Ras el Hanout', 'Buah Kurma', 'Aprikot Kering', 'Zaitun Hijau', 'Lemon', 'Couscous']
  },
  { 
    id: 'LB', 
    name: 'Lubnan', 
    flag: '🇱🇧', 
    region: 'Timur Tengah', 
    famousDish: 'Shawarma & Hummus',
    recommendedIngredients: ['Kacang Kuda (Chickpeas)', 'Tahini', 'Minyak Zaitun', 'Roti Pita', 'Isi Ayam Shawarma', 'Sos Bawang Putih']
  },
  { 
    id: 'PE', 
    name: 'Peru', 
    flag: '🇵🇪', 
    region: 'Amerika', 
    famousDish: 'Ceviche Ikan',
    recommendedIngredients: ['Filet Ikan Putih Segar', 'Jus Limau Nipis', 'Cili Merah', 'Bawang Merah', 'Ketumbar', 'Ubi Keledek']
  },
  { 
    id: 'JM', 
    name: 'Jamaica', 
    flag: '🇯🇲', 
    region: 'Karibia', 
    famousDish: 'Jerk Chicken',
    recommendedIngredients: ['Ayam', 'Rempah Jerk (Allspice & Thyme)', 'Cili Scotch Bonnet', 'Nasi Kacang Merah', 'Kicap']
  },
  { 
    id: 'PT', 
    name: 'Portugal', 
    flag: '🇵🇹', 
    region: 'Eropah', 
    famousDish: 'Pastel de Nata',
    recommendedIngredients: ['Puff Pastry', 'Kuning Telur', 'Susu Segar', 'Gula', 'Serbuk Kayu Manis', 'Esen Vanila']
  },
  { 
    id: 'SE', 
    name: 'Sweden', 
    flag: '🇸🇪', 
    region: 'Eropah', 
    famousDish: 'Swedish Meatballs',
    recommendedIngredients: ['Bebola Daging', 'Mentega', 'Stok Daging Lembu', 'Krim Masak', 'Mashed Potato', 'Jem Lingonberi']
  },
  { 
    id: 'HU', 
    name: 'Hungary', 
    flag: '🇭🇺', 
    region: 'Eropah', 
    famousDish: 'Goulash Stew',
    recommendedIngredients: ['Daging Lembu Dadu', 'Paprika Manis Hungary', 'Kentang', 'Lobak Merah', 'Puri Tomato', 'Stok Daging']
  },
  { 
    id: 'PL', 
    name: 'Poland', 
    flag: '🇵🇱', 
    region: 'Eropah', 
    famousDish: 'Pierogi Dumplings',
    recommendedIngredients: ['Doh Dumpling', 'Kentang Lenyek', 'Keju Cottage/Cheddar', 'Mentega', 'Bawang Holland']
  },
  { 
    id: 'CH', 
    name: 'Switzerland', 
    flag: '🇨🇭', 
    region: 'Eropah', 
    famousDish: 'Swiss Cheese Fondue',
    recommendedIngredients: ['Keju Gruyère / Emmental', 'Stok Epal / Milk', 'Tepung Jagung', 'Bawang Putih', 'Kiub Roti Gandum']
  },
  { 
    id: 'AU', 
    name: 'Australia', 
    flag: '🇦🇺', 
    region: 'Oceania', 
    famousDish: 'Chicken Parmigiana',
    recommendedIngredients: ['Chicken Schnitzel', 'Sos Napoli Tomato', 'Keju Mozzarella', 'Kentang Fries', 'Salad']
  },
  { 
    id: 'CA', 
    name: 'Kanada', 
    flag: '🇨🇦', 
    region: 'Amerika', 
    famousDish: 'Poutine Cheese Gravy',
    recommendedIngredients: ['Kentang Fries', 'Sos Gravy Perang', 'Cheese Curds / Mozzarella', 'Lada Hitam']
  },
  { 
    id: 'BE', 
    name: 'Belgium', 
    flag: '🇧🇪', 
    region: 'Eropah', 
    famousDish: 'Belgian Waffles',
    recommendedIngredients: ['Tepung Wafel', 'Nutella / Sos Coklat', 'Strawberi / Beri', 'Ais Krim Vanila', 'Gula Aising']
  },
  { 
    id: 'AT', 
    name: 'Austria', 
    flag: '🇦🇹', 
    region: 'Eropah', 
    famousDish: 'Wiener Schnitzel',
    recommendedIngredients: ['Daging / Ayam Ketuk', 'Serbuk Roti', 'Telur', 'Tepung Wheat', 'Lemon', 'Mashed Potato']
  },
  { 
    id: 'RU', 
    name: 'Rusia', 
    flag: '🇷🇺', 
    region: 'Eropah/Asia', 
    famousDish: 'Beef Stroganoff',
    recommendedIngredients: ['Daging Lembu Hiris', 'Cendawan Butang', 'Sour Cream / Yoghurt', 'Mustard Dijon', 'Mentega', 'Pasta']
  },
  { 
    id: 'CU', 
    name: 'Cuba', 
    flag: '🇨🇺', 
    region: 'Karibia', 
    famousDish: 'Ropa Vieja',
    recommendedIngredients: ['Daging Lembu Carik', 'Sos Tomato', 'Lada Benggala', 'Bawang Holland', 'Cumin', 'Nasi Putih']
  },
  { 
    id: 'CO', 
    name: 'Colombia', 
    flag: '🇨🇴', 
    region: 'Amerika', 
    famousDish: 'Bandeja Paisa',
    recommendedIngredients: ['Nasi Putih', 'Kacang Merah', 'Daging Cincang', 'Telur Mata', 'Avocado', 'Pisang Goreng']
  },
  { 
    id: 'CL', 
    name: 'Chile', 
    flag: '🇨🇱', 
    region: 'Amerika', 
    famousDish: 'Empanadas de Pino',
    recommendedIngredients: ['Daging Cincang', 'Kulit Pastri', 'Telur Rebus', 'Buah Zaitun', 'Bawang Holland', 'Cumin']
  },
  { 
    id: 'ZA', 
    name: 'Afrika Selatan', 
    flag: '🇿🇦', 
    region: 'Afrika', 
    famousDish: 'Bobotie Berempah',
    recommendedIngredients: ['Daging Cincang', 'Serbuk Kari Manis', 'Kismis', 'Telur', 'Susu Segar', 'Daun Salam']
  },
  { 
    id: 'TN', 
    name: 'Tunisia', 
    flag: '🇹🇳', 
    region: 'Afrika', 
    famousDish: 'Shakshuka Telur',
    recommendedIngredients: ['Telur Ayam', 'Tomato Puri / Dadu', 'Bawang Holland', 'Bawang Putih', 'Paprika', 'Jintan Manis', 'Roti']
  },
  { 
    id: 'IE', 
    name: 'Ireland', 
    flag: '🇮🇪', 
    region: 'Eropah', 
    famousDish: 'Irish Stew',
    recommendedIngredients: ['Daging Lembu Dadu', 'Kentang', 'Lobak Merah', 'Stok Lembu', 'Herba Thyme', 'Bawang']
  },
  { 
    id: 'DK', 
    name: 'Denmark', 
    flag: '🇩🇰', 
    region: 'Eropah', 
    famousDish: 'Danish Cinnamon Pastry',
    recommendedIngredients: ['Puff Pastry', 'Epal Hiris', 'Gula Perang', 'Serbuk Kayu Manis', 'Kuning Telur']
  },
  { 
    id: 'NO', 
    name: 'Norway', 
    flag: '🇳🇴', 
    region: 'Eropah', 
    famousDish: 'Butter Lemon Salmon',
    recommendedIngredients: ['Filet Salmon Norway', 'Mentega', 'Jus Lemon', 'Bawang Putih', 'Herba Dill', 'Asparagus']
  },
  { 
    id: 'FI', 
    name: 'Finland', 
    flag: '🇫🇮', 
    region: 'Eropah', 
    famousDish: 'Lohikeitto Salmon Soup',
    recommendedIngredients: ['Salmon Dadu', 'Kentang Dadu', 'Krim Segar', 'Herba Dill', 'Mentega', 'Stok Ikan']
  },
  { 
    id: 'NZ', 
    name: 'New Zealand', 
    flag: '🇳🇿', 
    region: 'Oceania', 
    famousDish: 'Pavlova Fruit Cake',
    recommendedIngredients: ['Meringue Tapak', 'Whipped Cream', 'Buah Kiwi', 'Strawberi', 'Passion Fruit']
  },
  { 
    id: 'NL', 
    name: 'Belanda', 
    flag: '🇳🇱', 
    region: 'Eropah', 
    famousDish: 'Stroopwafel Karamel',
    recommendedIngredients: ['Stroopwafel Belanda', 'Kopi Panas', 'Teh O Panas', 'Karamel Wood', 'Kayu Manis']
  },
  { 
    id: 'SCT', 
    name: 'Scotland', 
    flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 
    region: 'Eropah', 
    famousDish: 'Scottish Shortbread',
    recommendedIngredients: ['Mentega Tulen', 'Gula Kaster', 'Tepung Wheat', 'Esen Vanila']
  }
];
