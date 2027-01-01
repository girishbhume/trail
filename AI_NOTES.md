# AI notes

An honest record of what the AI did, what I checked, and what I changed.

---

## 1. Tools I used

| Tool | What it did |
| --- | --- |
| An AI coding agent (Instinct, running on Claude) | Read the Round 2 guide, wrote all the code, wrote these documents, wrote the video script |
| The same agent with a headless browser (Chrome) | Built the app, took the screenshots at a 390 x 844 phone size, clicked through every flow |
| Node 22, npm, Vite 5, React 18 | Build and local server |
| Google Fonts | Manrope, the free stand-in for Gilroy named in the brief |
| pdftotext | Read the guide PDF so the agent worked from the exact text, not a summary |

No design template, no UI kit, no starter theme and no borrowed components. React and Vite
come from npm; everything in `src/` was written for this project.

## 2. The prompts that mattered

These are the real instructions, shortened only where they repeated the guide.

**Prompt 1, read the brief properly**

> Read the attached guide PDF first, in full. Everything you produce must satisfy it.
> Create a mobile-first fitness app that friends use together and don't give up on, for
> people just starting their fitness journey. Theme line: "Every rep moves you forward".
> It must be a supportive companion, not a strict instructor, and must work on busy days
> as well as good ones.

**Prompt 2, the concept (already agreed with me before the build)**

> A shared squad journey. Every member logs one small daily effort (a 10 minute walk, 20
> squats, a stretch), and each rep moves the whole squad's progress forward along one
> shared route, like walking a trail together. Nobody falls behind, because the journey
> belongs to the squad. Missing a day does not break a streak; the squad simply waits and
> moves again the next day. No guilt mechanics, no calorie counting, no leaderboards that
> shame people.

**Prompt 3, the hard constraints**

> Mobile-first, opens in any browser with no login, no install, no APK. On a laptop it must
> still render as a phone-width layout, centred. Static front end only: no backend, no API
> keys, no secrets in the code, no third-party sign-up. Persist state in localStorage. The
> squad is seeded with a few demo friends so it looks alive on first open, clearly marked
> as demo. The invite flow must work without a server: generate a share link that carries
> the squad state, so opening it on another device shows the same squad and progress
> snapshot.

**Prompt 4, the design tokens**

> Design tokens are exact and scored: app background #050706, top glow #101A10, cards
> #0E1410 to #151F16, accent #B7FF00, main text #F4F7F2, secondary text #A4AEA5. Font
> Manrope, bold headings and large numbers. Card borders thin, white at about 9% opacity,
> radius 15-20px. Main button solid lime with #101800 text, full width, radius about 14px.
> Second button dark, nearly transparent, thin light border. Floating glass-style bottom bar
> with the selected item in lime. One clear main action per screen.

**Prompt 5, verify it like a reviewer**

> Run the build. If it does not build, fix it. Open the built app at a 390x844 viewport,
> take screenshots of every main screen, and look at them yourself: the layout must be
> phone-width, nothing overlapping or cut off, colours matching the tokens, one clear
> action per screen. Check the invite link round-trip actually shows the squad on a fresh
> load. Confirm there are no keys or secrets anywhere in the source.

**Prompt 6, honesty**

> Which AI tools were used, the key prompts, what was generated versus what was checked or
> fixed by hand. Be truthful and specific.

## 3. Generated vs checked

### Written by the AI, unchecked by a human yet

- All eleven source files, `package.json`, `vite.config.js`, `index.html`.
- All screen copy. Every sentence in the app.
- `README.md`, `CODE_WALKTHROUGH.md`, `AI_NOTES.md`, `DEMO_VIDEO_SCRIPT.md`, `ONE_PAGE_NOTE.pdf`.
- The sample squad (Riverside Squad): Meera, Aarav and Dev are invented people with invented steps.

### Checked by running it, not by trusting it

| Check | How | Result |
| --- | --- | --- |
| It builds | `npm install` then `npm run build` | Passes, `dist/` written |
| It runs | served `dist/` on a local port, loaded it in headless Chrome | Loads, no console errors |
| Phone layout | 390 x 844 viewport, screenshots of every screen | Phone width, no horizontal scroll (390 = 390) |
| Nothing cut off | read all fourteen screenshots by eye | Fixed six problems, listed below |
| Colours | compared the CSS variables against the brief | Exact six values, nothing else used |
| Invite link | opened the generated link in a clean browser profile with no storage | Same squad, same kilometres, snapshot banner shown |
| No secrets | searched the source for key, token, secret, password, api, http | No keys, no network calls, no analytics |
| No real data | read every seeded name and number | All fictional |

### Fixed after looking at the screenshots

1. The confirmation toast sat on top of the header, then on top of the footnote. It is now a
   floating card over the content, so the header never moves.
2. The squad rows were too tall, so the invite card fell below the fold. Rows are now one
   line with the Cheer button on the right; the whole squad and the invite card fit one
   screen.
3. The back arrow and the screen title were pushed to opposite edges. They now sit together.
4. The invite link filled five lines and looked broken. It now shows the start and the end
   with an ellipsis, and the Copy button still copies the full address.
5. The invite-link view showed "Start my own squad" twice. The banner now explains and the
   Today card carries the single action.
6. The missed-day state looked identical to a normal day on the home screen. Added one line
   that only appears after two or more days away: "4 days away. Nothing lost. Pick anything
   small."

## 4. What the AI got wrong on the first pass

Worth saying out loud if you are asked, because it is the honest part.

- It first put the toast at the top of the screen, over the wordmark. It looked fine in code
  and wrong in the screenshot. The second attempt, a strip in the layout, then failed on the
  live site because it never left.
- It made the invite link readable in full, which is correct for a developer and wrong for a
  phone.
- It left the missed-day case invisible on the home screen, even though that case is the
  whole idea.
- It wrote a snapshot view with two identical buttons.
- It saved the snapshot over the real squad, which lost the person's own trail. Only a test
  that walked the whole path, link then back, caught it.

The first four were caught by looking at the rendered screens. The storage bug was caught by
walking the full path in one browser session. Screenshots catch layout, a walkthrough catches
state.

## 5. What the AI did not do

- **No AI feature inside the app.** The guide lists form feedback and meal logging from a
  photo as examples. Both need a model call and an API key, and the brief forbids keys and
  a backend. Faking one would have been dishonest, so the product has no AI in it, and the
  README says what the next step would be.
- **No live sync.** The invite link is a snapshot. It is labelled as a snapshot in the app,
  the README and the one-page note.
- **No deployment.** The app has not been put online by the AI. The deploy steps are in the
  README and take about two minutes.
- **No video.** The script exists; the recording is mine to do.

## 6. What I still have to do myself

1. Read `CODE_WALKTHROUGH.md` once and try change number 1 (the metres of a walk) so I can
   do it live.
2. Deploy `dist/` and test the link on my own phone, including opening an invite link in a
   second browser.
3. Record the three minute demo from `DEMO_VIDEO_SCRIPT.md` in my own voice. The script is
   a draft; where a line does not sound like me, I will say it my way.
4. Read `ONE_PAGE_NOTE.pdf` and correct anything that is not how I would put it.
