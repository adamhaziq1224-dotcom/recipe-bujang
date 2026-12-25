# Test report: version 2.0, 24 December 2026

## Result against the brief

| Requirement | Result |
|---|---|
| English shows no Malay, Malay shows no English | Pass. Every line of every recipe and the main screens were scanned in both languages. Dish names and "RASA" stay as they are. |
| Malaysia has 50 or more complete recipes without Load More | Pass: 57 |
| Popular cuisines | Pass: US, Japan, South Korea and Indonesia 20 each; China, Thailand, India and Italy 15 each |
| Other countries | Pass: 5 or more each, 52 countries in total |
| Photos show the right dish | 476 of 483 recipes have a photo that was looked at one by one. No photo is used twice. The other 7 show a neutral placeholder. |
| Load More downloads only the chosen country | Pass, with the packaged files on a test server |
| Load More from Google Drive through the live server, new design on the emulator | Pass for Malaysia: 57 to 65 recipes, still 65 in airplane mode after a restart |
| A real Gemini recipe in the new design | Pass on the emulator, in Malay |
| Viral Food: 50 recipes, 24 in the app and 26 from Google Drive | Pass: 24 to 50 with the files in Google Drive, read by the new server code on a PC. 43 have a photo. Every recipe is stored once and is also on its country's page. |
| Viral Food: featured list changed in the manifest only | Pass. The home page changed without a new app, and the missing recipes were downloaded. |
| Viral Food: remove downloads, download again | Pass on the emulator. Saved recipes stay. |
| No pork and no alcohol | Pass. Three recipes were removed, `npm test` refuses new ones, and AI recipes are told and checked. This is not a halal certificate: products from a shop must still be checked. |
| Share a recipe | Pass on the emulator: Android's share menu opens with the link. The link opens the recipe on a PC server without signing in. |
| No duplicates after repeated downloads | Pass |
| Downloaded recipes work offline | Pass on Android in airplane mode |
| Damaged file, lost connection, retry | Pass. Nothing is saved from a damaged file. |
| Existing data survives the update | Pass. A recipe saved in version 1.0 was still there after installing 2.0. |
| Builds and runs without critical errors | Pass on an Android emulator |

`npm test` repeats the automatic checks.

## Bugs fixed

- 103 of 105 old recipes mixed Malay into English. The word-by-word translator is gone.
- 88 of 105 old recipes shared a photo with another dish.
- Star ratings and calories were invented. They are removed.
- Login errors were hidden. They are now shown.
- React type definitions were missing, so mistakes in screens were not reported.
- Tapping the photo of a recipe card did nothing in the new design. Only the name worked. Found with a real touch on the emulator.
- The photo covered the word "Malaysia" on the Explore page when text was large.

## Not tested, or limited

- **Viral Food on the live server.** It needs the server version that has `/api/collections/viral`.
- **Real Google login**, and a real phone with this version.
- **The recipes have not been cooked.** They were written with AI assistance. Test them, and have a fluent speaker read
  the Malay, before a public release.
- **Allergens** come from the ingredient list, not from a laboratory or a dietitian.
- **United States** has no extra recipes, because the open source used has only two.
- **Android Room** is not used. The app is a web app inside Android, so its database is IndexedDB.
- **Android `strings.xml`** holds the few native texts. Screen text is in `src/utils/translations.ts`.
- The cooking timer's sound and vibration were not checked on a phone.
- The APK is a debug build. The Play Store needs a signed release build.
