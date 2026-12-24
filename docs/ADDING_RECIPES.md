# Adding recipes and looking after the app

## Add or change a recipe

1. Open the country's file in `recipes/built-in/` (or a new file; put `= XX` before the recipes of country XX).
2. Copy an existing recipe and change it. Every text line has both languages: `Malay || English`.

   ```text
   @ nasi-lemak | Nasi Lemak | Nasi Lemak | malay | rice | Seluruh Malaysia | Nationwide | 4 | 25 | 40 | medium | egg,fish | Nasi lemak
   > Penerangan ringkas. || A short description.
   - 2 cawan beras || 2 cups rice
   + Masak beras. || Cook the rice.
   ```

   The first line is: id, Malay name, English name, cuisine, category, origin in Malay, origin in English,
   servings, preparation minutes, cooking minutes, difficulty, allergens, Wikipedia page.
   Write `none` when there are no allergens.
3. Run `npm run recipes:check`. It names the line of anything missing, in the wrong language, or an allergen you forgot.

Do not change the id of a published recipe: saved recipes use it.

Only add text you wrote yourself or that has a licence allowing it. For Wikibooks, end the first line with
`wikibooks:Page name` so the credit is shown.

## Add a photo

1. `node scripts/find-photos.mjs <folder> MY JP` collects openly licensed candidates. It is slow on purpose: the
   photo service allows only a few requests a minute. You can stop and start it again.
2. Look at the photos. In `recipes/photo-choices.json` write the number of the one that shows exactly this dish.
   If none does, leave the recipe out: it will show the placeholder.
3. `python scripts/build-photos.py <folder>` makes the small files and stores the photographer and licence.

## Add a country

Add one line to `src/data/countries.ts` and at least 5 recipes. `npm test` tells you if either is missing.

## Change the text on the screens

Edit `src/utils/translations.ts`. The app will not build if one language is missing something.

## Change the database

Add a new step at the end of `MIGRATIONS` in `src/data/db.ts`. Never edit an old step, because phones that already
have the app only run new ones.

## Before every release

```powershell
npm test
npm run android:sync
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd android; .\gradlew.bat assembleDebug
```

Raise `versionCode` in `android/app/build.gradle` each time.
