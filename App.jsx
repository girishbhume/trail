// The app shell: holds the state, switches between screens, shows a short toast.
import { useEffect, useRef, useState } from 'react'
import { effortById } from './data.js'
import * as store from './state.js'
import { TabBar } from './components/ui.jsx'
import Trail from './screens/Trail.jsx'
import Log from './screens/Log.jsx'
import Squad from './screens/Squad.jsx'
import Invite from './screens/Invite.jsx'
import Me from './screens/Me.jsx'

export default function App() {
  const [state, setState] = useState(store.loadState)
  const [screen, setScreen] = useState('trail')
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  // Every change is written to localStorage right away.
  useEffect(function () { store.saveState(state) }, [state])

  // Clear the pending timer if the app ever unmounts.
  useEffect(function () {
    return function () { if (timer.current) clearTimeout(timer.current) }
  }, [])

  // Show a short message that removes itself after three seconds.
  function showToast(text) {
    if (timer.current) clearTimeout(timer.current)
    setToast(text)
    timer.current = setTimeout(function () { setToast(null) }, 3000)
  }

  // Changing screen always clears the message, so it never follows you.
  function go(next) {
    if (timer.current) clearTimeout(timer.current)
    setToast(null)
    setScreen(next)
  }

  const me = state.members.find(function (m) { return m.you }) || state.members[0]
  const readOnly = Boolean(state.snapshot)

  function saveStep(effortId) {
    const effort = effortById(effortId)
    setState(function (s) { return store.logStep(s, me.id, effortId) })
    go('trail')
    showToast('You moved the squad +' + effort.meters.toLocaleString('en-IN') + ' m')
  }

  function restToday() {
    setState(function (s) { return store.addRest(s, me.id) })
    go('trail')
    showToast('Rest day noted. The trail waits.')
  }

  function cheer(memberId) {
    setState(function (s) { return store.addCheer(s, me.id, memberId) })
    showToast('Cheer sent.')
  }

  function rename(name) {
    setState(function (s) { return store.renameMember(s, me.id, name) })
  }

  function reset() {
    setState(store.resetSquad())
    go('trail')
    showToast('Riverside Squad restored.')
  }

  function startOwn() {
    setState(store.clearSnapshot())
    go('trail')
    showToast('This is your squad now.')
  }

  const showTabs = screen === 'trail' || screen === 'squad' || screen === 'me'

  return (
    <div className="app">
      {toast ? <div className="toast">{toast}</div> : null}

      {screen === 'trail' ? (
        <Trail
          state={state}
          me={me}
          readOnly={readOnly}
          onOpenLog={function () { go('log') }}
          onRest={restToday}
          onStartOwn={startOwn}
        />
      ) : null}

      {screen === 'log' ? (
        <Log onSave={saveStep} onRest={restToday} onBack={function () { go('trail') }} />
      ) : null}

      {screen === 'squad' ? (
        <Squad
          state={state}
          me={me}
          readOnly={readOnly}
          onCheer={cheer}
          onInvite={function () { go('invite') }}
        />
      ) : null}

      {screen === 'invite' ? (
        <Invite state={state} onBack={function () { go('squad') }} />
      ) : null}

      {screen === 'me' ? (
        <Me
          state={state}
          me={me}
          readOnly={readOnly}
          onRename={rename}
          onInvite={function () { go('invite') }}
          onReset={reset}
          onStartOwn={startOwn}
        />
      ) : null}

      {showTabs ? <div className="fade" /> : null}
      {showTabs ? <TabBar screen={screen} onGo={go} /> : null}
    </div>
  )
}
