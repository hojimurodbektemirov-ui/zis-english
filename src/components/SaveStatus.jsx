import { Link } from 'react-router-dom'
import { useGameText } from '../lib/gameLang.js'
import { Icon } from './ui.jsx'

// Pick a Number va Spin the Wheel: yozilganlar hisobda saqlanganmi yoki faqat shu brauzerdami
export default function SaveStatus({ state, retry, next }) {
  const { save: S } = useGameText()
  return (
    <p role="status" className="text-[15px] text-muted flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className={state === 'saved' ? 'inline-flex items-center gap-1.5' : ''}>{state === 'saved' && <Icon name="check" size={16} />}{S[state]}</span>
      {state === 'guest' && <Link to={'/login?next=' + next} className="font-bold text-indigo underline underline-offset-4">{S.login}</Link>}
      {state === 'error' && <button onClick={retry} className="font-bold text-indigo underline underline-offset-4">{S.retry}</button>}
    </p>
  )
}
