import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Parse request body
    const body = await req.json()
    console.log('[query] Incoming request body:', JSON.stringify(body))

    // Validate messages array exists
    const { messages } = body
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      console.error('[query] Invalid request: messages array missing or empty')
      return new Response(
        JSON.stringify({ error: 'Invalid request: messages array is required and must not be empty' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Extract latest user message (iterate from end)
    let latestUserMessage = null
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        latestUserMessage = messages[i].content
        break
      }
    }

    // Validate user message found
    if (!latestUserMessage) {
      console.error('[query] Invalid request: no user message found')
      return new Response(
        JSON.stringify({ error: 'Invalid request: no user message found in messages array' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    console.log('[query] Extracted user message:', latestUserMessage)

    // Build deterministic placeholder response
    const response = {
      answer: `You asked: "${latestUserMessage}". This is a placeholder response. Backend intelligence will be added in later steps.`,
      sources: [],
    }

    console.log('[query] Returning response:', JSON.stringify(response))

    return new Response(
      JSON.stringify(response),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )

  } catch (err) {
    console.error('[query] Unexpected error:', err)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
