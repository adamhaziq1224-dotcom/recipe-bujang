import { Apple, Banana, Bean, Beef, Candy, Carrot, Citrus, CookingPot, Croissant, Drumstick, Droplets, Egg, Fish, Flame, Leaf, LucideIcon, Milk, Nut, Salad, Shrimp, Sprout, Wheat } from 'lucide-react';
import { getIngredient, IngredientGroup } from '../logic/ingredients';

const BY_ID: Record<string, LucideIcon> = {
  egg: Egg, chicken: Drumstick, duck: Drumstick, prawns: Shrimp, 'dried-shrimp': Shrimp, chilli: Flame, 'dried-chilli': Flame, lettuce: Salad,
  lime: Citrus, lemon: Citrus, orange: Citrus, banana: Banana, bread: Croissant, peanuts: Nut, nuts: Nut, candlenut: Nut, chickpeas: Bean, lentils: Bean, beans: Bean,
  sugar: Candy, 'palm-sugar': Candy, chocolate: Candy, coriander: Leaf, parsley: Leaf, mint: Leaf, basil: Leaf, spinach: Leaf, kangkung: Leaf, 'choy-sum': Leaf, pandan: Leaf, 'curry-leaves': Leaf, 'lime-leaves': Leaf, lemongrass: Leaf,
};
const BY_GROUP: Record<IngredientGroup, LucideIcon> = { vegetables: Carrot, fruits: Apple, meat: Beef, seafood: Fish, dairy: Milk, grains: Wheat, spices: Sprout, condiments: Droplets };

export function IngredientIcon({ id, className = 'w-6 h-6' }: { id: string; className?: string }) {
  const known = getIngredient(id);
  const Icon = BY_ID[id] ?? (known ? BY_GROUP[known.group] : CookingPot);
  return <Icon className={className} strokeWidth={1.75} aria-hidden />;
}

export function GroupIcon({ group, className = 'w-5 h-5' }: { group: IngredientGroup; className?: string }) {
  const Icon = BY_GROUP[group];
  return <Icon className={className} strokeWidth={1.75} aria-hidden />;
}
