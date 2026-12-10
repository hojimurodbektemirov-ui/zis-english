// Telegram eslatmalari (pg_cron chaqiradi, 0002_cron.sql ga qarang).
//   ?type=streak — har kuni 20:00: bugun hali 20 XP yig'magan, zanjiri bor o'quvchilarga
//   ?type=weekly — yakshanba: o'quvchi va ota-onaga haftalik xulosa
// Sozlash: supabase secrets set TELEGRAM_BOT_TOKEN=...
import { createClient } from 'npm:@supabase/supabase-js@2'

const TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')!
const send = (chat: number, text: string) =>
  fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML' }),
  })
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(new Date())

Deno.serve(async (req) => {
  // Faqat service role kaliti bilan chaqirilishi mumkin
  if (req.headers.get('Authorization') !== `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`) return new Response('forbidden', { status: 403 })
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const type = new URL(req.url).searchParams.get('type')
  let sent = 0

  if (type === 'streak') {
    const { data } = await sb.from('profiles').select('id, full_name, streak_count, streak_last_day, telegram_chat_id')
      .eq('role', 'student').gt('streak_count', 0).not('telegram_chat_id', 'is', null).neq('streak_last_day', today())
    for (const p of data ?? []) {
      await send(p.telegram_chat_id, `🔥 ${p.full_name}, <b>${p.streak_count} kunlik</b> zanjiringiz uzilishiga 4 soat qoldi! Bitta 5 daqiqalik dars yetarli.`)
      sent++
    }
  }

  if (type === 'weekly') {
    const since = new Date(Date.now() - 7 * 864e5).toISOString()
    const { data: students } = await sb.from('profiles').select('id, full_name, xp, streak_count, league_tier, telegram_chat_id').eq('role', 'student')
    const { data: links } = await sb.from('parent_links').select('parent_id, student_id')
    const { data: parents } = await sb.from('profiles').select('id, telegram_chat_id').eq('role', 'parent').not('telegram_chat_id', 'is', null)
    const tiers = ['Bronza', 'Kumush', 'Oltin', 'Platina', 'Olmos']
    for (const s of students ?? []) {
      const { data: logs } = await sb.from('activity_log').select('activity, xp, accuracy').eq('user_id', s.id).gte('created_at', since)
      const xp = (logs ?? []).reduce((a, l) => a + l.xp, 0)
      const words = (logs ?? []).filter((l) => l.activity === 'vocab').length * 10
      const acc = logs?.length ? Math.round(logs.reduce((a, l) => a + Number(l.accuracy ?? 0), 0) / logs.length * 100) : 0
      const text = `📊 <b>${s.full_name}</b> — haftalik hisobot\n• ${xp} XP, ${logs?.length ?? 0} ta mashg‘ulot\n• ~${words} ta so‘z takrorlandi\n• O‘rtacha natija: ${acc}%\n• Zanjir: ${s.streak_count} kun · ${tiers[s.league_tier - 1]} ligasi`
      if (s.telegram_chat_id) { await send(s.telegram_chat_id, text); sent++ }
      for (const l of (links ?? []).filter((x) => x.student_id === s.id)) {
        const p = (parents ?? []).find((x) => x.id === l.parent_id)
        if (p) { await send(p.telegram_chat_id, text); sent++ }
      }
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { 'Content-Type': 'application/json' } })
})
