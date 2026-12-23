import { Language } from './translations';

export interface LocalizedRecipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  steps?: string[];
  prepTime: string;
  difficulty: string;
  cost: string;
  category: string;
  country: string;
  image: string;
  youtubeUrl?: string;
  rating?: number;
  ratingCount?: number;
  rating_count?: number;
  calories?: string;
  tags?: string[];
  cuisine_type?: string;
}

// Country translations (Malay -> English)
const COUNTRY_EN_MAP: Record<string, string> = {
  'Malaysia': 'Malaysia',
  'Thailand': 'Thailand',
  'Indonesia': 'Indonesia',
  'Jepun': 'Japan',
  'Korea': 'South Korea',
  'Korea Selatan': 'South Korea',
  'China': 'China',
  'India': 'India',
  'Vietnam': 'Vietnam',
  'Filipina': 'Philippines',
  'Singapura': 'Singapore',
  'Itali': 'Italy',
  'Perancis': 'France',
  'Sepanyol': 'Spain',
  'Jerman': 'Germany',
  'United Kingdom': 'United Kingdom',
  'Greece': 'Greece',
  'Turki': 'Turkey',
  'Saudi Arabia': 'Saudi Arabia',
  'Mesir': 'Egypt',
  'Maghribi': 'Morocco',
  'Amerika Syarikat': 'USA',
  'AS': 'USA',
  'Mexico': 'Mexico',
  'Brazil': 'Brazil',
  'Argentina': 'Argentina',
  'Peru': 'Peru',
  'Colombia': 'Colombia',
  'Kanada': 'Canada',
  'Australia': 'Australia',
  'Switzerland': 'Switzerland',
  'Belgium': 'Belgium',
  'Ireland': 'Ireland',
  'Denmark': 'Denmark',
  'Sweden': 'Sweden',
  'Norway': 'Norway',
  'Finland': 'Finland',
  'Belanda': 'Netherlands',
  'Scotland': 'Scotland',
  'Portugal': 'Portugal',
  'Hungary': 'Hungary',
  'Poland': 'Poland',
  'Afrika Selatan': 'South Africa',
  'Iran': 'Iran',
  'Pakistan': 'Pakistan',
  'Austria': 'Austria',
  'Cuba': 'Cuba',
  'Jamaica': 'Jamaica',
  'Lubnan': 'Lebanon'
};

// Category translations
const CATEGORY_EN_MAP: Record<string, string> = {
  'Western': 'Western',
  'Timur Tengah': 'Middle Eastern',
  'Asia': 'Asian',
  'Jepun': 'Japanese',
  'Korea': 'Korean',
  'Pencuci Mulut': 'Dessert',
  'Fast Food': 'Fast Food',
  'Melayu': 'Malay',
  'Umum': 'General'
};

