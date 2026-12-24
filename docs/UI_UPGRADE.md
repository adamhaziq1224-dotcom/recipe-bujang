# Interface upgrade: summary, 24 December 2026

Branch `ui-interaction`, cut from `recipe-upgrade` at 08f70d5 and brought up to date with ef16b49 (89 more photos, leaf icon).
The server and the app id are unchanged.

RASA is a React app inside an Android shell (Capacitor). Jetpack Compose would need a full rewrite, which the brief
rules out, so the same behaviour is built with web animation, touch gestures and a small Android plugin for touch feedback.

## What changed, by section of the brief

| Section | Result |
|---|---|
| 1. Home | Large food photos to swipe through, with an overlapping recipe card. Country circles that end with "Other countries". Green bar that shrinks to a search button while scrolling. |
| 2. Explore | Malaysia banner, popular cuisine cards, region filter, and a two-column A to Z grid of all 51 countries with search. Counts come from the database. |
| 3. AI Pantry | "What can I cook?" with the pantry count, Use my pantry, ingredient chips, cuisine cards, servings and time. Waiting page with real elapsed time and Cancel. Error page with Try again. |
| 4. AI recipe | Same page as other recipes, marked as AI, with tabs, tick boxes, Start cooking, Save and a food safety note. |
| 5. My Pantry | Small ingredient buttons first, full list behind Manage. Category filters, swipe to edit or remove, undo, low stock, "Cook now" and "A few ingredients short" by country, shopping list. |
| 6. Navigation | Floating dock with a gliding shape. Tapping the current tab still scrolls to the top. |
| 7. Interactions | Spring buttons, photo that moves from card to recipe, bookmark pop, sheets that close with a swipe, long-press menu, tab motion, quick preview, pull to refresh, cooking progress, touch feedback, messages with Undo. |
| 8. Photos | Skeleton, crossfade, Try again, automatic retry when the internet is back, and a neutral drawing by type of dish. |
| 9. Performance | Long lists are drawn in parts, cards off the screen are skipped, and a message or tab change no longer redraws every card. |
| 10. Existing functions | Kept. See the checks below. |
| 11. Delivery | Source on this branch, debug APK, this summary. |

Also added on request: the dashboard behind the RASA logo, tagline, YouTube button at the top of a recipe, and the
user's own star rating with a true review count (0 or 1).

## Decisions worth knowing

- **AI servings and time** are written in front of the ingredient text, so the server that is online now understands them.
- **AI photos:** only when the full name of a dish in the app is in the AI title, and always labelled as a serving suggestion.
- **Low stock** uses the amount the user typed. Usual levels are in `USUAL_LOW` in `src/logic/pantry.ts`, and each item can have its own level.
- **New data** (shopping list, warning level, touch setting) is optional or stored under a new name, so older data still opens.
- **Touch feedback** uses Android's own effects, so it is silent when the phone's touch feedback is off.
- The launcher icon and opening screen changed from olive to emerald.

## Checked

| Check | Result |
|---|---|
| `npx tsc --noEmit`, `npm run build`, `npm test` | Pass |
| English and Malay on 17 screens and windows: no text from the other language | Pass, at 320 px |
| 320, 360 and 390 px wide: nothing wider than the screen | Pass |
| Large text (1.3) and "remove animations" | Pass on Android. No animation runs. |
| Pull to refresh, swipe, long press, closing a sheet by swiping, Back button | Pass with touch input on an Android emulator |
| Airplane mode, and data kept after closing and updating the app | Pass on the emulator |
| Load More, failed photo, retry | Pass in the browser with the packaged files |
| AI: waiting, cancel, error, retry, result, save, cook | Pass with a **sample answer** |

## Not done or not checked

- A real Gemini answer, Google sign-in and a real phone. The debug APK has no `google-services.json`, so Google sign-in does not work in it.
- 60 frames per second was a goal in the design but was **not measured**. The emulator has no graphics card.
- Vibration was sent to Android correctly, but an emulator cannot be felt.
- Pantry amounts are not compared with recipe amounts, as before.
- Something typed by the user, for example "petai", has one name in both languages.
- Without a Gemini key the server still answers with a message for developers. Commit 521e078 on `design` has a fix.
