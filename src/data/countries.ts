import type { Bilingual } from './types';

export type Region =
  | 'southeast-asia' | 'east-asia' | 'south-asia' | 'middle-east'
  | 'europe' | 'americas' | 'africa' | 'oceania';

export interface Country {
  id: string;
  name: Bilingual;
  flag: string;
  region: Region;
  /** Popular cuisines are listed first, in this order. */
  rank: number;
  /** Suggested ingredients for the AI page. */
  pantry: Bilingual<string[]>;
}

/** Ingredients are written once as "Malay=English", or once when both are the same. */
function country(id: string, ms: string, en: string, flag: string, region: Region, pantry: string): Country {
  const pairs = pantry.split(', ').map((p) => p.split('='));
  const popular = ['MY', 'US', 'JP', 'KR', 'CN', 'TH', 'IN', 'IT', 'ID'].indexOf(id);
  return {
    id, flag, region,
    name: { ms, en },
    rank: popular === -1 ? 99 : popular,
    pantry: { ms: pairs.map((p) => p[0]), en: pairs.map((p) => p[1] ?? p[0]) },
  };
}

export const COUNTRIES: Country[] = [
  country('MY', 'Malaysia', 'Malaysia', '🇲🇾', 'southeast-asia', 'Beras=Rice, Santan=Coconut milk, Serai=Lemongrass, Cili kering=Dried chillies, Ikan bilis=Anchovies, Bawang merah=Shallots, Halia=Ginger, Kunyit=Turmeric, Telur=Eggs, Ayam=Chicken, Belacan'),
  country('US', 'Amerika Syarikat', 'United States', '🇺🇸', 'americas', 'Daging kisar=Minced beef, Roti burger=Burger buns, Keju cheddar=Cheddar cheese, Kentang=Potatoes, Jagung=Corn, Ayam=Chicken, Mentega=Butter, Sos barbeku=Barbecue sauce, Makaroni=Macaroni'),
  country('JP', 'Jepun', 'Japan', '🇯🇵', 'east-asia', 'Beras sushi=Sushi rice, Kicap=Soy sauce, Miso, Rumpai laut=Seaweed, Salmon, Mi ramen=Ramen noodles, Bijan=Sesame seeds, Telur=Eggs, Daun bawang=Spring onions'),
  country('KR', 'Korea Selatan', 'South Korea', '🇰🇷', 'east-asia', 'Kimchi, Gochujang, Kek beras=Rice cakes, Minyak bijan=Sesame oil, Daging lembu=Beef, Tauhu=Tofu, Bawang putih=Garlic, Bayam=Spinach, Telur=Eggs'),
  country('CN', 'China', 'China', '🇨🇳', 'east-asia', 'Tauhu=Tofu, Kicap=Soy sauce, Halia=Ginger, Bawang putih=Garlic, Ayam=Chicken, Cendawan=Mushrooms, Minyak bijan=Sesame oil, Mi telur=Egg noodles, Bok choy'),
  country('TH', 'Thailand', 'Thailand', '🇹🇭', 'southeast-asia', 'Serai=Lemongrass, Daun limau purut=Makrut lime leaves, Cili padi=Bird\'s eye chillies, Udang=Prawns, Sos ikan=Fish sauce, Kuey teow=Rice noodles, Limau nipis=Limes, Cendawan=Mushrooms, Santan=Coconut milk'),
  country('IN', 'India', 'India', '🇮🇳', 'south-asia', 'Garam masala, Yogurt=Yoghurt, Ayam=Chicken, Kacang dal=Lentils, Tomato=Tomatoes, Paneer, Beras basmati=Basmati rice, Minyak sapi=Ghee, Bawang=Onions'),
  country('IT', 'Itali', 'Italy', '🇮🇹', 'europe', 'Spageti=Spaghetti, Tomato=Tomatoes, Bawang putih=Garlic, Minyak zaitun=Olive oil, Keju parmesan=Parmesan cheese, Selasih=Basil, Cendawan=Mushrooms, Mozzarella, Telur=Eggs'),

  country('ID', 'Indonesia', 'Indonesia', '🇮🇩', 'southeast-asia', 'Kicap manis=Sweet soy sauce, Tempe=Tempeh, Tauhu=Tofu, Kacang tanah=Peanuts, Ayam=Chicken, Serai=Lemongrass, Santan=Coconut milk, Cili=Chillies'),
  country('SG', 'Singapura', 'Singapore', '🇸🇬', 'southeast-asia', 'Ketam=Crab, Udang=Prawns, Bihun=Rice vermicelli, Telur=Eggs, Kaya, Cili=Chillies, Kicap=Soy sauce, Ayam=Chicken'),
  country('VN', 'Vietnam', 'Vietnam', '🇻🇳', 'southeast-asia', 'Kuey teow=Rice noodles, Sos ikan=Fish sauce, Daun ketumbar=Coriander, Daun pudina=Mint, Daging lembu=Beef, Kertas beras=Rice paper, Limau nipis=Limes, Udang=Prawns'),
  country('PH', 'Filipina', 'Philippines', '🇵🇭', 'southeast-asia', 'Ayam=Chicken, Cuka=Vinegar, Kicap=Soy sauce, Bawang putih=Garlic, Daun bay=Bay leaves, Asam jawa=Tamarind, Kangkung=Water spinach, Santan=Coconut milk'),
  country('PK', 'Pakistan', 'Pakistan', '🇵🇰', 'south-asia', 'Daging kambing=Lamb, Tomato=Tomatoes, Halia=Ginger, Yogurt=Yoghurt, Garam masala, Kacang kuda=Chickpeas, Beras basmati=Basmati rice, Cili hijau=Green chillies'),
  country('TR', 'Turki', 'Turkey', '🇹🇷', 'middle-east', 'Daging kambing kisar=Minced lamb, Terung=Eggplant, Yogurt=Yoghurt, Tomato=Tomatoes, Bulgur, Pasli=Parsley, Lada benggala=Bell peppers, Telur=Eggs'),
  country('SA', 'Arab Saudi', 'Saudi Arabia', '🇸🇦', 'middle-east', 'Beras basmati=Basmati rice, Ayam=Chicken, Kurma=Dates, Buah pelaga=Cardamom, Kismis=Raisins, Tomato=Tomatoes, Daging kambing=Lamb, Yogurt=Yoghurt'),
  country('AE', 'Emiriah Arab Bersatu', 'United Arab Emirates', '🇦🇪', 'middle-east', 'Beras basmati=Basmati rice, Ayam=Chicken, Kurma=Dates, Pistasio=Pistachios, Buah pelaga=Cardamom, Limau kering=Dried limes, Susu sejat=Evaporated milk, Yogurt=Yoghurt'),
  country('LB', 'Lubnan', 'Lebanon', '🇱🇧', 'middle-east', 'Kacang kuda=Chickpeas, Tahini, Pasli=Parsley, Lemon=Lemons, Bulgur, Minyak zaitun=Olive oil, Terung=Eggplant, Bawang putih=Garlic'),
  country('IR', 'Iran', 'Iran', '🇮🇷', 'middle-east', 'Beras basmati=Basmati rice, Safron=Saffron, Daging kambing=Lamb, Kacang merah=Kidney beans, Walnut=Walnuts, Yogurt=Yoghurt, Pasli=Parsley, Delima=Pomegranate'),
  country('FR', 'Perancis', 'France', '🇫🇷', 'europe', 'Mentega=Butter, Krim=Cream, Bawang=Onions, Telur=Eggs, Keju gruyère=Gruyère cheese, Zukini=Courgette, Ayam=Chicken, Taim=Thyme'),
  country('ES', 'Sepanyol', 'Spain', '🇪🇸', 'europe', 'Kentang=Potatoes, Telur=Eggs, Minyak zaitun=Olive oil, Tomato=Tomatoes, Beras=Rice, Udang=Prawns, Paprika, Bawang putih=Garlic'),
  country('PT', 'Portugal', 'Portugal', '🇵🇹', 'europe', 'Ikan kod=Cod, Kentang=Potatoes, Telur=Eggs, Minyak zaitun=Olive oil, Bawang putih=Garlic, Kobis=Cabbage, Ayam=Chicken, Paprika'),
  country('GB', 'United Kingdom', 'United Kingdom', '🇬🇧', 'europe', 'Ikan kod=Cod, Kentang=Potatoes, Tepung=Flour, Daging kambing kisar=Minced lamb, Kacang pis=Peas, Mentega=Butter, Telur=Eggs, Lobak merah=Carrots'),
  country('SCT', 'Scotland', 'Scotland', '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'europe', 'Oat=Oats, Salmon, Kentang=Potatoes, Mentega=Butter, Raspberi=Raspberries, Daging kambing=Lamb, Krim=Cream, Bawang=Onions'),
  country('IE', 'Ireland', 'Ireland', '🇮🇪', 'europe', 'Kentang=Potatoes, Daging kambing=Lamb, Kobis=Cabbage, Lobak merah=Carrots, Mentega=Butter, Susu mentega=Buttermilk, Bawang=Onions, Tepung=Flour'),
  country('DE', 'Jerman', 'Germany', '🇩🇪', 'europe', 'Kentang=Potatoes, Kobis=Cabbage, Sosej ayam=Chicken sausages, Mustard, Epal=Apples, Tepung=Flour, Bawang=Onions, Telur=Eggs'),
  country('AT', 'Austria', 'Austria', '🇦🇹', 'europe', 'Daging anak lembu=Veal, Serbuk roti=Breadcrumbs, Epal=Apples, Kentang=Potatoes, Mentega=Butter, Telur=Eggs, Jem aprikot=Apricot jam, Coklat=Chocolate'),
  country('CH', 'Switzerland', 'Switzerland', '🇨🇭', 'europe', 'Kentang=Potatoes, Keju gruyère=Gruyère cheese, Krim=Cream, Makaroni=Macaroni, Cendawan=Mushrooms, Bawang=Onions, Mentega=Butter, Epal=Apples'),
  country('BE', 'Belgium', 'Belgium', '🇧🇪', 'europe', 'Kupang=Mussels, Kentang=Potatoes, Coklat=Chocolate, Ayam=Chicken, Krim=Cream, Tepung=Flour, Mentega=Butter, Saderi=Celery'),
  country('NL', 'Belanda', 'Netherlands', '🇳🇱', 'europe', 'Kentang=Potatoes, Kale, Keju gouda=Gouda cheese, Kacang pis belah=Split peas, Tepung=Flour, Sirap=Syrup, Lobak merah=Carrots, Mentega=Butter'),
  country('GR', 'Greece', 'Greece', '🇬🇷', 'europe', 'Keju feta=Feta cheese, Timun=Cucumber, Tomato=Tomatoes, Terung=Eggplant, Yogurt=Yoghurt, Buah zaitun=Olives, Daging kambing=Lamb, Oregano'),
  country('SE', 'Sweden', 'Sweden', '🇸🇪', 'europe', 'Daging kisar=Minced beef, Salmon, Dil=Dill, Kentang=Potatoes, Krim=Cream, Kayu manis=Cinnamon, Kacang pis=Peas, Mentega=Butter'),
  country('NO', 'Norway', 'Norway', '🇳🇴', 'europe', 'Salmon, Ikan kod=Cod, Daging kambing=Lamb, Kobis=Cabbage, Kentang=Potatoes, Krim=Cream, Dil=Dill, Buah pelaga=Cardamom'),
  country('DK', 'Denmark', 'Denmark', '🇩🇰', 'europe', 'Roti rai=Rye bread, Ikan hering=Herring, Kentang=Potatoes, Daging kisar=Minced beef, Telur=Eggs, Mentega=Butter, Dil=Dill, Epal=Apples'),
  country('FI', 'Finland', 'Finland', '🇫🇮', 'europe', 'Salmon, Kentang=Potatoes, Krim=Cream, Dil=Dill, Tepung rai=Rye flour, Beras=Rice, Buah pelaga=Cardamom, Mentega=Butter'),
  country('PL', 'Poland', 'Poland', '🇵🇱', 'europe', 'Kentang=Potatoes, Keju kotej=Cottage cheese, Kobis=Cabbage, Ubi bit=Beetroot, Bawang=Onions, Tepung=Flour, Krim masam=Sour cream, Daging lembu=Beef'),
  country('HU', 'Hungary', 'Hungary', '🇭🇺', 'europe', 'Paprika, Daging lembu=Beef, Bawang=Onions, Lada benggala=Bell peppers, Krim masam=Sour cream, Kentang=Potatoes, Ayam=Chicken, Tepung=Flour'),
  country('RU', 'Rusia', 'Russia', '🇷🇺', 'europe', 'Ubi bit=Beetroot, Kobis=Cabbage, Krim masam=Sour cream, Daging lembu=Beef, Kentang=Potatoes, Dil=Dill, Cendawan=Mushrooms, Tepung soba=Buckwheat flour'),

  country('CA', 'Kanada', 'Canada', '🇨🇦', 'americas', 'Kentang=Potatoes, Keju=Cheese curds, Sirap maple=Maple syrup, Salmon, Mentega=Butter, Tepung=Flour, Kacang pis belah=Split peas, Daging lembu=Beef'),
  country('MX', 'Mexico', 'Mexico', '🇲🇽', 'americas', 'Tortilla=Tortillas, Avokado=Avocado, Kacang hitam=Black beans, Cili jalapeño=Jalapeños, Limau nipis=Limes, Jagung=Corn, Daging lembu=Beef, Daun ketumbar=Coriander'),
  country('BR', 'Brazil', 'Brazil', '🇧🇷', 'americas', 'Kacang hitam=Black beans, Tepung ubi kayu=Tapioca flour, Susu pekat=Condensed milk, Beras=Rice, Udang=Prawns, Santan=Coconut milk, Daging lembu=Beef, Keju=Cheese'),
  country('AR', 'Argentina', 'Argentina', '🇦🇷', 'americas', 'Daging lembu=Beef, Pasli=Parsley, Oregano, Bawang putih=Garlic, Tepung=Flour, Dulce de leche, Buah zaitun=Olives, Jagung=Corn'),
  country('PE', 'Peru', 'Peru', '🇵🇪', 'americas', 'Ikan putih=White fish, Limau nipis=Limes, Kentang=Potatoes, Daging lembu=Beef, Bawang merah besar=Red onions, Quinoa, Jagung=Corn, Cili kuning=Yellow chillies'),
  country('CO', 'Colombia', 'Colombia', '🇨🇴', 'americas', 'Tepung jagung=Cornmeal, Keju=Cheese, Ayam=Chicken, Kentang=Potatoes, Kacang merah=Red beans, Avokado=Avocado, Pisang tanduk=Plantains, Jagung=Corn'),
  country('CL', 'Chile', 'Chile', '🇨🇱', 'americas', 'Jagung=Corn, Daging kisar=Minced beef, Labu=Pumpkin, Kacang=Beans, Tomato=Tomatoes, Daun ketumbar=Coriander, Avokado=Avocado, Bawang=Onions'),
  country('CU', 'Cuba', 'Cuba', '🇨🇺', 'americas', 'Daging lembu=Beef, Kacang hitam=Black beans, Beras=Rice, Pisang tanduk=Plantains, Lada benggala=Bell peppers, Jintan putih=Cumin, Bawang putih=Garlic, Limau=Limes'),
  country('JM', 'Jamaica', 'Jamaica', '🇯🇲', 'americas', 'Ayam=Chicken, Rempah ratus=Allspice, Cili scotch bonnet=Scotch bonnet chillies, Taim=Thyme, Kacang merah=Kidney beans, Santan=Coconut milk, Beras=Rice, Halia=Ginger'),

  country('EG', 'Mesir', 'Egypt', '🇪🇬', 'africa', 'Kacang dal=Lentils, Beras=Rice, Makaroni=Macaroni, Kacang fava=Fava beans, Bawang=Onions, Tomato=Tomatoes, Bawang putih=Garlic, Jintan putih=Cumin'),
  country('MA', 'Maghribi', 'Morocco', '🇲🇦', 'africa', 'Kuskus=Couscous, Ayam=Chicken, Lemon=Lemons, Buah zaitun=Olives, Kacang kuda=Chickpeas, Aprikot kering=Dried apricots, Jintan putih=Cumin, Kayu manis=Cinnamon'),
  country('TN', 'Tunisia', 'Tunisia', '🇹🇳', 'africa', 'Harissa, Telur=Eggs, Tomato=Tomatoes, Tuna, Kuskus=Couscous, Lada benggala=Bell peppers, Kacang kuda=Chickpeas, Buah zaitun=Olives'),
  country('ZA', 'Afrika Selatan', 'South Africa', '🇿🇦', 'africa', 'Daging kisar=Minced beef, Serbuk kari=Curry powder, Jem aprikot=Apricot jam, Roti=Bread, Kismis=Raisins, Tepung jagung=Cornmeal, Telur=Eggs, Susu=Milk'),

  country('AU', 'Australia', 'Australia', '🇦🇺', 'oceania', 'Daging kisar=Minced beef, Kelapa parut=Desiccated coconut, Coklat=Chocolate, Oat=Oats, Udang=Prawns, Telur=Eggs, Puff pastry=Puff pastry, Beri=Berries'),
  country('NZ', 'New Zealand', 'New Zealand', '🇳🇿', 'oceania', 'Daging kambing=Lamb, Kiwi=Kiwifruit, Ubi keledek=Sweet potatoes, Kupang=Mussels, Krim=Cream, Telur=Eggs, Mentega=Butter, Oat=Oats'),
].sort((a, b) => a.rank - b.rank);

export const REGIONS: Region[] = [
  'southeast-asia', 'east-asia', 'south-asia', 'middle-east', 'europe', 'americas', 'africa', 'oceania',
];

const byId = new Map(COUNTRIES.map((c) => [c.id, c]));

export const getCountry = (id: string): Country | undefined => byId.get(id);
