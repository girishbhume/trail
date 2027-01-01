// All app state in one place: the starting squad, saving to localStorage, the
// small actions (log, rest, cheer) and the invite-link encoder.
import { TRAIL, effortById } from './data.js'

const KEY = 'trail.state.v1'
const DAY_MS = 24 * 60 * 60 * 1000

/* ---------- dates ---------- */

// A local date as "YYYY-MM-DD". Used as the day stamp on every log and rest.
export function dayKey(date) {
  const d = date ? new Date(date) : new Date()
  const pad = function (n) { return String(n).padStart(2, '0') }
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

function keyDaysAgo(n) {
  return dayKey(new Date(Date.now() - n * DAY_MS))
}

export function daysBetween(fromDay, toDay) {
  const a = new Date(fromDay + 'T00:00:00')
  const b = new Date((toDay || dayKey()) + 'T00:00:00')
  return Math.round((b - a) / DAY_MS)
}

// "today" / "yesterday" / "3 days ago"
export function dayLabel(day) {
  const d = daysBetween(day)
  if (d <= 0) return 'today'
  if (d === 1) return 'yesterday'
  return d + ' days ago'
}

let seq = 0
function uid(prefix) {
  seq += 1
  return prefix + '-' + Date.now().toString(36) + '-' + seq
}

/* ---------- the starting squad ---------- */

function makeLog(memberId, effortId, daysAgo) {
  const effort = effortById(effortId)
  return {
    id: uid('log'),
    memberId: memberId,
    effortId: effortId,
    meters: effort.meters,
    day: keyDaysAgo(daysAgo),
    at: new Date().toISOString(),
  }
}

// First open shows a squad that already has a few days behind it.
// Meera, Aarav and Dev are sample people, not real users.
export function createDemoState() {
  const members = [
    { id: 'm1', name: 'Meera',  color: '#7CE7C0', you: false, demo: true },
    { id: 'm2', name: 'Aarav',  color: '#8AB4FF', you: false, demo: true },
    { id: 'm3', name: 'Dev',    color: '#FFB86B', you: false, demo: true },
    { id: 'm4', name: 'Girish', color: '#B7FF00', you: true,  demo: false },
  ]
  const logs = [
    makeLog('m1', 'walk', 1),
    makeLog('m2', 'walk', 0),
    makeLog('m2', 'stretch', 1),
    makeLog('m2', 'walk', 2),
    makeLog('m3', 'squats', 0),
    makeLog('m3', 'walk', 2),
    makeLog('m4', 'walk', 1),
    makeLog('m4', 'squats', 2),
  ]
  return {
    version: 1,
    squad: { name: 'Riverside Squad', trail: TRAIL.name },
    members: members,
    logs: logs,
    rests: [],
    cheers: [],
    snapshot: null,
  }
}

/* ---------- reading the state ---------- */

export function totalMeters(state) {
  return state.logs.reduce(function (sum, log) { return sum + log.meters }, 0)
}

export function memberMeters(state, memberId) {
  return state.logs
    .filter(function (l) { return l.memberId === memberId })
    .reduce(function (sum, l) { return sum + l.meters }, 0)
}

export function movedOn(state, memberId, day) {
  const d = day || dayKey()
  return state.logs.some(function (l) { return l.memberId === memberId && l.day === d })
}

export function restOn(state, memberId, day) {
  const d = day || dayKey()
  return state.rests.some(function (r) { return r.memberId === memberId && r.day === d })
}

export function lastMoveDay(state, memberId) {
  const days = state.logs
    .filter(function (l) { return l.memberId === memberId })
    .map(function (l) { return l.day })
    .sort()
  return days.length ? days[days.length - 1] : null
}

export function movedTodayCount(state) {
  return state.members.filter(function (m) { return movedOn(state, m.id) }).length
}

export function cheersFor(state, memberId) {
  const today = dayKey()
  return state.cheers.filter(function (c) { return c.toId === memberId && c.day === today }).length
}

export function hasCheered(state, fromId, toId) {
  const today = dayKey()
  return state.cheers.some(function (c) {
    return c.fromId === fromId && c.toId === toId && c.day === today
  })
}

// The next checkpoint the squad has not reached yet.
export function nextCheckpoint(meters) {
  const found = TRAIL.checkpoints.find(function (c) { return c.at > meters })
  return found || TRAIL.checkpoints[TRAIL.checkpoints.length - 1]
}

/* ---------- changing the state (each one returns a new state) ---------- */

export function logStep(state, memberId, effortId) {
  const log = makeLog(memberId, effortId, 0)
  return Object.assign({}, state, {
    logs: state.logs.concat([log]),
    // Logging today cancels a "resting today" mark: the day is decided by what happened.
    rests: state.rests.filter(function (r) {
      return !(r.memberId === memberId && r.day === log.day)
    }),
  })
}

export function addRest(state, memberId) {
  const already = restOn(state, memberId)
  if (already) return state
  return Object.assign({}, state, {
    rests: state.rests.concat([{ id: uid('rest'), memberId: memberId, day: dayKey() }]),
  })
}

export function addCheer(state, fromId, toId) {
  if (hasCheered(state, fromId, toId)) return state
  return Object.assign({}, state, {
    cheers: state.cheers.concat([{ id: uid('cheer'), fromId: fromId, toId: toId, day: dayKey() }]),
  })
}

export function renameMember(state, memberId, name) {
  const clean = name.trim().slice(0, 18)
  if (!clean) return state
  return Object.assign({}, state, {
    members: state.members.map(function (m) {
      return m.id === memberId ? Object.assign({}, m, { name: clean }) : m
    }),
  })
}

/* ---------- invite link ---------- */

// A small copy of the squad, short enough to sit in a URL.
function toSlim(state) {
  const index = {}
  state.members.forEach(function (m, i) { index[m.id] = i })
  return {
    v: 1,
    n: state.squad.name,
    t: state.squad.trail,
    d: dayKey(),
    m: state.members.map(function (m) {
      return { n: m.name, c: m.color, y: m.you ? 1 : 0 }
    }),
    l: state.logs.map(function (l) {
      return [index[l.memberId], l.effortId, l.day]
    }),
    r: state.rests.map(function (r) {
      return [index[r.memberId], r.day]
    }),
  }
}

function base64url(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  bytes.forEach(function (b) { binary += String.fromCharCode(b) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64url(code) {
  const padded = code.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded + '==='.slice((padded.length + 3) % 4))
  const bytes = Uint8Array.from(binary, function (c) { return c.charCodeAt(0) })
  return new TextDecoder().decode(bytes)
}

export function encodeInvite(state) {
  return base64url(JSON.stringify(toSlim(state)))
}

// Turns a link code back into a state we can show. Read-only snapshot.
export function decodeInvite(code) {
  try {
    const slim = JSON.parse(fromBase64url(code))
    if (!slim || slim.v !== 1 || !Array.isArray(slim.m)) return null
    const members = slim.m.map(function (m, i) {
      return {
        id: 's' + i,
        name: m.n,
        color: m.c,
        you: m.y === 1,
        demo: m.y !== 1,
      }
    })
    const logs = (slim.l || []).map(function (row) {
      const member = members[row[0]]
      const effort = effortById(row[1])
      if (!member || !effort) return null
      return {
        id: uid('log'),
        memberId: member.id,
        effortId: row[1],
        meters: effort.meters,
        day: row[2],
        at: new Date().toISOString(),
      }
    }).filter(Boolean)
    const rests = (slim.r || []).map(function (row) {
      const member = members[row[0]]
      if (!member) return null
      return { id: uid('rest'), memberId: member.id, day: row[1] }
    }).filter(Boolean)
    const owner = members.find(function (m) { return m.you })
    return {
      version: 1,
      squad: { name: slim.n || 'Squad', trail: slim.t || TRAIL.name },
      members: members,
      logs: logs,
      rests: rests,
      cheers: [],
      snapshot: { from: owner ? owner.name : 'a friend', day: slim.d || dayKey() },
    }
  } catch (err) {
    return null
  }
}

export function inviteUrl(state) {
  const base = window.location.origin + window.location.pathname
  return base + '?s=' + encodeInvite(state)
}

// Reads ?s=... from the address bar. Removes it afterwards so a refresh does
// not re-import the snapshot and "start my own squad" actually sticks.
export function stateFromUrl() {
  const params = new URLSearchParams(window.location.search)
  const code = params.get('s')
  if (!code) return null
  const decoded = decodeInvite(code)
  if (!decoded) return null
  try {
    window.history.replaceState({}, '', window.location.pathname)
  } catch (err) {
    // Some browsers block history changes on file:// - the link still works.
  }
  return decoded
}

/* ---------- storage ---------- */

// The saved squad, or null if there is none. Never touches the URL.
export function readSaved() {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.version === 1 && Array.isArray(parsed.members)) {
      // An older build could save a snapshot as if it were the squad. That is not
      // this phone's squad, so treat it as no save at all and start fresh.
      if (parsed.snapshot) return null
      // Older saves carry the old squad name. Keep the steps, fix the label.
      if (parsed.squad && parsed.squad.name === 'Demo squad') {
        parsed.squad = Object.assign({}, parsed.squad, { name: 'Riverside Squad' })
      }
      return parsed
    }
  } catch (err) {
    // Private mode or corrupt data: there is nothing to restore.
  }
  return null
}

export function loadState() {
  // A link is a view of someone else's squad. It is read from the URL and is
  // never written to storage, so it cannot replace the squad on this phone.
  const fromLink = stateFromUrl()
  if (fromLink) return fromLink
  return readSaved() || createDemoState()
}

export function saveState(state) {
  // A snapshot belongs to the URL. Saving it would overwrite the real squad.
  if (state.snapshot) return
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch (err) {
    // Storage full or blocked. The app still works for this session.
  }
}

// Leaving a snapshot: go back to the saved squad if there is one, otherwise
// start a fresh one, exactly as a first-time visitor would.
export function clearSnapshot() {
  return readSaved() || createDemoState()
}

export function resetSquad() {
  return createDemoState()
}
