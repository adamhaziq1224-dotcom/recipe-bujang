# "Load More Recipes" and Google Drive

```text
App  ->  our server (Render)  ->  Google Drive
```

The app never contacts Drive. The server reads files that are shared as "Anyone with the link: Viewer", so no
password, key or token exists in the app or on the server.

## Folders in Drive

```text
PantryPintar/
  manifest.json            list of files, versions and checksums
  datasets/
    malaysia/recipes_001.json
    japan/recipes_001.json
    south_korea/  china/  thailand/  india/  italy/  united_states/
    other_countries/<country code>/recipes_001.json
  dataset_versions/        one copy of the manifest for each release
```

`images/` is not used: photos of extra recipes load from Wikimedia Commons, with credit, and are kept on the phone.

## Publish more recipes

1. Add them to `recipes/extra/` (same format as the built-in ones).
2. `npm run datasets`. The files appear in `drive-upload/PantryPintar/`.
3. Upload the changed dataset files. To replace an existing file, right-click it in Drive and choose
   **File information > Manage versions > Upload new version**, so its link stays the same.
4. Put each file's Drive id and checksum in `recipes/drive.json`, and run `npm run datasets` again.
   The id is the long code in the file's link.
5. Upload `manifest.json` last, also with **Manage versions**. The app sees it within 10 minutes.

## First-time setup

1. Share the `PantryPintar` folder: **Share > General access > Anyone with the link > Viewer**.
   Everyone with a link can then read those recipe files. Keep nothing private in that folder.
2. Put the id of `manifest.json` in `recipes/drive.json` as `manifestId`, or set `DRIVE_MANIFEST_ID` on Render.
3. Deploy the server.

## If it stops working

| Message in the app | Usual cause |
|---|---|
| "The download failed" | The server is still waking up, or Drive is refusing. Try again after a minute. |
| "The recipe file was damaged" | A dataset was changed without updating the manifest. Repeat steps 2 to 5. |
| "You already have every recipe" | There is nothing newer for that country. |

The server log says `not shared by link` when the folder sharing was turned off.

To test without Drive: set `LOCAL_DATASETS=drive-upload/PantryPintar` and run `npm run dev`.

## Every recipe is also inside the app

Since 25 December 2026 the app contains all recipes, also the ones in Google Drive, with a card photo and a sharp photo each.
Nothing has to be downloaded first. Google Drive is for recipes that are added after an APK was made:

- `public/data/recipes/index.json` lists the version of every Drive file that is packed in the app. "Load More" only downloads newer ones.
- After adding a recipe with a photo, run `python scripts/build-large-photos.py <folder>` to make the packed photos. `npm test` reports missing ones.

## Viral Food

Viral Food is a collection, not a country. It has its own folder, so older versions of the app are not affected:

    PantryPintar/viral_food/manifest.json, main_dishes.json, street_food.json, desserts.json, drinks.json

- The recipes are written in `recipes/viral/*.txt`. A line `* viral: main, street` puts a recipe in the collection. The recipe keeps its country and is stored once. Recipes in `recipes/built-in` can have the same line.
- `recipes/drive.json` holds the id of this manifest as `viralManifestId`. The server can also take it from `DRIVE_VIRAL_MANIFEST_ID`.

### Change the recipes on the home page, without a new app

1. Open `viral_food/manifest.json`, change the ids in `featured` (6 to 8 of them) and raise `version` by 1.
2. In Google Drive, right-click the old file, choose **Manage versions** and upload the new one. The id must stay the same, so do not delete the file.
3. Phones show the new list the next time the app starts with internet. The server keeps its copy for up to 10 minutes.
4. Make the same change in `src/data/viralFeatured.json`, so the next app version starts with it.

The list is chosen by hand. Do not add view counts or rankings that were not measured.

## Recipes by country and type of food

    PantryPintar/countries/manifest.json          read by the server (libraryManifestId in recipes/drive.json)
    PantryPintar/countries/MY/main_dishes.json    also side_dishes, desserts, drinks, snacks, soups, sauces

- Write recipes in `recipes/library/<COUNTRY>/<type>.txt`. The file name gives the type of food.
- `recipes/tags.json` holds the hand-picked popular dishes. Those are also packed in the app. `src/data/pairings.json` holds the pairs for Complete Your Meal.
- Run `node scripts/build-datasets.mjs`, upload the files it names, put their ids in `recipes/drive.json`, run it again, then upload `countries/manifest.json`.

Added on 25 Dec 2026: `countries/ID/` (7 files, 68 Indonesian recipes), new versions of the 7 files in `countries/MY/` (named `_v2`, with the new photos) and `countries/manifest_v2.json`. The server reads the ids in `recipes/drive.json`.

## Photos of new countries

From the third library country on, photos are not packed in the APK. For each new photo set `"online": true` in `recipes/images.json` (keep `remote`, older versions of the app need the Wikimedia address) and do not add it to `src/data/extraPhotos.json`. `scripts/build-large-photos.py` then writes `photos-online/<id>.webp` and `photos-online/large/<id>.webp`, which the website serves. Only the small photo of a popular recipe is also packed in the app.
