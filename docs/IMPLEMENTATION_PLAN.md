# Pantry Pintar upgrade: implementation plan

Branch: `recipe-upgrade`, cut from `android-app` at `00fee08`. The live server deploys from `android-app`,
so nothing here reaches users until the branch is merged.

## 1. What the audit found

| Area | Finding |
|---|---|
| Stack | React 19 + TypeScript + Vite, packed for Android with Capacitor 9. Express server on Render. Not a native Kotlin/Java app. |
| Data | 105 recipes hardcoded in `src/data/exploreRecipes.ts`. No local database. Saved recipes are in Firestore (Google users) or localStorage (guests). |
| Language | `recipeTranslator.ts` swaps words one by one at runtime. 103 of 105 recipes still contain Malay in English mode. Some interface text is hardcoded. |
| Photos | 88 of 105 dishes share a photo with another dish. One photo is used for 12 dishes. AI recipes get a stock photo by keyword. |
| Categories | Malaysia has 7 recipes, most countries have 1, Chile has 0. Saudi Arabia is used by a recipe but is missing from the country list. |
| Content | 65 recipes have only 2 or 3 steps. Servings, cooking time, allergens and sources are missing. |
| Invented data | Star ratings, vote counts and calories are typed in by hand, not real. |

## 2. Decisions

| Topic | Decision | Reason |
|---|---|---|
| Database | IndexedDB, with versioned migrations | Android Room works only with native code. IndexedDB is the equivalent for this app, works offline, and is shared with the website. |
| Translations | Both languages stored in every recipe. The runtime translator is removed. | Mixed text becomes impossible to produce, and a check can prove it. |
| Android resources | `values/strings.xml` and `values-ms/strings.xml` for native text. Screen text stays in `translations.ts`. | The screens are drawn by React and cannot read Android resources directly. |
| Built-in recipe text | Newly written for this project, with a reference link for the dish. Marked as AI-assisted and not kitchen-tested. | Open datasets are too small: Wikibooks has 14 Malaysian, 8 Korean and 2 American recipes. |
| Extra recipes (Load More) | Wikibooks Cookbook, CC BY-SA 4.0, with attribution, translated to Malay | The licence allows redistribution. RecipeNLG and Recipe1M+ do not allow it for a published app. |
| Photos | Wikimedia Commons only, with author and licence stored. Each one is checked by eye. No suitable photo means a neutral placeholder. | A wrong photo is worse than none. |
| Ratings and calories | Invented values are removed. A user's own star rating is kept. | The brief forbids fabricated nutrition data, and fake votes mislead users. |
| Google Drive | The app asks our server, and the server reads files shared as "anyone with the link" | No Google credential exists anywhere, so none can leak from the APK. |

## 3. Recipe format

One JSON object per recipe. `ms` and `en` must both be complete or the recipe is rejected.

`id`, `country`, `region`, `category`, `cuisine`, `servings`, `prepMin`, `cookMin`, `difficulty`,
`contains` (allergens and pork or alcohol, taken from the ingredient list), `image`, `source`, and for each
language `name`, `about`, `ingredients[]`, `steps[]`.

## 4. Database

Stores: `recipes` (with both translations, ingredients and steps inside each record), `countries`,
`images`, `downloads`, `datasetVersions`, `preferences`, `favourites`.

Translations, ingredients and steps are always read together with their recipe, so they are kept in one
record. Splitting them into tables would add joins without adding safety.

User data is preserved: Firestore records are not changed. Guest recipes and preferences are copied from
localStorage, and the originals stay in place.

## 5. Recipe targets

| Cuisine | Built in |
|---|---:|
| Malaysia | 50 |
| United States, Japan, South Korea, Indonesia | 20 each |
| China, Thailand, India, Italy | 15 each |
| Every other listed country | 5 each |

## 6. Order of work

1. Recipe format, validator and database.
2. Remove the runtime translator, complete both languages, add the language check.
3. Malaysian recipes, then the popular cuisines, then the other countries.
4. Photos: collect candidates, check each one by eye, compress, record the licence.
5. Drive repository, server download route, Load More with progress, retry and versions.
6. Cuisine screens, offline badges, storage settings, photo credits.
7. Automated checks, emulator tests, APK, test report and maintenance guide.

## 7. Risks

- Recipes are written from general knowledge of each dish and have not been cooked. A person should test
  them, and check the Malay, before a public release.
- Some regional dishes may have no openly licensed photo and will show the placeholder.
- Load More needs the owner to share the Drive dataset folder by link, and the server to be redeployed.
