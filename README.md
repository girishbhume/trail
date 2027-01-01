# trail

A mobile-first fitness app where friends walk one shared trail together.

**Theme: every rep moves you forward.**

---

## What it is

`trail` is built for people who are just starting to get fit. Instead of tracking one
person's streak, it puts the whole squad on one route.

- Every member logs one small effort a day: a 10 minute walk, 20 squats, a stretch.
- Each effort moves the **squad's** marker forward along a shared trail (12 km, four checkpoints).
- Nobody falls behind, because the marker belongs to the squad, not to a person.
- Missing a day does not break anything. There is no streak to break. The trail waits and
  moves again the next time anybody moves.
- No calorie counting, no leaderboards, no "you failed" screens.

It is a companion, not an instructor. On a busy day the app offers a five minute stretch
and calls that a full day.

## Screens

| Screen | What it does |
| --- | --- |
| Trail (home) | Shared progress, next checkpoint, who has moved today, one main action |
| Log a step | Five small efforts, each worth some metres on the trail |
| Squad | Each member's effort today, a Cheer button, and the invite card |
| Invite | A share link that carries the whole squad inside the URL |
| Me | Your own numbers, your name, how it works, reset |

## Run it

Needs Node 18 or newer.

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). To see the phone layout,
open dev tools and set the device to iPhone 14 (390 x 844). On a laptop the app also
renders as a centred 430 px phone frame, so it never stretches.

Production build:

```bash
npm run build
npm run preview
```

`npm run build` writes a static `dist/` folder. That folder is the whole app.

## Deploy it

### Option 1: drag and drop (no account setup, no CLI)

1. Run `npm run build`.
2. Go to https://vercel.com/new
3. Drag the `dist` folder onto the page.
4. Vercel gives you a live link in about 20 seconds.

`netlify.com/drop` works the same way if you prefer Netlify.

### Option 2: from PowerShell

One command per line, do not join them:

```powershell
cd C:\path\to\trail-app
npm install
npm run build
npx vercel --prod
```

The first run asks you to log in and confirm the settings. Accept the defaults: Vercel
detects Vite, build command `npm run build`, output folder `dist`.

## Demo data vs real data

Everything on first open is seeded sample data:

- Meera, Aarav and Dev are **fictional** sample friends. They are marked `demo` on the
  Squad screen and named as samples on the home screen. No real person's data is used.
- The seeded steps are dated relative to today, so the squad always looks alive.
- "Girish" is the app's own user. Change it on the Me screen.

Everything you do is real, but local:

- Steps, rest days, cheers and your name are saved in `localStorage` on that one browser.
- Nothing is uploaded anywhere. There is no account, no server and no analytics.
- "Reset the sample squad" on the Me screen clears your changes and re-seeds.

## The invite link

The invite link is the interesting part, because there is no server.

1. The whole squad (members, every logged step, every rest day) is packed into a small
   JSON object.
2. That JSON is turned into base64 text and put in the URL: `?s=<code>`.
3. Opening the link on another phone decodes the code and shows the same squad, the same
   trail and the same kilometres.
4. That view is read-only and labelled as a snapshot, with one action: "Start my own squad".

It is a snapshot, not live sync. Steps logged on the other phone stay on that phone.

Opening a link never changes the squad saved on your own phone. The snapshot is read from the
URL and is not stored, so going back to the plain address returns you to your own trail
exactly as you left it.

## What is not built yet

- **Live sync.** Needs a small backend (Supabase or Firebase would do). Then a cheer
  arrives as a push notification and the trail updates for everyone.
- **Real accounts.** Today the link is the account.
- **More than one trail.** Only Riverside Loop exists, and it is fixed.
- **Photos or voice notes** with a step.
- **AI features.** The brief lists form feedback and meal logging from a photo. Both need
  a model call and an API key, and this build must run with no keys, so they were left out
  on purpose. The next step is a form check that runs on-device.
- **Accessibility pass.** Colour contrast of the fine print and a screen-reader pass still
  need doing.

## Project structure

```
trail-app/
  index.html            page shell, Manrope font link
  package.json          scripts and dependencies
  vite.config.js        Vite + React config
  src/
    main.jsx            mounts React
    App.jsx             state, screen switching, toast
    styles.css          design tokens and all layout
    data.js             the five efforts and the trail
    state.js            sample squad, localStorage, actions, invite codec
    components/ui.jsx   avatar, tags, icons, bottom bar
    screens/            Trail, Log, Squad, Invite, Me
  dist/                 the built app, ready to drag onto Vercel
```

## Design tokens

| Token | Value |
| --- | --- |
| App background | `#050706` |
| Glow from the top | `#101A10` |
| Cards | `#0E1410` to `#151F16` |
| Accent | `#B7FF00` |
| Main text | `#F4F7F2` |
| Secondary text | `#A4AEA5` |
| Font | Manrope (Google Fonts), 800 for headings and big numbers |
| Card borders | 1 px white at 9% opacity, radius 15 to 20 px |
| Main button | solid `#B7FF00`, text `#101800`, full width, radius 14 px |
| Second button | dark, nearly transparent, thin light border |
| Bottom bar | floating glass, selected item in lime |

## Credits

- Built with React 18 and Vite 5. No UI library, no template, no borrowed components.
- Font: **Manrope** by Mikhail Sharanda, SIL Open Font License, served by Google Fonts.
- Icons: four small SVGs drawn for this project, in `src/components/ui.jsx`.
- Numbers in the brief (the PureGym survey, the JMIR study) are quoted from the SKG Round 2
  guide, not reproduced in the app.
- Built with an AI coding agent (see `AI_NOTES.md` for exactly what it did and what was
  checked by hand).

## Disclaimer

`trail` is a habit game. Distances are the game's way of moving a marker, not a measurement
of exercise, calories or health. Nothing in the app is medical advice.
