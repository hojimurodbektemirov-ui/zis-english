// Jonli xona (duel): Supabase Realtime — broadcast (xabarlar) + presence (kim xonada).
// Demo rejimda — BroadcastChannel (bir brauzerdagi tablar o'rtasida).
import { MODE, sb } from './api.js'

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newRoomCode = () => Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('')
export const cleanCode = (c) => String(c).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5)

// me: { id, name, role } · onMsg(payload) · onPeers([me...]) · onStatus('live' | 'error')
export function joinRoom(code, me, { onMsg, onPeers, onStatus = () => {} }) {
  const room = 'zis-duel-' + cleanCode(code)
  if (MODE === 'supabase') {
    const ch = sb.channel(room, { config: { broadcast: { self: true }, presence: { key: me.id } } })
    ch.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload))
      .on('presence', { event: 'sync' }, () => onPeers(Object.values(ch.presenceState()).map((a) => a[0])))
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') { ch.track(me); onStatus('live') }
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onStatus('error')
      })
    return { send: (p) => ch.send({ type: 'broadcast', event: 'm', payload: p }), leave: () => { ch.untrack(); sb.removeChannel(ch) } }
  }
  const bc = new BroadcastChannel(room)
  const peers = new Map([[me.id, me]])
  const emit = () => onPeers([...peers.values()])
  bc.onmessage = ({ data }) => {
    if (data.t === '_hello') { peers.set(data.me.id, data.me); bc.postMessage({ t: '_here', me }); emit(); return }
    if (data.t === '_here') { peers.set(data.me.id, data.me); emit(); return }
    if (data.t === '_bye') { peers.delete(data.id); emit(); return }
    onMsg(data)
  }
  bc.postMessage({ t: '_hello', me }); emit(); onStatus('live')
  return { send: (p) => { bc.postMessage(p); onMsg(p) }, leave: () => { bc.postMessage({ t: '_bye', id: me.id }); bc.close() } }
}
