import type { Bilingual } from '../data/types';

export type IngredientGroup = 'vegetables' | 'fruits' | 'meat' | 'seafood' | 'dairy' | 'grains' | 'spices' | 'condiments';
export const INGREDIENT_GROUPS: IngredientGroup[] = ['vegetables', 'fruits', 'meat', 'seafood', 'dairy', 'grains', 'spices', 'condiments'];

export const UNITS = ['g', 'kg', 'ml', 'l', 'pcs', 'pack', 'bottle', 'cup', 'tbsp', 'tsp'] as const;
export type Unit = (typeof UNITS)[number];

export interface Ingredient {
  id: string;
  name: Bilingual;
  group: IngredientGroup;
  unit: Unit;
  /** English words that mean this ingredient in a recipe line. The longest match wins, so "coconut milk" is not milk. */
  words: string[];
}

/** One line each: id | Malay | English | unit | other English words found in recipes */
const LIST: Record<IngredientGroup, string> = {
  vegetables: `
    onion | Bawang besar | Onion | pcs | onions, red onion, white onion, yellow onion
    shallot | Bawang merah | Shallots | pcs | shallot, fried shallots
    garlic | Bawang putih | Garlic | pcs | garlic cloves
    ginger | Halia | Ginger | g | fresh ginger
    spring-onion | Daun bawang | Spring onions | pcs | spring onion, scallions
    chilli | Cili segar | Fresh chillies | pcs | chilli, chillies, red chilli, red chillies, green chilli, green chillies, bird's eye chillies, bird's eye chilli, scotch bonnet chilli, scotch bonnet, jalapeño, jalapeños
    dried-chilli | Cili kering | Dried chillies | g | dried chilli, dried red chillies
    tomato | Tomato | Tomatoes | pcs | tomato, cherry tomatoes, ripe tomatoes
    canned-tomato | Tomato dalam tin | Canned tomatoes | pack | canned chopped tomatoes, canned tomato, tomato passata, can tomatoes, can chopped tomatoes
    potato | Kentang | Potatoes | pcs | potato, boiled potatoes
    sweet-potato | Ubi keledek | Sweet potatoes | pcs | sweet potato, orange sweet potato
    carrot | Lobak merah | Carrots | pcs | carrot
    cucumber | Timun | Cucumber | pcs | cucumbers
    cabbage | Kubis | Cabbage | pcs | napa cabbage, white cabbage, red cabbage
    bean-sprouts | Taugeh | Bean sprouts | g |
    long-beans | Kacang panjang | Long beans | g | green beans, long bean
    eggplant | Terung | Eggplant | pcs | eggplants, aubergine
    capsicum | Lada benggala | Bell peppers | pcs | bell pepper, red bell pepper, green bell pepper, green bell peppers, red bell peppers
    celery | Saderi | Celery | pcs | celery sticks, celery stick, celery leaves
    leek | Leek | Leek | pcs | leeks
    spinach | Bayam | Spinach | g |
    kangkung | Kangkung | Water spinach | g |
    choy-sum | Sawi | Choy sum | g | bok choy, mustard greens
    lettuce | Salad | Lettuce | pcs | romaine lettuce
    mushroom | Cendawan | Mushrooms | g | mushroom, shiitake mushrooms, button mushrooms, dried shiitake mushrooms
    okra | Bendi | Okra | g |
    pumpkin | Labu | Pumpkin | g | squash
    courgette | Zukini | Courgette | pcs | courgettes, zucchini
    radish | Lobak putih | White radish | pcs | radishes, radish
    corn | Jagung | Corn | pcs | corn kernels, corn cobs, sweetcorn
    peas | Kacang pis | Green peas | g | peas
    tofu | Tauhu | Tofu | pcs | firm tofu, soft tofu, tofu puffs, silken tofu
    tempeh | Tempe | Tempeh | pcs | tempe
    coriander | Daun ketumbar | Coriander leaves | g | coriander, fresh coriander
    parsley | Pasli | Parsley | g |
    mint | Daun pudina | Mint leaves | g | mint
    basil | Selasih | Basil leaves | g | basil, thai basil, thai basil leaves
    lemongrass | Serai | Lemongrass | pcs | lemongrass stalks, lemongrass stalk
    galangal | Lengkuas | Galangal | g |
    fresh-turmeric | Kunyit hidup | Fresh turmeric | g |
    pandan | Daun pandan | Pandan leaves | pcs | pandan leaf, pandan juice
    lime-leaves | Daun limau purut | Makrut lime leaves | pcs | makrut lime leaf, lime leaves
    curry-leaves | Daun kari | Curry leaves | pcs | curry leaf
    kimchi | Kimchi | Kimchi | g | kimchi juice`,
  fruits: `
    lime | Limau nipis | Limes | pcs | lime, lime juice, calamansi limes, calamansi, calamansi juice
    lemon | Lemon | Lemons | pcs | lemon, lemon juice, lemon zest
    banana | Pisang | Bananas | pcs | banana
    apple | Epal | Apples | pcs | apple
    orange | Oren | Oranges | pcs | orange, orange juice
    pineapple | Nanas | Pineapple | pcs |
    mango | Mangga | Mangoes | pcs | mango, mangoes
    avocado | Avokado | Avocados | pcs | avocado
    strawberry | Strawberi | Strawberries | g | strawberry
    pear | Pear | Pears | pcs | pear
    grated-coconut | Kelapa parut | Grated coconut | g | desiccated coconut
    tamarind | Asam jawa | Tamarind | g | tamarind juice, tamarind paste
    raisins | Kismis | Raisins | g |
    olives | Buah zaitun | Olives | g | green olives, black olives`,
  meat: `
    chicken | Ayam | Chicken | g | chicken pieces, chicken thighs, chicken breast, chicken breasts, chicken wings, minced chicken, boneless chicken thighs, cooked chicken, chickens
    beef | Daging lembu | Beef | g | minced beef, beef brisket, beef steak, beef shank, beef short ribs, stewing beef, ground beef, steak
    lamb | Daging kambing | Lamb | g | minced lamb, lamb shoulder, mutton, lamb leg
    duck | Itik | Duck | pcs |
    pork | Khinzir | Pork | g | pork belly, minced pork, pork ribs, bacon, pork shoulder
    sausage | Sosej | Sausages | pcs | sausage, smoked beef sausage, spiced beef sausage`,
  seafood: `
    prawns | Udang | Prawns | g | prawn, cooked prawns, shrimp, king prawns
    fish | Ikan | Fish | g | white fish, whole fish, sea bass, cod, stingray, white fish fillet, fish fillet, fish fillets
    mackerel | Ikan tenggiri | Mackerel | g | mackerel fillet
    salmon | Salmon | Salmon | g | salmon fillet, salmon fillets, smoked salmon
    tuna | Tuna | Tuna | g | canned tuna, can tuna
    squid | Sotong | Squid | g |
    crab | Ketam | Crab | g | crab meat
    clams | Kerang | Shellfish | g | clams, cockles, shelled cockles, mussels
    anchovies | Ikan bilis | Dried anchovies | g | anchovies
    dried-shrimp | Udang kering | Dried shrimp | g | dried prawns`,
  dairy: `
    egg | Telur | Eggs | pcs | egg, egg yolks, egg yolk, egg white, egg whites, boiled eggs, boiled egg
    milk | Susu | Milk | ml | whole milk, full cream milk
    butter | Mentega | Butter | g | unsalted butter
    cream | Krim | Cream | ml | whipping cream, heavy cream
    sour-cream | Krim masam | Sour cream | ml |
    yogurt | Yogurt | Yogurt | g | plain yogurt, greek yogurt, yoghurt
    cheese | Keju | Cheese | g | parmesan cheese, cheddar cheese, gruyère cheese, feta cheese, mozzarella, fresh mozzarella, parmesan, feta, cream cheese, cheddar
    condensed-milk | Susu pekat manis | Condensed milk | ml | sweetened condensed milk
    evaporated-milk | Susu cair | Evaporated milk | ml |
    buttermilk | Susu mentega | Buttermilk | ml |
    coconut-milk | Santan | Coconut milk | ml | thick coconut milk, thin coconut milk, coconut cream
    ghee | Minyak sapi | Ghee | g |`,
  grains: `
    rice | Beras | Rice | kg | cooked rice, basmati rice, sushi rice, jasmine rice, short grain rice, cold cooked rice, long grain rice, arborio rice
    glutinous-rice | Beras pulut | Glutinous rice | g |
    noodles | Mi | Noodles | g | yellow noodles, egg noodles, ramen noodles, wheat noodles, udon noodles, soba noodles
    rice-noodles | Kuey teow | Rice noodles | g | flat rice noodles, dried rice noodles, fresh flat rice noodles, fresh rice noodles
    vermicelli | Bihun | Rice vermicelli | g | vermicelli, glass noodles, sweet potato glass noodles
    pasta | Pasta | Pasta | g | spaghetti, macaroni, lasagne sheets, penne, fettuccine
    bread | Roti | Bread | pcs | bread slices, white bread, stale bread, pita breads, burger buns, baguette, sandwich bread, slices bread
    flour | Tepung gandum | Wheat flour | g | flour, plain flour, strong wheat flour, all-purpose flour, bread flour
    rice-flour | Tepung beras | Rice flour | g |
    glutinous-flour | Tepung pulut | Glutinous rice flour | g |
    cornstarch | Tepung jagung | Cornstarch | g | corn starch, cornflour
    tapioca-flour | Tepung ubi kayu | Tapioca flour | g | tapioca starch
    breadcrumbs | Serbuk roti | Breadcrumbs | g | panko breadcrumbs, panko
    oats | Oat | Oats | g | rolled oats
    chickpeas | Kacang kuda | Chickpeas | g | can chickpeas
    lentils | Kacang dal | Lentils | g | brown lentils, red lentils, dal, yellow lentils
    beans | Kacang merah | Kidney beans | g | black beans, white beans, red beans, red kidney beans
    peanuts | Kacang tanah | Peanuts | g | roasted peanuts
    nuts | Kekacang | Tree nuts | g | walnuts, almonds, cashew nuts, pistachios, hazelnuts, pine nuts, ground almonds
    baking-powder | Serbuk penaik | Baking powder | g |
    baking-soda | Soda bikarbonat | Bicarbonate of soda | g | baking soda
    yeast | Yis | Yeast | g | instant yeast`,
  spices: `
    salt | Garam | Salt | g | coarse salt, sea salt
    black-pepper | Lada hitam | Black pepper | g | ground black pepper, coarse black pepper, pepper, black peppercorns
    white-pepper | Lada putih | White pepper | g | ground white pepper
    turmeric | Serbuk kunyit | Ground turmeric | g | turmeric, turmeric powder
    curry-powder | Serbuk kari | Curry powder | g | fish curry powder, meat curry powder, chicken curry powder
    chilli-powder | Serbuk cili | Chilli powder | g | ground chilli, chilli flakes, kashmiri chilli powder, korean chilli flakes, cayenne pepper
    cumin | Jintan putih | Cumin | g | ground cumin, cumin seeds
    ground-coriander | Serbuk ketumbar | Ground coriander | g | coriander seeds, coriander powder
    cinnamon | Kayu manis | Cinnamon | pcs | cinnamon stick, ground cinnamon, cinnamon sticks
    star-anise | Bunga lawang | Star anise | pcs |
    cardamom | Buah pelaga | Cardamom | pcs | cardamom pods, ground cardamom, cardamom pod
    cloves | Bunga cengkih | Cloves | pcs | ground cloves
    garam-masala | Garam masala | Garam masala | g |
    paprika | Paprika | Paprika | g | sweet paprika, smoked paprika
    oregano | Oregano | Oregano | g | dried oregano
    thyme | Taim | Thyme | g | dried thyme
    bay | Daun bay | Bay leaves | pcs | bay leaf
    sesame-seeds | Bijan | Sesame seeds | g | toasted sesame seeds
    vanilla | Vanila | Vanilla | ml | vanilla extract
    candlenut | Buah keras | Candlenuts | pcs | candlenut`,
  condiments: `
    oil | Minyak masak | Cooking oil | ml | oil, oil for frying, vegetable oil, oil for deep frying
    olive-oil | Minyak zaitun | Olive oil | ml |
    sesame-oil | Minyak bijan | Sesame oil | ml |
    sugar | Gula | Sugar | g | white sugar, caster sugar, brown sugar, icing sugar
    palm-sugar | Gula melaka | Palm sugar | g |
    honey | Madu | Honey | ml |
    soy-sauce | Kicap | Soy sauce | ml | light soy sauce, dark soy sauce, japanese soy sauce
    sweet-soy-sauce | Kicap manis | Sweet soy sauce | ml |
    fish-sauce | Sos ikan | Fish sauce | ml |
    oyster-sauce | Sos tiram | Oyster sauce | ml |
    chilli-sauce | Sos cili | Chilli sauce | ml |
    ketchup | Sos tomato | Tomato ketchup | ml | ketchup
    tomato-paste | Pes tomato | Tomato paste | g |
    vinegar | Cuka | Vinegar | ml | rice vinegar, white vinegar, black vinegar, red wine vinegar, white wine vinegar, apple cider vinegar
    mayonnaise | Mayonis | Mayonnaise | g |
    mustard | Mustard | Mustard | g | dijon mustard
    belacan | Belacan | Shrimp paste | g | belacan, toasted belacan
    asam-gelugur | Asam gelugur | Asam gelugur | pcs | dried asam gelugur
    gochujang | Gochujang | Gochujang | g |
    soybean-paste | Taucu | Fermented soybean paste | g | miso, miso paste, white miso
    worcestershire | Sos Worcestershire | Worcestershire sauce | ml |
    chicken-stock | Stok ayam | Chicken stock | ml |
    beef-stock | Stok daging | Beef stock | ml |
    stock | Stok sayur | Vegetable stock | ml |
    dashi | Stok dashi | Dashi stock | ml | dashi
    cocoa | Serbuk koko | Cocoa powder | g |
    chocolate | Coklat | Chocolate | g | dark chocolate, milk chocolate`,
};

