# Code walkthrough

This is written so you can explain the code out loud in an interview, and make a small
change on the spot without panicking.

Read it once end to end (about 15 minutes). Then open the app, click through it, and read
the files side by side. That is enough.

---

## 1. The one paragraph that explains the whole app

> The app keeps one object called `state`. It holds the squad: the members, every logged
> step, every rest day and every cheer. Every screen reads that one object and draws it.
> When someone taps a button, one small function in `state.js` returns a **new** copy of
> the state with that change, and `App.jsx` saves it to `localStorage`. The invite link is
> the same object squashed into text and put in the URL.

If you can say that paragraph, you can answer most questions.

---

## 2. The files, one by one

There are eleven source files. Five of them are screens.

### `index.html`

The page shell. It sets the phone viewport, the page title, a lime favicon, and loads the
Manrope font from Google Fonts. The only real line is the last one:

```html
<script type="module" src="/src/main.jsx"></script>
```

**Say this:** "This is the one HTML page. Everything else is React."

### `package.json`

Three scripts and two dependencies (React, React DOM). Vite is the build tool.

- `npm run dev` starts a local server with hot reload.
- `npm run build` writes the static `dist/` folder.
- `npm run preview` serves that built folder so you can check it.

**Say this:** "React for the UI, Vite to build it into plain files. No other libraries."

### `vite.config.js`

Eight lines. It switches on the React plugin and sets `base: './'`, which makes the built
files work from any folder, not only from a domain root.

### `src/main.jsx`

