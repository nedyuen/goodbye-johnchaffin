import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    )
  }

  let body: { pin?: string }
  try {
    body = await req.json()
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid JSON body' }),
      { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    )
  }

  const submittedPin = body.pin ?? ''
  const expectedPin = Deno.env.get('JOHN_PIN') ?? ''

  if (!expectedPin) {
    console.error('JOHN_PIN secret is not set')
    return new Response(
      JSON.stringify({ error: 'Server misconfiguration' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    )
  }

  if (submittedPin !== expectedPin) {
    return new Response(
      JSON.stringify({ error: 'Incorrect PIN. Please try again.' }),
      { status: 401, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    )
  }

  // PIN correct — use service role key to bypass RLS and fetch all messages
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const supabase = createClient(supabaseUrl, serviceRoleKey)

  const [messagesResult, photosResult] = await Promise.all([
    supabase
      .from('messages')
      .select(`
        id,
        name,
        team_relationship,
        message,
        fun_question_answer,
        fun_question_id,
        is_private,
        heart_count,
        applause_count,
        laugh_count,
        created_at,
        questions ( question_text )
      `)
      .order('created_at', { ascending: false }),
    supabase
      .from('photos')
      .select('id, uploader_name, image_url, caption, is_private, created_at')
      .order('created_at', { ascending: false }),
  ])

  if (messagesResult.error) {
    console.error('DB error (messages):', messagesResult.error)
    return new Response(
      JSON.stringify({ error: 'Failed to load messages' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    )
  }

  if (photosResult.error) {
    console.error('DB error (photos):', photosResult.error)
    return new Response(
      JSON.stringify({ error: 'Failed to load photos' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    )
  }

  const messages = (messagesResult.data ?? []).map((m) => ({
    ...m,
    fun_question_text: (m.questions as { question_text: string } | null)?.question_text ?? null,
    questions: undefined,
  }))

  return new Response(
    JSON.stringify({ messages, photos: photosResult.data ?? [] }),
    { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
  )
})