export const INGREDIENTS: Ingredient[] = INGREDIENT_GROUPS.flatMap((group) =>
  LIST[group].trim().split('\n').map((line) => {
    const [id, ms, en, unit, words] = line.split('|').map((p) => p.trim());
    const all = [en, ...(words ? words.split(',') : [])].map((w) => w.trim().toLowerCase());
    return { id, name: { ms, en }, group, unit: unit as Unit, words: [...new Set(all)] };
  })
);

const BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));
export const getIngredient = (id: string) => BY_ID.get(id);

/** Shown first when the pantry is empty. */
export const SUGGESTED = ['egg', 'rice', 'chicken', 'onion', 'garlic', 'salt', 'oil', 'sugar', 'chilli', 'soy-sauce', 'potato', 'coconut-milk'];

/** Tap water is always there, so it is never counted as something to buy. */
export const WATER = 'water';
/** Lines that look like a listed ingredient but are something else. */
const OTHER = [
  'peanut butter', 'shallot oil', 'garlic powder', 'onion powder', 'garlic chives', 'rice paper', 'rice cakes', 'rice wine', 'fish stock', 'fish cake', 'fish cakes', 'fish balls',
  'sweet red bean paste', 'red bean paste', 'corn tortillas', 'chilli oil', 'coconut water', 'potato starch', 'banana leaf', 'banana leaves', 'mustard seeds',
  'lemon leaves', 'turmeric leaf', 'turmeric leaves', 'vietnamese coriander', 'coriander root', 'ground ginger', 'water chestnuts', 'rose water', 'orange blossom water',
  'chocolate chips', 'preserved mustard greens', 'cooked tomato sauce', 'puff pastry', 'butter biscuits', 'red pickled ginger', 'pickled ginger', 'dried limes', 'bread dough',
  'toasted coconut paste', 'coconut paste', 'coconut sugar', 'salt cod', 'egg roll wrappers', 'chilli bean paste', 'corn syrup', 'cooking wine', 'fish roe', 'chicken liver', 'chicken livers',
  'chicken feet', 'beef tendon', 'beef balls', 'pepper paste', 'chilli paste', 'red pepper paste', 'peppermint', 'cream of tartar', 'ice cream', 'masa flour', 'corn flour', 'rye flour', 'cassava flour',
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const WORDS: { id: string; word: string }[] = [
  ...INGREDIENTS.flatMap((i) => i.words.map((word) => ({ id: i.id, word }))),
  ...['water', 'warm water', 'cold water', 'hot water', 'boiling water', 'iced water', 'ice cubes', 'shaved ice', 'ice'].map((word) => ({ id: WATER, word })),
  ...OTHER.map((word) => ({ id: '', word })),
];
const WORD_IDS = new Map(WORDS.map((w) => [w.word, w.id]));
const PATTERN = new RegExp(
  `(?<![\\p{L}'-])(${WORDS.map((w) => escape(w.word)).sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}'-])`,
  'giu'
);

/** Which listed ingredients one English recipe line needs. "Ginger and garlic paste" gives two. Empty when it is not on the list. */
export function readIngredientLine(line: string): string[] {
  const main = line.toLowerCase().split(',')[0].replace(/\(.*?\)/g, ' ').replace(/ (for|in) .*/, '').replace(/^[\d\s/.]+cloves? (?!$)/, '');
  const ids = [...main.matchAll(PATTERN)].map((m) => WORD_IDS.get(m[1])!).filter(Boolean);
  const unique = [...new Set(ids)];
  // "Fish or prawns" needs only one of them: keep the first.
  return / or /.test(main) ? unique.slice(0, 1) : unique;
}
