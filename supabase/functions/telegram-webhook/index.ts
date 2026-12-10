// Telegram bot webhook: foydalanuvchi profilidagi kodni yuboradi → hisob bog'lanadi.
//   /start ABCD1234
// Webhookni o'rnatish (bir marta):
//   https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<PROJECT_REF>.supabase.co/functions/v1/telegram-webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
// Deploy: supabase functions deploy telegram-webhook --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2'

const TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN')!
const reply = (chat: number, text: string) =>
  fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text }),
  })

Deno.serve(async (req) => {
  if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== Deno.env.get('TELEGRAM_WEBHOOK_SECRET')) return new Response('forbidden', { status: 403 })
  const update = await req.json()
  const msg = update.message
  if (!msg?.text) return new Response('ok')
  const chat = msg.chat.id as number
  const code = msg.text.replace('/start', '').trim().toUpperCase()
  if (!code) { await reply(chat, 'Salom! ZIS English profilingizdagi 8 belgili kodni yuboring.'); return new Response('ok') }

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: p } = await sb.from('profiles').select('id, full_name').eq('parent_code', code).maybeSingle()
  if (!p) { await reply(chat, 'Kod topilmadi. Profil sahifasidagi kodni tekshiring.'); return new Response('ok') }
  await sb.from('profiles').update({ telegram_chat_id: chat }).eq('id', p.id)
  await reply(chat, `${p.full_name}, hisobingiz bog‘landi. Endi eslatma va haftalik hisobotlar shu yerga keladi.`)
  return new Response('ok')
})