Mounts React onto the `<div id="root">` in the HTML, and imports the CSS once.

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
```

**Say this:** "The entry point. It puts the app inside the page."

### `src/App.jsx` (the manager)

This is the only file that knows which screen is showing.

- `const [state, setState] = useState(store.loadState)` loads the state once, from the
  invite link or from localStorage, or builds the sample squad.
- `const [screen, setScreen] = useState('trail')` is the router. It is a plain string:
  `'trail'`, `'log'`, `'squad'`, `'invite'`, `'me'`. No routing library.
- `useEffect(() => store.saveState(state), [state])` saves after every change. `saveState`
  does nothing when the state is a snapshot, so a link can never overwrite your own squad.
- `saveStep`, `restToday`, `cheer`, `rename`, `reset`, `startOwn` are the six things a
  person can do. Each one calls a function from `state.js` and, where it makes sense,
  moves to another screen and shows a toast.
- `showToast(text)` shows the small floating message and sets one three second timer to
  remove it. `go(screen)` changes the screen and clears any message at the same time, so a
  toast never follows you to the next screen.

**Say this:** "App.jsx owns the state and the current screen. Every user action is a small
function here that calls into state.js."

### `src/data.js` (the rules)

Two exported values and one helper.

- `EFFORTS`: the five small efforts. Each has an `id`, a `name`, a `note` and `meters`,
  which is how far the squad's marker moves.
- `TRAIL`: the route. `totalMeters` is 12000 and `checkpoints` are the five named points.
- `effortById(id)`: looks up one effort. Used when the app has to show what someone did.

**Say this:** "Every fixed number is here, so changing the game means changing one file."

### `src/state.js` (the engine)

The biggest file, and the most important one. It has five parts.

**1. Dates.** `dayKey()` returns today as `"2026-12-31"` using the phone's own timezone.
Every log and rest day is stamped with that string, so "did they move today?" is a string
comparison, not date maths. `dayLabel()` turns a stored day into "today", "yesterday" or
"3 days ago".

**2. The sample squad.** `createDemoState()` returns the starting state: four members
(Meera, Aarav and Dev marked `demo: true`) and nine seeded steps placed one, two and three
days ago. `makeLog()` builds one of those steps.

**3. Reading.** Small pure functions that answer questions about the state:
`totalMeters`, `memberMeters`, `movedOn`, `restOn`, `lastMoveDay`, `movedTodayCount`,
`cheersFor`, `hasCheered`, `nextCheckpoint`.

**4. Writing.** `logStep`, `addRest`, `addCheer`, `renameMember`. Each one returns a new
object instead of editing the old one:

```js
export function logStep(state, memberId, effortId) {
  const log = makeLog(memberId, effortId, 0)      // 0 = today
  return { ...state, logs: [...state.logs, log] } // new state, new logs array
}
```

That is what makes React redraw. If you pushed into the old array, React would not notice.

**5. The invite link.** `toSlim()` shrinks the state to short keys (`m` for members, `l` for
logs). `base64url()` turns that JSON into text that is safe inside a URL. `encodeInvite()`
does both. `decodeInvite()` does the reverse and marks the result with
`snapshot: { from, day }`. `stateFromUrl()` reads `?s=` on load, then removes it from the
address bar so a refresh does not import it twice.

**Say this:** "state.js is the model. Every rule about what a step is worth or what counts
as today lives here, so the screens stay dumb."

### `src/components/ui.jsx` (shared pieces)

- `Avatar`: a coloured circle with the first letter of a name.
- `Tag`: the little "you" and "demo" pills.
- `TrailIcon`, `SquadIcon`, `MeIcon`: three small hand-drawn SVGs. They take an `on` prop
  so the selected one turns lime.
- `TabBar`: the floating bottom bar. It takes the current screen and a `onGo` callback.

**Say this:** "These are the repeated bits. The bottom bar does not know anything about
fitness, it just draws three tabs."

### `src/screens/Trail.jsx` (home)

Reads the state and works out six things: total metres, the percentage, the next
checkpoint, how many people moved today, what you did today, and how long you have been
away. Then it draws four blocks: the trail card, the Today card, the who-has-moved strip,
and a small print line.

The one interesting function is `demoNames(state)`, which lists the sample friends by name
so the screen can say plainly that they are samples.

**Say this:** "The home screen does no maths of its own. It asks state.js and draws the
answers."

### `src/screens/Log.jsx` (log a rep)

The simplest screen. `useState('walk')` holds the selected effort, and the list is drawn
from `EFFORTS`. Tapping "Add to the trail" calls `onSave(picked)`, which App.jsx turns into
`logStep`.

**Say this:** "One piece of local state: which effort is selected. Everything else comes
from the list in data.js."

### `src/screens/Squad.jsx` (squad)

`todayText(state, memberId)` is the helper worth explaining: it returns the sentence under
each name. If there are logs for today it says what they did and how many metres. If there
is a rest mark it says "Resting today. Nothing lost." Otherwise it says how long ago they
last moved.

The Cheer button calls `onCheer(id)`, and once you have cheered someone it is disabled and
reads "Cheered".

**Say this:** "Each row is built from three small questions: did they move, are they
resting, or when did they last move."

### `src/screens/Invite.jsx` (invite)

`inviteUrl(state)` builds the link. `shorten()` cuts it down to the start and the end so it
fits on a phone screen, and the full link is kept in the `title` attribute. The Copy button
copies the full `url` with `navigator.clipboard.writeText`, and if the browser blocks that,
the screen tells the person to copy by hand.

**Say this:** "The link is the account. There is no server, so the state travels in the URL."

### `src/screens/Me.jsx` (you)

Your numbers: kilometres moved, days moved, rest days. Rest days are shown but never
subtracted from anything, which is the whole point of the product. It also has the rename
input, "Copy invite link" and "Reset the sample squad".

### `src/styles.css`

All the design. The six colours and the font are CSS variables at the top, so the theme is
in one place:

```css
:root {
  --bg: #050706;        /* page background */
  --glow: #101A10;      /* the soft glow at the top */
  --card-a: #151F16;    /* card gradient start */
  --card-b: #0E1410;    /* card gradient end */
  --accent: #B7FF00;    /* lime */
  --text: #F4F7F2;
  --text-2: #A4AEA5;
}
```

`.app` is the phone. On a wide screen a media query gives it a fixed 430 x 844 size with
rounded corners and a shadow, so a laptop shows a phone instead of a stretched page.

---

## 3. The shape of the state

Learn this and you can answer any data question.

```js
{
  version: 1,
  squad:   { name: 'Riverside Squad', trail: 'Riverside Loop' },
  members: [{ id: 'm1', name: 'Meera', color: '#7CE7C0', you: false, demo: true }, ...],
  logs:    [{ id, memberId, effortId, meters, day: '2026-12-30', at: '...' }, ...],
  rests:   [{ id, memberId, day: '2026-12-31' }, ...],
  cheers:  [{ id, fromId, toId, day: '2026-12-31' }, ...],
  snapshot: null            // or { from: 'Meera', day: '2026-12-31' }
}
```

- `logs` is the only place progress comes from. Total metres is the sum of `logs[].meters`.
- `members[].you` marks which member is the person using the phone.
- `snapshot` is set only when the app was opened from an invite link.

---

## 4. Three flows, step by step

### Logging a step

1. Person taps "Log today's step" on Trail. `App.jsx` sets the screen to `'log'`.
2. They pick an effort. `Log.jsx` stores the id locally.
3. They tap "Add to the trail". `Log.jsx` calls `onSave(picked)`.
4. `App.saveStep` calls `store.logStep(state, me.id, effortId)`.
5. `logStep` makes a log stamped with today, adds it to `logs`, and removes any rest mark
   for today (you cannot be resting and moving on the same day).
6. `setState` gets the new object, React redraws, the `useEffect` saves it to localStorage.
7. The screen goes back to Trail and shows a toast with the metres added.

### Opening an invite link

1. The URL has `?s=<code>`.
2. `loadState()` calls `stateFromUrl()`, which reads the code and calls `decodeInvite()`.
3. `decodeInvite` reverses base64, parses the JSON, rebuilds members and logs, and adds
   `snapshot: { from, day }`.
4. `stateFromUrl` removes `?s=` from the address bar.
5. `App` sees `state.snapshot` is set, so it treats the app as read-only: no logging, no
   cheering, and one lime action, "Start my own squad".
6. The snapshot is never written to localStorage. `saveState` returns early whenever
   `state.snapshot` is set, so the squad already saved on this phone stays untouched.
7. Leaving the snapshot, either by opening the plain URL again or by tapping "Start my own
   squad", calls `clearSnapshot()`. It returns `readSaved()` if there is a saved squad, so
   you land back on your own trail, with your steps, your logging button and your rest-day
   button. Only a first-time visitor with nothing saved gets a fresh squad.

### Why there is no backend

The squad is small: four members and a few dozen steps is under a kilobyte of JSON, which
is why it fits in a URL. That makes the whole product work with no server, no login and no
cost. The trade-off is that it is a snapshot, and the app says so on screen.

---

## 5. Six small changes you can make live

Practise each once. They are all one or two lines.

**1. Change what a walk is worth.** `src/data.js`, the `walk` row: `meters: 900` becomes
`meters: 1200`. Rebuild, the trail jumps further.

**2. Add a sixth effort.** `src/data.js`, add a row inside `EFFORTS`:

```js
{ id: 'stairs', name: '5 min stairs', note: 'Any staircase', meters: 400 },
```

The Log screen draws it automatically, because it maps over `EFFORTS`.

**3. Make the trail longer.** `src/data.js`, `totalMeters: 12000` becomes `20000`. Also
change the last checkpoint's `at` to `20000` if you want the maths to stay tidy.

**4. Change the accent colour.** `src/styles.css`, `--accent: #B7FF00` becomes
`#7CE7C0`. Everything lime follows, including the selected tab and the buttons.

