import { useSyncExternalStore } from 'react'
import { GAME_TEXT } from '../data/gameText.js'

// Bosh sahifa, Pick a Number va Spin the Wheel tili: en (boshlang'ich) · ru · uz. Tanlov brauzerda saqlanadi.
const KEY = 'zis-game-lang'
const subs = new Set()
let lang = 'en'
try { const s = localStorage.getItem(KEY); if (['ru', 'uz'].includes(s)) lang = s } catch (e) {}

const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export function setGameLang(l) { lang = l; try { localStorage.setItem(KEY, l) } catch (e) {} subs.forEach((f) => f()) }
export const useGameLang = () => useSyncExternalStore(subscribe, () => lang)
export const useGameText = () => GAME_TEXT[useGameLang()]
