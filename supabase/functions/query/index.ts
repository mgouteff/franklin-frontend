import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Embedding configuration (must match ingestion pipeline)
const EMBEDDING_MODEL = 'text-embedding-3-small'
const EMBEDDING_DIMENSION = 1536

// Retrieval configuration
const MATCH_THRESHOLD = 0.5
const MATCH_COUNT = 5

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

    // Get API keys
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      console.error('[query] OpenAI API key not found')
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('[query] Supabase credentials not found')
      return new Response(
        JSON.stringify({ error: 'Supabase credentials not configured' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // =========================================================
    // STEP 1: Generate embedding for user question
    // =========================================================
    console.log('[query] Generating embedding for user question...')
    const embeddingResponse = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: latestUserMessage,
      }),
    })

    if (!embeddingResponse.ok) {
      const errorText = await embeddingResponse.text()
      console.error('[query] Embedding API error:', embeddingResponse.status, errorText)
      return new Response(
        JSON.stringify({ error: 'Failed to generate question embedding' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    const embeddingData = await embeddingResponse.json()
    const queryEmbedding = embeddingData.data?.[0]?.embedding

    if (!queryEmbedding || queryEmbedding.length !== EMBEDDING_DIMENSION) {
      console.error('[query] Invalid embedding dimension:', queryEmbedding?.length)
      return new Response(
        JSON.stringify({ error: 'Invalid embedding generated' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    console.log('[query] Embedding generated successfully')

    // =========================================================
    // STEP 2: Retrieve relevant chunks via RPC
    // =========================================================
    console.log('[query] Calling match_knowledge_base RPC...')
    const { data: chunks, error: rpcError } = await supabase.rpc('match_knowledge_base', {
      query_embedding: queryEmbedding,
      match_threshold: MATCH_THRESHOLD,
      match_count: MATCH_COUNT,
    })

    if (rpcError) {
      console.error('[query] RPC error:', rpcError)
      return new Response(
        JSON.stringify({ error: 'Failed to retrieve relevant documents' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    console.log('[query] Retrieved chunks:', chunks?.length ?? 0)

    // =========================================================
    // STEP 3: Build context from retrieved chunks
    // =========================================================
    let context = ''
    const sources = []

    if (chunks && chunks.length > 0) {
      for (const chunk of chunks) {
        // Build context string for LLM
        context += `---\n`
        context += `Source: ${chunk.filename}\n`
        context += `Section: ${chunk.title || 'Untitled'}\n`
        context += `Content: ${chunk.content}\n\n`

        // Build sources array for frontend
        sources.push({
          id: chunk.id,
          docName: chunk.filename,
          chunkTitle: chunk.title || 'Untitled Section',
          chunkText: chunk.content,
        })
      }
    }

    console.log('[query] Context built, sources count:', sources.length)

    // =========================================================
    // STEP 4: Call OpenAI with context
    // =========================================================
    console.log('[query] Calling OpenAI API with context...')

    const systemPrompt = context
      ? `You are a helpful assistant that answers questions based on the provided context. Use the information from the sources to answer accurately. If the context doesn't contain relevant information, say so.

Context from knowledge base:
${context}`
      : `You are a helpful assistant. Answer the user's question to the best of your ability.`

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: latestUserMessage,
          },
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    })

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text()
      console.error('[query] OpenAI API error:', openaiResponse.status, errorText)
      return new Response(
        JSON.stringify({ error: 'Failed to get response from AI service' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    const openaiData = await openaiResponse.json()
    console.log('[query] OpenAI response received')

    const aiAnswer = openaiData.choices?.[0]?.message?.content || 'No response generated'

    // =========================================================
    // STEP 5: Return response with answer and sources
    // =========================================================
    const response = {
      answer: aiAnswer,
      sources: sources,
    }

    console.log('[query] Returning response with', sources.length, 'sources')

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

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