**5. Rename the app.** `src/screens/Trail.jsx`, `Squad.jsx` and `Me.jsx` each have
`<span className="wordmark">trail</span>`. Change the text in all three.

**6. Change the message for someone coming back.** `src/screens/Trail.jsx`, find
`' days away. Nothing lost. Pick anything small.'` and change the words. It only shows when
the person has not logged for two days or more.

---

## 6. Questions they will probably ask

**"Why localStorage?"**
Because the brief says no login, no backend and no API keys. localStorage is the only
storage a static page has. It is per browser, so it is honest for a demo, and the invite
link is how state moves between devices.

**"Why is the invite link a URL parameter and not a hash?"**
Either works. A query parameter survives more sharing paths (some chat apps cut anything
after a `#`) and it is easy to read. The app removes it after loading so a refresh does not
re-import the snapshot.

**"Why does each action return a new object?"**
React only redraws when it sees a new reference. Mutating the old object would change the
data but not the screen.

**"Why is progress in metres if people do squats?"**
The metres are the game's way of moving one shared marker, not a measurement of exercise.
The app says that in small print on the home screen. A real version would need per-person
effort scales, and I would rather not fake precision.

**"Why no streaks?"**
A streak is the exact mechanic that makes people quit after a missed day. The squad's
marker never resets, so coming back on day five costs nothing. That is the product bet.

**"What would you build next?"**
A tiny backend for live sync, then push notifications for cheers. After that, a form check
that runs on the phone, so the app can help without sending video anywhere.

**"Where does the AI come in?"**
In building it: an AI agent wrote the first draft of the code, and I reviewed it, tested
it and changed what was wrong. See `AI_NOTES.md`. In the product, deliberately nothing yet,
because an AI feature needs a key and a server, and this build must run with neither.

**"What is the weakest part?"**
The snapshot invite. It looks like sharing but it is a copy. It is the first thing I would
replace with real sync.

---

## 7. If you get stuck in the interview

Say what you know and where you would look. For example: "That is in state.js, the section
called reading. Let me open it." Opening the file and reading it out loud is a good answer.
Guessing is not.
