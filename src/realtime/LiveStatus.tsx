import { useSyncExternalStore } from 'react'
import { socketStore, type SocketStatus } from '@/realtime/socket'

const labels: Record<SocketStatus, string> = {
  connected: 'Live updates on',
  connecting: 'Connecting to live updates…',
  offline: 'Live updates off',
}

/** A small dot + text: is the live connection to the server up? */
export function LiveStatus() {
  const status = useSyncExternalStore(socketStore.subscribe, socketStore.getStatus)
  return (
    <p className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${
          status === 'connected'
            ? 'bg-success'
            : status === 'connecting'
              ? 'animate-pulse bg-accent motion-reduce:animate-none'
              : 'bg-muted'
        }`}
      />
      {labels[status]}
    </p>
  )
}