// Extensive English translations map for ALL core titles
const RECIPE_EN_MAP: Record<string, {
  title: string;
  description: string;
  ingredients?: string[];
  instructions?: string[];
  prepTime?: string;
  difficulty?: string;
  cost?: string;
  category?: string;
  country?: string;
}> = {
  'Creamy Carbonara Pasta Bujang': {
    title: 'Bachelor Creamy Carbonara Pasta',
    description: 'Creamy carbonara pasta without expensive cooking cream! Made simply with eggs, cheese, and fresh milk. Rich, delicious, and ready in minutes.'
  },
  'Chicken Chop Sauce Lada Hitam Express': {
    title: 'Express Chicken Chop with Black Pepper Sauce',
    description: 'Enjoy restaurant-style Chicken Chop at home with rich, aromatic black pepper sauce made in just 5 minutes.'
  },
  'Spaghetti Aglio Olio Simple': {
    title: 'Simple Spaghetti Aglio e Olio',
    description: 'Classic Italian budget spaghetti. Spicy, fragrant with garlic and olive oil that stimulates the appetite.'
  },
  'Nasi Kabsah Ayam Rice Cooker': {
    title: 'Rice Cooker Chicken Kabsah Rice',
    description: 'Fragrant Arabian spiced rice cooked easily in a rice cooker with tender chicken, raisins, and cashews.'
  },
  'Chicken Shawarma Wrap Ringkas': {
    title: 'Quick Chicken Shawarma Wrap',
    description: 'Middle Eastern spiced chicken wrapped in warm pita bread with crunchy salad and garlic sauce.'
  },
  'Shakshuka Telur Berempah': {
    title: 'Spiced Eggs Shakshuka',
    description: 'Poached eggs cooked in a rich tomato sauce spiced with paprika and cumin. Delicious dipped with warm bread.'
  },
  'Nasi Goreng Bujang Karamel': {
    title: 'Caramelized Bachelor Fried Rice',
    description: 'Legendary bachelor fried rice! The secret is pouring sweet soy sauce along the edges of a hot wok for a rich caramelized aroma.'
  },
  'Ayam Masak Merah Kenduri': {
    title: 'Feast Style Sambal Chicken',
    description: 'Fried chicken coated in a thick, sweet and spicy red sambal infused with pandan leaves and lemongrass aroma.'
  },
  'Rabokki Cheese Korea': {
    title: 'Korean Cheese Rabokki',
    description: 'Spicy Korean ramen noodles combined with rice cakes and sausage, topped with melted cheddar cheese.'
  },
  'Chicken Teriyaki Rice Bowl': {
    title: 'Japanese Chicken Teriyaki Rice Bowl',
    description: 'Glazed savory-sweet chicken teriyaki served over a warm bowl of rice. Fast and satisfying.'
  },
  'Mug Cake Coklat 3 Minit': {
    title: '3-Minute Chocolate Mug Cake',
    description: 'Craving moist chocolate cake at midnight? Just mix inside a mug and microwave for 1.5 minutes!'
  },
  'Cheesy Wedges Lelehan Mayonis': {
    title: 'Cheesy Loaded Potato Wedges',
    description: 'Crispy potato wedges coated in rich warm cheese sauce and mayonnaise, fast-food style.'
  },
  'Tom Yum Goong Pedas': {
    title: 'Spicy Thai Tom Yum Goong',
    description: 'Authentic Bangkok spicy & sour prawn soup infused with lemongrass, kaffir lime leaves, and fresh bird\'s eye chillies.'
  },
  'Pad Thai Udang Express': {
    title: 'Express Prawn Pad Thai',
    description: 'Stir-fried flat rice noodles with sweet and tangy tamarind sauce, fresh prawns, and crushed roasted peanuts.'
  },
  'Nasi Goreng Kampung & Sate': {
    title: 'Village Fried Rice & Chicken Satay',
    description: 'Traditional fried rice cooked with anchovies and chillies, served alongside grilled satay skewers.'
  },
  'Beef Rendang Daging Padang': {
    title: 'Minang Style Beef Rendang',
    description: 'Rich, aromatic beef rendang slow-cooked in coconut milk, kerisik, and traditional herbs until tender.'
  },
  'Ramen Miso Cendawan & Telur': {
    title: 'Mushroom & Soft Egg Miso Ramen',
    description: 'Warm savory Japanese miso broth with ramen noodles, shiitake mushrooms, and soft-boiled egg.'
  },
  'Chicken Tikka Masala': {
    title: 'Spiced Chicken Tikka Masala',
    description: 'Grilled spiced chicken simmered in a creamy tomato, yogurt, and aromatic garam masala curry.'
  },
  'Nasi Biryani Ayam Berempah': {
    title: 'Spiced Chicken Biryani Rice',
    description: 'Flavored basmati rice cooked with raisins, cashews, and saffron layered with rich chicken biryani curry.'
  },
  'Pho Ga Sup Mi Ayam': {
    title: 'Vietnamese Pho Ga Chicken Noodle Soup',
    description: 'Rice noodles served in a clear chicken broth infused with star anise, cinnamon, and fresh basil.'
  },
  'Hainanese Chicken Rice': {
    title: 'Hainanese Chicken Rice',
    description: 'Tender poached chicken served with fragrant chicken broth rice, ginger, and spicy red chilli sauce.'
  },
  'Chicken Adobo Filipina': {
    title: 'Philippine Chicken Adobo',
    description: 'Chicken simmered in soy sauce, vinegar, crushed garlic, and black pepper, classic Manila style.'
  },
  'Dim Sum Siew Mai Express': {
    title: 'Express Chicken & Prawn Siew Mai',
    description: 'Steamed chicken and prawn dim sum wrapped in delicate wonton skins, cooked in 10 minutes.'
  },
  'Beef Gyro Pita Wrap': {
    title: 'Greek Beef Gyro Pita Wrap',
    description: 'Sliced seasoned beef wrapped in soft pita bread with tzatziki yogurt sauce and fresh salad.'
  },
  'Paella Seafood Sepanyol': {
    title: 'Spanish Seafood Paella',
    description: 'Saffron-infused Spanish rice cooked with prawns, squid, and sweet bell peppers.'
  },
  'Fish and Chips Tartar Sauce': {
    title: 'Classic Fish and Chips with Tartar Sauce',
    description: 'Crispy battered fish fillet served with golden french fries and creamy tartar sauce.'
  },
  'Ratatouille Sayur Perancis': {
    title: 'French Ratatouille Vegetable Stew',
    description: 'Arranged slices of eggplant, zucchini, and tomatoes baked in a fragrant herb tomato sauce.'
  },
  'Beef Stroganoff Berkrim': {
    title: 'Creamy Beef Stroganoff',
    description: 'Sliced beef and mushrooms in a rich sour cream sauce served over egg noodles.'
  },
  'Swedish Meatballs Gravy': {
    title: 'Swedish Meatballs with Brown Gravy',
    description: 'Tender meatballs smothered in rich Swedish brown gravy, served with creamy mashed potatoes.'
  },
  'Chicken Schnitzel Crispy': {
    title: 'Crispy Bavarian Chicken Schnitzel',
    description: 'Thin chicken breast coated in crunchy panko breadcrumbs and pan-fried golden brown.'
  },
  'Goulash Daging Lembu Hungary': {
    title: 'Hungarian Beef Goulash',
    description: 'Rich stewed beef, potato, and sweet paprika soup, classic Budapest comfort food.'
  },
  'Pierogi Dumplings Keju & Kentang': {
    title: 'Potato & Cheese Pierogi Dumplings',
    description: 'Soft dumplings stuffed with mashed potato and cheese, served with crispy fried butter onions.'
  },
  'Tacos Carne Asada Mexico': {
    title: 'Mexican Carne Asada Beef Tacos',
    description: 'Grilled marinated beef served in warm corn tortillas with salsa and cilantro.'
  },
  'Guacamole Fresh & Tortilla Chips': {
    title: 'Fresh Guacamole & Tortilla Chips',
    description: 'Mashed fresh avocado mixed with lime juice, tomato, and served with crispy tortilla chips.'
  },
  'Cheeseburger Klasik Juicy': {
    title: 'Juicy Classic Cheeseburger',
    description: 'Beef patty topped with melted cheddar cheese, fresh lettuce, and burger sauce in a toasted bun.'
  },
  'Mac and Cheese Berkrim': {
    title: 'Creamy Baked Macaroni and Cheese',
    description: 'Elbow macaroni smothered in rich, golden melted cheddar cheese sauce.'
  },
  'Feijoada Daging & Kacang Hitam': {
    title: 'Brazilian Feijoada Black Bean & Beef Stew',
    description: 'Traditional Rio de Janeiro slow-cooked black bean and beef stew served with rice.'
  },
  'Empanadas Daging Panggang': {
    title: 'Baked Beef Empanadas',
    description: 'Crispy baked pastry stuffed with seasoned minced beef, boiled egg, and olives.'
  },
  'Ceviche Ikan Segar Lemon': {
    title: 'Fresh Lemon Fish Ceviche',
    description: 'Fresh fish cured in lime juice with fresh chillies, red onion, and cilantro.'
  },
  'Jerk Chicken Pedas Berempah': {
    title: 'Caribbean Spiced Jerk Chicken',
    description: 'Grilled chicken marinated in fiery Jamaican jerk spice blend.'
  },
  'Doner Kebab Daging Turki': {
    title: 'Turkish Beef Doner Kebab',
    description: 'Thinly sliced roasted beef served in pita bread with garlic sauce and fresh salad.'
  },
  'Baklava Kacang Fistik': {
    title: 'Pistachio Baklava Dessert',
    description: 'Flaky phyllo pastry layered with chopped pistachios and soaked in sweet honey syrup.'
  },
  'Koshari Mesir Rice & Pasta': {
    title: 'Egyptian Koshari Rice & Pasta',
    description: 'Egyptian mix of rice, lentils, macaroni, and crispy fried onions topped with spiced tomato sauce.'
  },
  'Chicken Tagine Kurma & Zaitun': {
    title: 'Moroccan Chicken Tagine with Dates & Olives',
    description: 'Chicken slow-cooked in a clay tagine with dates, dried apricots, olives, and saffron.'
  },
  'Hummus Bawang Putih & Pita': {
    title: 'Garlic Hummus & Warm Pita',
    description: 'Creamy chickpea dip blended with tahini, garlic, olive oil, and lemon juice.'
  },
  'Swiss Cheese Fondue Roti': {
    title: 'Swiss Gruyère Cheese Fondue',
    description: 'Melted hot Gruyère cheese served with bread cubes for dipping.'
  },
  'Chicken Parmigiana Crispy': {
    title: 'Crispy Chicken Parmigiana',
    description: 'Breaded chicken breast topped with napoli tomato sauce and melted mozzarella cheese.'
  },
  'Poutine Cheese Gravy': {
    title: 'Canadian Poutine Fries with Gravy & Cheese',
    description: 'Crispy fries topped with rich brown gravy and melted cheese curds.'
  },
  'Belgian Waffle Coklat & Beri': {
    title: 'Belgian Waffle with Chocolate & Berries',
    description: 'Fluffy waffle topped with melted chocolate sauce, fresh berries, and vanilla ice cream.'
  },
  'Ropa Vieja Daging Carik': {
    title: 'Cuban Shredded Beef Ropa Vieja',
    description: 'Tender shredded beef simmered in tomato sauce, bell peppers, and cumin.'
  },
  'Irish Beef & Potato Stew': {
    title: 'Irish Beef & Potato Stew',
    description: 'Rich Irish stew packed with tender beef, potatoes, carrots, and fresh thyme.'
  },
  'Danish Apple Cinnamon Pastry': {
    title: 'Danish Apple Cinnamon Pastry',
    description: 'Flaky Danish pastry filled with sweet spiced cinnamon apple slices.'
  },
  'Butter Lemon Salmon Panggang': {
    title: 'Grilled Lemon Butter Salmon',
    description: 'Fresh Norwegian salmon fillet grilled with garlic lemon butter sauce and herbs.'
  },
  'Lohikeitto Sup Salmon Berkrim': {
    title: 'Lohikeitto Finnish Creamy Salmon Soup',
    description: 'Traditional Finnish creamy salmon soup with potatoes and fresh dill.'
  },
  'Pavlova Buah-Buahan Segar': {
    title: 'Fresh Fruit Pavlova',
    description: 'Crispy meringue shell filled with whipped cream and fresh kiwi, berries, and passion fruit.'
  },
  'Stroopwafel Karamel Panas': {
    title: 'Hot Caramel Stroopwafel',
    description: 'Dutch waffle filled with warm gooey caramel syrup.'
  },
  'Scottish Shortbread Mentega': {
    title: 'Scottish Butter Shortbread',
    description: 'Crumbly, buttery traditional Scottish shortbread biscuits.'
  },
  'Bandeja Paisa Rice & Egg': {
    title: 'Colombian Bandeja Paisa Platter',
    description: 'Traditional platter of rice, beans, minced beef, fried egg, plantain, and avocado.'
  },
  'Bobotie Rempah Daging Cincang': {
    title: 'South African Bobotie Spiced Meat Bake',
    description: 'Spiced minced meat bake topped with egg custard, baked golden brown.'
  },
  'Pastel de Nata Tart Telur': {
    title: 'Portuguese Egg Tart Pastel de Nata',
    description: 'Crispy puff pastry tart filled with sweet caramelized egg custard.'
  },
  'Nasi Lemak Sambal Sotong': {
    title: 'Nasi Lemak with Squid Sambal',
    description: 'Fragrant coconut rice infused with pandan leaves, served with sweet & spicy squid sambal, boiled egg, fresh cucumber, and crispy anchovies.'
  },
  'Laksa Sarawak Berkrim': {
    title: 'Creamy Sarawak Laksa',
    description: 'Rice vermicelli in aromatic Sarawak laksa broth, thick coconut milk, fresh prawns, shredded chicken, and sliced omelette.'
  },
  'Pizza Margherita Keju Leleh': {
    title: 'Margherita Pizza with Melted Cheese',
    description: 'Thin crispy pizza crust topped with tomato sauce, fresh basil, and melted mozzarella cheese.'
  },
  'Spaghetti Bolognese Daging Cincang': {
    title: 'Spaghetti Beef Bolognese',
    description: 'Spaghetti tossed in rich tomato minced beef sauce and parmesan cheese.'
  },
  'Lasagna Daging Berkeju': {
    title: 'Cheesy Beef Lasagna',
    description: 'Layers of pasta sheets, beef bolognese sauce, bechamel sauce, and baked mozzarella cheese.'
  },
  'Katsu Curry Rice Jepun': {
    title: 'Japanese Chicken Katsu Curry Rice',
    description: 'Crispy panko-crusted chicken cutlet served with thick Japanese curry sauce and rice.'
  },
  'Takoyaki Sotong Jepun': {
    title: 'Japanese Octopus Takoyaki',
    description: 'Crispy outer and soft inner octopus balls topped with savory takoyaki sauce, mayo, and bonito flakes.'
  },
  'Bibimbap Nasi Campur Korea': {
    title: 'Korean Bibimbap Rice Bowl',
    description: 'Colorful Korean mixed rice bowl with sautéed vegetables, fried egg, and sweet-spicy Gochujang sauce.'
  },
  'Tteokbokki Pedas Cheese': {
    title: 'Spicy Cheese Tteokbokki',
    description: 'Chewy Korean rice cakes simmered in sweet spicy Gochujang sauce topped with melted mozzarella cheese.'
  },
  'Massaman Curry Daging Lembu': {
    title: 'Thai Massaman Beef Curry',
    description: 'Rich Massaman beef curry simmered with coconut milk, potatoes, peanuts, and aromatic spices.'
  },
  'Mango Sticky Rice Pulut Mangga': {
    title: 'Thai Mango Sticky Rice',
    description: 'Sweet coconut sticky rice served with fresh ripe yellow mango slices and coconut cream.'
  },
  'Ayam Bakar Taliwang Pedas': {
    title: 'Spicy Lombok Taliwang Grilled Chicken',
    description: 'Smoky grilled chicken marinated in Lombok chilli paste, shrimp paste, and spices.'
  },
  'Soto Ayam Madura Kuah Kuning': {
    title: 'Madura Yellow Chicken Soup Soto',
    description: 'Aromatic turmeric chicken soup served with glass noodles, shredded chicken, and koya powder.'
  },
  'Dim Sum Hakau Udang Transparan': {
    title: 'Crystal Prawn Hakau Dim Sum',
    description: 'Translucent steamed dumplings stuffed with whole juicy prawns.'
  },
  'Chow Mein Mi Goreng Cendawan': {
    title: 'Mushroom Stir-Fried Chow Mein',
    description: 'Stir-fried egg noodles with shiitake mushrooms, crunchy cabbage, and soy sauce.'
  },
  'Butter Chicken Masala': {
    title: 'Indian Butter Chicken Masala',
    description: 'Tender chicken marinated in yogurt simmered in a silky, buttery tomato sauce.'
  },
  'Garlic Butter Naan & Hummus': {
    title: 'Garlic Butter Naan with Hummus',
    description: 'Fluffy oven-baked garlic butter naan bread served with creamy hummus.'
  },
  'Beef Enchiladas Keju Melt': {
    title: 'Cheesy Melt Beef Enchiladas',
    description: 'Corn tortillas stuffed with seasoned beef, rolled, and baked under rich enchilada sauce and cheese.'
  },
  'Quesadilla Daging & Keju': {
    title: 'Beef & Cheese Quesadilla',
    description: 'Toasted tortilla filled with melted cheese, seasoned beef, and salsa.'
  },
  'Buffalo Chicken Wings Pedas': {
    title: 'Spicy Buffalo Chicken Wings',
    description: 'Crispy fried chicken wings tossed in spicy, buttery Buffalo sauce.'
  },
  'Philly Cheesesteak Sandwich': {
    title: 'Philly Cheesesteak Sandwich',
    description: 'Sautéed sliced beef and onions topped with melted cheese in a toasted hoagie roll.'
  },
  'French Onion Soup Keju Bakar': {
    title: 'French Baked Onion Soup',
    description: 'Caramelized onion soup topped with toasted bread and melted Gruyère cheese.'
  },
  'Croissant Mentega & Coklat Nutella': {
    title: 'Nutella Butter Croissant',
    description: 'Flaky, buttery French croissant filled with rich Nutella chocolate spread.'
  },
  'Shepherd Pie Daging & Potato': {
    title: 'Classic Beef Shepherd\'s Pie',
    description: 'Savory minced beef with carrots and peas topped with fluffy golden baked mashed potatoes.'
  },
  'Kebab Lamb Shish Berempah': {
    title: 'Spiced Lamb Shish Kebab',
    description: 'Grilled skewers of marinated spiced lamb served with pita and garlic sauce.'
  },
  'Banh Mi Sandwich Daging Vietnam': {
    title: 'Vietnamese Beef Banh Mi Sandwich',
    description: 'Crispy baguette filled with seasoned beef, pickled carrots, cucumber, and cilantro.'
  },
  'Churros Coklat Leleh': {
    title: 'Crispy Churros with Melted Chocolate',
    description: 'Spanish fried dough dusted with cinnamon sugar, served with warm chocolate dipping sauce.'
  },
  'Chicken Karahi Berempah': {
    title: 'Pakistani Spiced Chicken Karahi',
    description: 'Chicken cooked in a wok with fresh tomatoes, ginger, green chillies, and aromatic spices.'
  },
  'Chelow Kebab Daging Saffron': {
    title: 'Persian Saffron Chelow Kebab',
    description: 'Grilled seasoned beef kebab served with saffron rice and grilled tomato.'
  },
  'Schnitzel Wiener Daging Rangup': {
    title: 'Austrian Wiener Schnitzel',
    description: 'Crispy breaded veal/beef cutlet fried golden brown, served with lemon wedge.'
  },
  'Mee Rebus Johor Daging & Telur': {
    title: 'Johor Beef & Egg Mee Rebus',
    description: 'Yellow noodles in thick, sweet and savory sweet potato gravy topped with beef and boiled egg.'
  },
  'Ayam Percik Kelantan Rice': {
    title: 'Kelantan Ayam Percik with Rice',
    description: 'Charcoal-grilled chicken drenched in rich coconut, lemongrass, and ginger gravy.'
  },
  'Sup Tulang Merah Singapore': {
    title: 'Singapore Red Mutton Bone Soup',
    description: 'Mutton marrow bones simmered in sweet spicy red tomato gravy, eaten with French bread.'
  },
  'Chicken Karahi Tikka': {
    title: 'Chicken Karahi Tikka Curry',
    description: 'Spiced chicken tikka pieces cooked in a rich, tomato ginger karahi sauce.'
  },
  'Couscous Ayam & Sayuran Maghribi': {
    title: 'Moroccan Chicken & Vegetable Couscous',
    description: 'Steamed fluffy couscous topped with spiced chicken, chickpeas, and stewed vegetables.'
  },
  'Pavlova Strawberry Vanilla': {
    title: 'Vanilla Strawberry Pavlova',
    description: 'Crispy meringue topped with whipped vanilla cream and fresh sweet strawberries.'
  },
  'Tacos Al Pastor Nenas': {
    title: 'Tacos Al Pastor with Pineapple',
    description: 'Marinated pork/beef tacos served with charred pineapple, onion, and cilantro.'
  },
  'Gyoza Ayam Panggang Kuali': {
    title: 'Pan-Seared Chicken Gyoza',
    description: 'Japanese chicken & cabbage dumplings crispy on the bottom and steamed tender on top.'
  },
  'Croque Monsieur Sandwich Keju': {
    title: 'French Croque Monsieur Cheese Sandwich',
    description: 'Baked ham/beef sandwich layered with creamy bechamel sauce and melted Gruyère cheese.'
  },
  'Chilli Crab Singapore': {
    title: 'Singapore Famous Chilli Crab',
    description: 'Whole crab tossed in sweet, savory, and spicy egg ribbon tomato chilli sauce.'
  },
  'Crepe Nutella Pisang Perancis': {
    title: 'French Nutella Banana Crepe',
    description: 'Delicate French crepe folded with sliced banana and warm Nutella chocolate spread.'
  },
  'Beef Rendang Minang Hitam': {
    title: 'Dark Minang Beef Rendang',
    description: 'Deep black beef rendang coated in toasted coconut kerisik and sliced turmeric leaves.'
  },
  'Suppli Di Riso Arancini Keju': {
    title: 'Italian Cheesy Rice Suppli / Arancini',
    description: 'Crispy Italian risotto rice balls stuffed with melting mozzarella cheese.'
  },
  'Teriyaki Salmon Rice Bowl': {
    title: 'Teriyaki Salmon Rice Bowl',
    description: 'Pan-seared fresh salmon fillet in sweet soy teriyaki glaze over warm rice.'
  },
  'Macaroni Cheese Burger Double': {
    title: 'Double Mac & Cheese Burger',
    description: 'Juicy beef patty topped with double creamy mac and cheese in a toasted bun.'
  }
};

