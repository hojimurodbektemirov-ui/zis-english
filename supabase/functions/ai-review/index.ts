// AI Writing tekshiruvi (Claude). Sozlash:
//   supabase secrets set ANTHROPIC_API_KEY=...
//   supabase functions deploy ai-review
// Speaking (talaffuz mashqi) natijasi brauzerda (Web Speech API) hisoblanadi — bu yerda faqat saqlanadi.
// IELTS Cue Card (mode: 'cue') — nutq transkriptini AI baholaydi; kalit bo'lmasa brauzerdagi oflayn natija qoladi.
import Anthropic from 'npm:@anthropic-ai/sdk'
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['overall', 'criteria', 'mistakes', 'tips'],
  properties: {
    overall: { type: 'number', description: 'IELTS band 0-9 in 0.5 steps (Multilevel: also report on the 0-9 scale)' },
    criteria: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['name', 'score'],
        properties: { name: { type: 'string' }, score: { type: 'number' } },
      },
    },
    mistakes: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['bad', 'good', 'why'],
        properties: { bad: { type: 'string' }, good: { type: 'string' }, why: { type: 'string' } },
      },
    },
    tips: { type: 'array', items: { type: 'string' } },
  },
}

const CUE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['overall', 'criteria', 'strengths', 'mistakes', 'tips', 'improved', 'followups'],
  properties: {
    overall: { type: 'number', description: 'Estimated IELTS Speaking band 0-9 in 0.5 steps' },
    criteria: SCHEMA.properties.criteria,
    strengths: { type: 'array', items: { type: 'string' } },
    mistakes: SCHEMA.properties.mistakes,
    tips: { type: 'array', items: { type: 'string' } },
    improved: { type: 'string', description: "The student's own answer rewritten at about Band 7.5, keeping their ideas, 180-230 words" },
    followups: { type: 'array', items: { type: 'string' }, description: '4 IELTS Part 3 discussion questions linked to the topic' },
  },
}

const CUE_SYSTEM = `You are an experienced IELTS Speaking examiner grading a Part 2 (cue card) long turn by a school student (grades 8-11).
You only receive a speech-recognition transcript without punctuation, plus speaking time in seconds. Recognition errors are possible: do not punish odd single words that look like misrecognition.
Grade with the public band descriptors: Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation. Pronunciation can only be inferred indirectly from the transcript, so stay conservative (no higher than the other criteria average + 0.5).
Be calibrated: under 60 seconds or under 80 words cannot exceed Band 5; under 90 seconds cannot exceed 6.
Return exactly four criteria with those names. Give 2-4 strengths, up to 6 mistakes quoted from the transcript with a correction, and 3-5 tips.
Write strengths, "why" and tips in Uzbek (Latin script), short and practical, addressed to the student. Keep "bad", "good", "improved" and "followups" in English.`

const SYSTEM = `You are an experienced IELTS and Uzbekistan Multilevel (CEFR) writing examiner grading school students (grades 8-11).
Grade with the official public band descriptors: Task Response (or Task Achievement for letters), Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy.
Be fair and calibrated: do not inflate scores for short or off-topic answers.
Return exactly four criteria with those names. List up to 6 concrete mistakes quoted verbatim from the essay with a correction.
Write "why" and every tip in Uzbek (Latin script), short and practical, addressed to the student. Keep corrections ("good") in English.`

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const auth = req.headers.get('Authorization') ?? ''
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: auth } },
    })
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return json({ error: 'unauthorized' }, 401)

    const body = await req.json()
    const kind = body.kind as 'writing' | 'speaking'

    // Suiiste'molga qarshi: kuniga 6 tadan ko'p AI so'rov yo'q (XP limiti esa 3 ta)
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { count } = await sb.from('ai_reviews').select('*', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since)
    if ((count ?? 0) >= 6) return json({ error: 'daily_limit' }, 429)

    if (kind === 'speaking' && body.mode === 'cue') {
      const text = String(body.text ?? '').slice(0, 6000)
      if (text.trim().split(/\s+/).length < 15) return json({ error: 'too_short' }, 400)
      if (!Deno.env.get('ANTHROPIC_API_KEY')) return json({ error: 'ai_not_configured' }, 503)
      const client = new Anthropic()
      const response = await client.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: CUE_SCHEMA } },
        system: CUE_SYSTEM,
        messages: [{ role: 'user', content: `Cue card:\n${String(body.prompt ?? '').slice(0, 1000)}\n\nSpeaking time: ${Number(body.seconds) || 0} seconds\n\nTranscript:\n${text}` }],
      })
      if (response.stop_reason === 'refusal') return json({ error: 'refused' }, 422)
      const block = response.content.find((b) => b.type === 'text')
      if (!block || block.type !== 'text') return json({ error: 'empty' }, 502)
      const result = { ...JSON.parse(block.text), source: 'server' }
      await sb.from('ai_reviews').insert({ user_id: user.id, kind, input: text, result })
      return json(result)
    }

    if (kind === 'speaking') {
      await sb.from('ai_reviews').insert({ user_id: user.id, kind, input: String(body.text ?? ''), result: body.result ?? {} })
      return json(body.result ?? {})
    }

    const text = String(body.text ?? '').slice(0, 12000)
    if (text.trim().split(/\s+/).length < 50) return json({ error: 'too_short' }, 400)
    if (!Deno.env.get('ANTHROPIC_API_KEY')) return json({ error: 'ai_not_configured' }, 503)

    const client = new Anthropic()
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: `Exam: ${body.exam === 'multilevel' ? 'Multilevel (CEFR)' : 'IELTS'}\nMinimum words: ${body.minWords ?? 250}\n\nTask:\n${body.prompt ?? ''}\n\nStudent answer:\n${text}`,
      }],
    })

    if (response.stop_reason === 'refusal') return json({ error: 'refused' }, 422)
    const block = response.content.find((b) => b.type === 'text')
    if (!block || block.type !== 'text') return json({ error: 'empty' }, 502)
    const result = { ...JSON.parse(block.text), source: 'server', stats: { words: text.trim().split(/\s+/).length } }

    await sb.from('ai_reviews').insert({ user_id: user.id, kind, input: text, result })
    return json(result)
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'rate_limited' }, 429)
    if (e instanceof Anthropic.APIError) return json({ error: 'ai_error', status: e.status }, 502)
    return json({ error: String((e as Error).message ?? e) }, 500)
  }
})
