// One Socket.IO connection to the API for the whole app: the server pushes news, the app
// still loads data over HTTP. (HTTP for asking, the socket for "something changed".)
//
// Who is on the other end:
// - Guest (no token): gets public news (`products:changed`).
// - Logged in: the token goes in the handshake (`auth`, a browser can't add headers to a
//   socket); the server puts this socket in the user's private room (`order:paid`).
// The server checks the token only when the socket connects, so the socket reconnects when
// the person changes (login / logout), not when the access token is merely refreshed.

import { io, type Socket } from 'socket.io-client'
import { getAccessToken, getStatus, refreshSession, sessionStore } from '@/features/auth/session'
import { API_URL } from '@/lib/config'

/** What the server can send (see the backend's utils/socket.utils.ts) */
export type ServerEvents = {
  'products:changed': (event: {
    action: 'created' | 'updated' | 'deleted'
    productId: number
  }) => void
  'order:paid': (event: { orderId: number; total: number }) => void
}

export const socket: Socket<ServerEvents> = io(API_URL, {
  // Wait until we know who is logged in (a saved login may still be restoring)
  autoConnect: false,
  // A function, so every connect and reconnect sends the token as it is right now
  auth: (send) => {
    const token = getAccessToken()
    send(token ? { token } : {})
  },
})

// --- Status, for React (useSyncExternalStore) ---

export type SocketStatus = 'connecting' | 'connected' | 'offline'

let status: SocketStatus = 'connecting'
const listeners = new Set<() => void>()

function setStatus(next: SocketStatus) {
  status = next
  listeners.forEach((listener) => listener())
}

export const socketStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  getStatus: () => status,
}

socket.on('connect', () => {
  triedRefresh = false
  setStatus('connected')
})
// Socket.IO retries by itself after a lost connection (`socket.active` stays true)
socket.on('disconnect', () => setStatus(socket.active ? 'connecting' : 'offline'))

// --- A refused handshake ---

// The server refuses an expired access token (15 min) like a 401. That happens when the
// socket reconnects after a network drop long after login. Socket.IO doesn't retry a refused
// handshake, so: refresh once, then connect again. If the refresh fails the session ends,
// and the login watcher below reconnects as a guest.
let triedRefresh = false

socket.on('connect_error', async (error) => {
  if (socket.active) {
    // Server down or offline: Socket.IO keeps retrying on its own
    setStatus('connecting')
    return
  }
  setStatus('offline')
  if (getStatus() === 'loggedIn' && !triedRefresh) {
    triedRefresh = true
    if (await refreshSession()) socket.connect()
  } else if (import.meta.env.DEV) {
    console.warn('Socket refused:', error.message)
  }
})

// --- Follow the login ---

type Identity = 'guest' | 'user'
let connectedAs: Identity | null = null

function followSession() {
  const session = getStatus()
  if (session === 'restoring') return
  const identity: Identity = session === 'loggedIn' ? 'user' : 'guest'
  if (identity === connectedAs) return // a refreshed token is the same person: keep the socket
  connectedAs = identity
  triedRefresh = false
  // A new handshake with the new token (or none): joins or leaves the private room
  socket.disconnect().connect()
}

sessionStore.subscribe(followSession)
followSession()

// Editing this file in `yarn dev` loads a new copy: close the old socket first
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    socket.disconnect()
  })
}