// Comprehensive word & phrase replacements for fallback translation
const MS_TO_EN_DICTIONARY: [RegExp, string][] = [
  // Titles / Dish Nouns
  [/\bNasi Fry\b/gi, 'Fried Rice'],
  [/\bNasi Goreng\b/gi, 'Fried Rice'],
  [/\bNasi Kabsah\b/gi, 'Kabsah Rice'],
  [/\bNasi Biryani\b/gi, 'Biryani Rice'],
  [/\bNasi Lemak\b/gi, 'Nasi Lemak Rice'],
  [/\bNasi Campur\b/gi, 'Mixed Rice Bowl'],
  [/\bNasi\b/gi, 'Rice'],
  [/\bAyam Masak Merah\b/gi, 'Sambal Chicken'],
  [/\bAyam Bakar\b/gi, 'Grilled Chicken'],
  [/\bAyam Percik\b/gi, 'Percik Grilled Chicken'],
  [/\bAyam Goreng\b/gi, 'Fried Chicken'],
  [/\bAyam\b/gi, 'Chicken'],
  [/\bDaging Lembu\b/gi, 'Beef'],
  [/\bDaging Cincang\b/gi, 'Minced Beef'],
  [/\bDaging Carik\b/gi, 'Shredded Beef'],
  [/\bDaging\b/gi, 'Beef'],
  [/\bIkan Bakar\b/gi, 'Grilled Fish'],
  [/\bIkan\b/gi, 'Fish'],
  [/\bUdang\b/gi, 'Prawns'],
  [/\bSotong\b/gi, 'Squid'],
  [/\bMi Goreng\b/gi, 'Stir-Fried Noodles'],
  [/\bMi\b/gi, 'Noodles'],
  [/\bMee\b/gi, 'Noodles'],
  [/\bSup\b/gi, 'Soup'],
  [/\bSayur-Sayuran\b/gi, 'Vegetables'],
  [/\bSayuran\b/gi, 'Vegetables'],
  [/\bSayur\b/gi, 'Vegetables'],
  [/\bKetam\b/gi, 'Crab'],

  // Quantities & Measures
  [/\b2 cawan beras\b/gi, '2 cups rice'],
  [/\b1.5 cawan\b/gi, '1.5 cups'],
  [/\b1 cawan\b/gi, '1 cup'],
  [/\b2 cawan\b/gi, '2 cups'],
  [/\b1\/2 cawan\b/gi, '1/2 cup'],
  [/\b3 sudu besar\b/gi, '3 tbsp'],
  [/\b2 sudu besar\b/gi, '2 tbsp'],
  [/\b1 sudu besar\b/gi, '1 tbsp'],
  [/\b1.5 sudu besar\b/gi, '1.5 tbsp'],
  [/\b1 sudu kecil\b/gi, '1 tsp'],
  [/\b1\/2 sudu kecil\b/gi, '1/2 tsp'],
  [/\b2 ulas\b/gi, '2 cloves'],
  [/\b3 ulas\b/gi, '3 cloves'],
  [/\b4 ulas\b/gi, '4 cloves'],
  [/\b1 biji\b/gi, '1 whole'],
  [/\b2 biji\b/gi, '2 whole'],
  [/\b3 biji\b/gi, '3 whole'],
  [/\b2 keping\b/gi, '2 slices'],
  [/\b1 keping\b/gi, '1 slice'],
  [/\bsecubit\b/gi, 'a pinch of'],
  [/\bsecukup rasa\b/gi, 'to taste'],

  // Ingredients
  [/\bbawang putih\b/gi, 'garlic'],
  [/\bbawang holland\b/gi, 'yellow onion'],
  [/\bbawang merah\b/gi, 'shallot'],
  [/\bcili padi\b/gi, "bird's eye chilli"],
  [/\bcili kisar\b/gi, 'chilli paste'],
  [/\bdaging hiris\b/gi, 'sliced beef'],
  [/\bisi ayam\b/gi, 'chicken fillet'],
  [/\bpaha ayam\b/gi, 'chicken thigh'],
  [/\bdada ayam\b/gi, 'chicken breast'],
  [/\bsantan\b/gi, 'coconut milk'],
  [/\bdaun pandan\b/gi, 'pandan leaf'],
  [/\btelur rebus\b/gi, 'boiled egg'],
  [/\btelur mata\b/gi, 'sunny-side-up egg'],
  [/\btelur\b/gi, 'egg'],
  [/\bikan bilis\b/gi, 'anchovies'],
  [/\bkacang tanah\b/gi, 'peanuts'],
  [/\bminyak zaitun\b/gi, 'olive oil'],
  [/\bminyak sapi\b/gi, 'ghee'],
  [/\bminyak masak\b/gi, 'cooking oil'],
  [/\bsos tiram\b/gi, 'oyster sauce'],
  [/\bsos lada hitam\b/gi, 'black pepper sauce'],
  [/\bsos cili\b/gi, 'chilli sauce'],
  [/\bkicap manis\b/gi, 'sweet soy sauce'],
  [/\bkicap cair\b/gi, 'light soy sauce'],
  [/\bkicap\b/gi, 'soy sauce'],
  [/\bgaram\b/gi, 'salt'],
  [/\bgula\b/gi, 'sugar'],
  [/\blada sulah\b/gi, 'white pepper'],
  [/\blada hitam\b/gi, 'black pepper'],
  [/\bkeju\b/gi, 'cheese'],
  [/\bmentega\b/gi, 'butter'],
  [/\bsusu segar\b/gi, 'fresh milk'],
  [/\bsegar\b/gi, 'fresh'],
  [/\bsejuk beku\b/gi, 'frozen'],
  [/\bdihiris nipis\b/gi, 'thinly sliced'],
  [/\bdihiris\b/gi, 'sliced'],
  [/\bdidadu\b/gi, 'diced'],
  [/\bdicincang\b/gi, 'minced'],
  [/\bdiketuk\b/gi, 'bruised'],
  [/\bditanak\b/gi, 'cooked'],

  // Adjectives & Cooking Methods
  [/\bRebus\b/gi, 'Boil'],
  [/\brebus\b/gi, 'boil'],
  [/\bTumis\b/gi, 'Sauté'],
  [/\btumis\b/gi, 'sauté'],
  [/\bGoreng\b/gi, 'Fry'],
  [/\bgoreng\b/gi, 'fry'],
  [/\bPanggang\b/gi, 'Grill'],
  [/\bpanggang\b/gi, 'grill'],
  [/\bBakar\b/gi, 'Bake'],
  [/\bbakar\b/gi, 'bake'],
  [/\bPerap\b/gi, 'Marinate'],
  [/\bperap\b/gi, 'marinate'],
  [/\bMasukkan\b/gi, 'Add'],
  [/\bmasukkan\b/gi, 'add'],
  [/\bTuang\b/gi, 'Pour'],
  [/\btuang\b/gi, 'pour'],
  [/\bTuangkan\b/gi, 'Pour'],
  [/\btuangkan\b/gi, 'pour'],
  [/\bGaul rata\b/gi, 'Mix well'],
  [/\bgaul rata\b/gi, 'mix well'],
  [/\bGaul\b/gi, 'Mix'],
  [/\bgaul\b/gi, 'mix'],
  [/\bPukul\b/gi, 'Whisk'],
  [/\bpukul\b/gi, 'whisk'],
  [/\bTabur\b/gi, 'Sprinkle'],
  [/\btabur\b/gi, 'sprinkle'],
  [/\bTaburkan\b/gi, 'Sprinkle'],
  [/\btaburkan\b/gi, 'sprinkle'],
  [/\bPanaskan\b/gi, 'Heat'],
  [/\bpanaskan\b/gi, 'heat'],
  [/\bCairkan\b/gi, 'Melt'],
  [/\bcairkan\b/gi, 'melt'],
  [/\bHidangkan\b/gi, 'Serve'],
  [/\bhidangkan\b/gi, 'serve'],
  [/\bHidang\b/gi, 'Serve'],
  [/\bhidang\b/gi, 'serve'],
  [/\bTutup api\b/gi, 'Turn off heat'],
  [/\btutup api\b/gi, 'turn off heat'],
  [/\bDidihkan\b/gi, 'Bring to boil'],
  [/\bdidihkan\b/gi, 'bring to boil'],

  // Phrases & Descriptors
  [/\bsehingga al dente\b/gi, 'until al dente'],
  [/\bsehingga pecah minyak\b/gi, 'until oil separates'],
  [/\bsehingga keperangan\b/gi, 'until golden brown'],
  [/\bsehingga garing\b/gi, 'until crispy'],
  [/\bsehingga wangi\b/gi, 'until fragrant'],
  [/\bsehingga harum\b/gi, 'until fragrant'],
  [/\bsehingga masak\b/gi, 'until cooked through'],
  [/\bsehingga pekat\b/gi, 'until thickened'],
  [/\bdalam kuali\b/gi, 'in a skillet'],
  [/\bdalam periuk\b/gi, 'in a pot'],
  [/\bpanas-panas\b/gi, 'hot'],
  [/\bbersama\b/gi, 'with'],
  [/\bdengan\b/gi, 'with'],
  [/\bminit\b/gi, 'mins'],
  [/\bMudah\b/gi, 'Easy'],
  [/\bSederhana\b/gi, 'Medium'],
  [/\bSukar\b/gi, 'Hard'],
  [/\bBerkrim\b/gi, 'Creamy'],
  [/\bRangup\b/gi, 'Crispy'],
  [/\bGaring\b/gi, 'Crispy'],
  [/\bLelehan\b/gi, 'Melted'],
  [/\bMeleleh\b/gi, 'Melted'],
  [/\bLeleh\b/gi, 'Melted'],
  [/\bPedas\b/gi, 'Spicy'],
  [/\bBerempah\b/gi, 'Spiced'],
  [/\bBujang\b/gi, 'Bachelor Style'],
  [/\bRingkas\b/gi, 'Express'],
  [/\bKenduri\b/gi, 'Feast Style'],
  [/\bKaramel\b/gi, 'Caramelized'],
  [/\bSepanyol\b/gi, 'Spanish'],
  [/\bPerancis\b/gi, 'French'],
  [/\bJepun\b/gi, 'Japanese'],
  [/\bKorea\b/gi, 'Korean'],
  [/\bMaghribi\b/gi, 'Moroccan'],
  [/\bFilipina\b/gi, 'Filipino'],
  [/\bTurki\b/gi, 'Turkish'],
  [/\bMesir\b/gi, 'Egyptian']
];

