import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function getSecretKey(): string {
  const keysRaw = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (keysRaw) {
    const keys = JSON.parse(keysRaw) as Record<string, string>
    const key = keys.default ?? Object.values(keys)[0]
    if (key) return key
  }
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (legacy) return legacy
  throw new Error('Supabase Secret Key fehlt in der Edge-Function-Umgebung.')
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Methode nicht erlaubt.' }), {
      status: 405,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  let createdUserId: string | null = null
  let rollbackCreatedUser: (() => Promise<unknown>) | null = null

  try {
    const { email, password, username, bootstrap_password: bootstrapPassword } = await req.json()
    const expectedBootstrapPassword = Deno.env.get('INITIAL_ADMIN_PASSWORD')
    if (!expectedBootstrapPassword) throw new Error('Admin-Einrichtung ist nicht konfiguriert.')
    if (typeof bootstrapPassword !== 'string' || bootstrapPassword !== expectedBootstrapPassword) {
      throw new Error('Admin-Einrichtungspasswort ist ungültig.')
    }
    if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Bitte eine gültige E-Mail-Adresse eingeben.')
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      throw new Error('Das Anmeldepasswort muss zwischen 8 und 128 Zeichen lang sein.')
    }
    if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      throw new Error('Benutzername: 3–24 Zeichen, nur Buchstaben, Zahlen und _.')
    }

    const url = Deno.env.get('SUPABASE_URL')
    if (!url) throw new Error('SUPABASE_URL fehlt.')
    const admin = createClient(url, getSecretKey())

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username, display_name: username },
    })
    if (createError || !created.user) throw createError ?? new Error('Konto konnte nicht erstellt werden.')
    createdUserId = created.user.id
    rollbackCreatedUser = () => admin.auth.admin.deleteUser(createdUserId!)

    const { data: claimed, error: claimError } = await admin.rpc('claim_first_admin', {
      p_user_id: createdUserId,
    })
    if (claimError) throw claimError
    if (!claimed) throw new Error('Der erste Admin wurde bereits eingerichtet. Bitte melde dich an oder nutze einen Einladungslink.')

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    if (createdUserId && rollbackCreatedUser) await rollbackCreatedUser()
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Fehler bei der Admin-Einrichtung.' }), {
      status: 400,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }
})