// Clean Malay output filters (Removing Indonesian dialects and mixed language)
const INDO_TO_MS_CLEANUP: [RegExp, string][] = [
  [/\bNasi Fry Kampung\b/gi, 'Nasi Goreng Kampung'],
  [/\bKuey Teow Fry\b/gi, 'Kuey Teow Goreng'],
  [/\bbeef hiris\b/gi, 'daging hiris'],
  [/\bHeat roti pita\b/gi, 'Panaskan roti pita'],
  [/\bresep\b/gi, 'resepi'],
  [/\bbumbu\b/gi, 'rempah ratus'],
  [/\bgorengan\b/gi, 'hidangan goreng'],
  [/\bsajikan\b/gi, 'hidangkan'],
  [/\bminyak goreng\b/gi, 'minyak masak'],
  [/\bbawang bombay\b/gi, 'bawang holland'],
  [/\bcabe\b/gi, 'cili'],
  [/\bcabai\b/gi, 'cili'],
  [/\bsaus\b/gi, 'sos'],
  [/\bkecap\b/gi, 'kicap'],
  [/\btelur ceplok\b/gi, 'telur mata'],
  [/\bdiorang\b/gi, 'dimasak'],
  [/\bsehingga kecokelatan\b/gi, 'sehingga keperangan']
];

export function getFoodImageUrl(searchQuery?: string, title?: string): string {
  const queryStr = (searchQuery || title || '').toLowerCase();

  if (queryStr.includes('tom yum') || queryStr.includes('tomyam') || queryStr.includes('soup') || queryStr.includes('sup')) {
    return 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('pasta') || queryStr.includes('spaghetti') || queryStr.includes('carbonara') || queryStr.includes('macaroni')) {
    return 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('rice') || queryStr.includes('nasi') || queryStr.includes('biryani') || queryStr.includes('fried rice')) {
    return 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('chicken') || queryStr.includes('ayam') || queryStr.includes('chop')) {
    return 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('noodle') || queryStr.includes('mi ') || queryStr.includes('mee') || queryStr.includes('ramen') || queryStr.includes('kuey teow')) {
    return 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('burger') || queryStr.includes('sandwich') || queryStr.includes('wrap')) {
    return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('salad')) {
    return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('pizza')) {
    return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80';
  }
  if (queryStr.includes('dessert') || queryStr.includes('cake') || queryStr.includes('sweet') || queryStr.includes('pencuci mulut')) {
    return 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80';
  }

  return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
}

function translateTextToEn(text: string): string {
  if (!text) return '';
  let result = text;
  for (const [pattern, replacement] of MS_TO_EN_DICTIONARY) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

function cleanMalayText(text: string): string {
  if (!text) return '';
  let result = text;
  for (const [pattern, replacement] of INDO_TO_MS_CLEANUP) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

// Regex to check if text contains common untranslated Malay title/description keywords
const MALAY_KEYWORD_REGEX = /\b(Ayam|Nasi|Masak|Goreng|Daging|Ikan|Sayur|Udang|Sotong|Pedas|Mee|Sup|Garing|Coklat|Panggang|Kuah|Telur|Ketam|Santan|Berempah|Pencuci|Bujang|Kenduri|Berkrim|Lelehan|Karamel|Resepi)\b/i;

export function getLocalizedRecipe(recipe: any, lang: Language): LocalizedRecipe {
  if (!recipe) {
    return {
      id: '',
      title: '',
      description: '',
      ingredients: [],
      instructions: [],
      prepTime: '',
      difficulty: '',
      cost: '',
      category: '',
      country: '',
      image: ''
    };
  }

  const rawTitle = (recipe.title || '').trim();
  const titleMs = (recipe.title_ms || '').trim();

  // Helper parser for array or json string fields
  const parseList = (val: any) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return String(val).split(','); }
  };

  // 1. Handle ENGLISH MODE
  if (lang === 'en') {
    // Check 1: Direct match in hardcoded English dictionary (Highest priority)
    if (RECIPE_EN_MAP[rawTitle] || RECIPE_EN_MAP[titleMs]) {
      const map = RECIPE_EN_MAP[rawTitle] || RECIPE_EN_MAP[titleMs];
      
      const rawIngs = parseList(recipe.ingredients_en || recipe.ingredients);
      const rawSteps = parseList(recipe.instructions_en || recipe.instructions || recipe.steps);

      return {
        ...recipe,
        title: map.title,
        description: map.description || translateTextToEn(recipe.description),
        ingredients: map.ingredients || rawIngs.map((ing: string) => translateTextToEn(ing)),
        instructions: map.instructions || rawSteps.map((step: string) => translateTextToEn(step)),
        prepTime: map.prepTime || (recipe.prepTime || '').replace(/Minit/gi, 'Mins'),
        difficulty: map.difficulty || (recipe.difficulty === 'Mudah' ? 'Easy' : (recipe.difficulty === 'Sederhana' ? 'Medium' : 'Hard')),
        cost: map.cost || recipe.cost,
        country: COUNTRY_EN_MAP[recipe.country] || recipe.country,
        category: CATEGORY_EN_MAP[recipe.category] || recipe.category
      };
    }

    // Check 2: Pre-existing title_en from database if valid and not containing Malay keywords
    if (recipe.title_en && !MALAY_KEYWORD_REGEX.test(recipe.title_en)) {
      return {
        ...recipe,
        title: recipe.title_en,
        description: translateTextToEn(recipe.description_en || recipe.description),
        ingredients: parseList(recipe.ingredients_en || recipe.ingredients).map((ing: string) => translateTextToEn(ing)),
        instructions: parseList(recipe.instructions_en || recipe.instructions || recipe.steps).map((step: string) => translateTextToEn(step)),
        country: recipe.country_en || COUNTRY_EN_MAP[recipe.country] || recipe.country,
        category: recipe.category_en || CATEGORY_EN_MAP[recipe.category] || recipe.category,
        prepTime: recipe.prepTime_en || (recipe.prepTime || '').replace(/Minit/gi, 'Mins'),
        difficulty: recipe.difficulty_en || (recipe.difficulty === 'Mudah' ? 'Easy' : (recipe.difficulty === 'Sederhana' ? 'Medium' : 'Hard'))
      };
    }

    // Check 3: Dynamic translation fallback
    const rawIngs = parseList(recipe.ingredients);
    const rawSteps = parseList(recipe.instructions || recipe.steps);

    const translatedIngs = rawIngs.map((ing: string) => translateTextToEn(ing));
    const translatedSteps = rawSteps.map((step: string) => translateTextToEn(step));
    const translatedTitle = translateTextToEn(rawTitle);
    const translatedDesc = translateTextToEn(recipe.description);

    return {
      ...recipe,
      title: translatedTitle,
      description: translatedDesc,
      ingredients: translatedIngs,
      instructions: translatedSteps,
      prepTime: (recipe.prepTime || '').replace(/Minit/gi, 'Mins'),
      difficulty: recipe.difficulty === 'Mudah' ? 'Easy' : (recipe.difficulty === 'Sederhana' ? 'Medium' : (recipe.difficulty === 'Sukar' ? 'Hard' : (recipe.difficulty || 'Easy'))),
      country: COUNTRY_EN_MAP[recipe.country] || recipe.country,
      category: CATEGORY_EN_MAP[recipe.category] || recipe.category
    };
  }

  // 2. Handle MALAY MODE
  if (recipe.title_ms) {
    return {
      ...recipe,
      title: cleanMalayText(recipe.title_ms),
      description: cleanMalayText(recipe.description_ms || recipe.description),
      ingredients: parseList(recipe.ingredients_ms || recipe.ingredients).map(cleanMalayText),
      instructions: parseList(recipe.instructions_ms || recipe.instructions || recipe.steps).map(cleanMalayText),
      country: recipe.country_ms || recipe.country,
      category: recipe.category_ms || recipe.category,
      prepTime: recipe.prepTime_ms || (recipe.prepTime || '').replace(/Mins/gi, 'Minit'),
      difficulty: recipe.difficulty_ms || (recipe.difficulty === 'Easy' ? 'Mudah' : (recipe.difficulty === 'Medium' ? 'Sederhana' : (recipe.difficulty === 'Hard' ? 'Sukar' : recipe.difficulty)))
    };
  }

  const rawIngs = parseList(recipe.ingredients);
  const rawSteps = parseList(recipe.instructions || recipe.steps);

  const localizedIngs = rawIngs.map((ing: string) => cleanMalayText(ing));
  const localizedSteps = rawSteps.map((step: string) => cleanMalayText(step));
  const localizedTitle = cleanMalayText(rawTitle);
  const localizedDesc = cleanMalayText(recipe.description);

  return {
    ...recipe,
    title: localizedTitle,
    description: localizedDesc,
    ingredients: localizedIngs,
    instructions: localizedSteps,
    prepTime: (recipe.prepTime || '').replace(/Mins/gi, 'Minit'),
    difficulty: recipe.difficulty === 'Easy' ? 'Mudah' : (recipe.difficulty === 'Medium' ? 'Sederhana' : (recipe.difficulty === 'Hard' ? 'Sukar' : recipe.difficulty))
  };
}
