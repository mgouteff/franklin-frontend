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
const MATCH_COUNT = 10 // Retrieve more initially, filter after scope enforcement

// =========================================================
// Document Scope Enforcement (ported from document_scope.py)
// =========================================================

// Multi-document intent patterns (from Python MULTI_DOC_PATTERNS)
const MULTI_DOC_PATTERNS = [
  // Plural document references
  /\b(all|both|each|every)\s+(documents?|contracts?|agreements?|policies|files?)\b/i,
  /\b(documents?|contracts?|agreements?|policies|files?)\s+(all|both)\b/i,
  /\bour\s+(documents?|contracts?|agreements?|policies)\b/i,
  /\bthe\s+(documents?|contracts?|agreements?|policies)\b/i,
  
  // Comparison language
  /\b(compare|comparing|comparison|contrast|differences?\s+between)\b/i,
  /\bacross\s+(all\s+)?(documents?|contracts?|agreements?|policies|files?)\b/i,
  /\bin\s+(all|both|each|every)\s+(documents?|contracts?|agreements?|policies)\b/i,
  
  // Aggregation language
  /\b(summarize|summarise|summary\s+of)\s+(all|both|the)\b/i,
  /\bwhat\s+do\s+(all|the|our)\s+(documents?|contracts?|agreements?)\s+say\b/i,
  /\b(common|shared|standard)\s+(terms?|clauses?|provisions?)\b/i,
  
  // Explicit multi-document references
  /\bmultiple\s+(documents?|contracts?|agreements?|sources?)\b/i,
  /\b(several|various|different)\s+(documents?|contracts?|agreements?)\b/i,
]

interface MultiDocIntent {
  isMultiDoc: boolean
  matchedPattern: string | null
}

function detectMultiDocumentIntent(query: string): MultiDocIntent {
  if (!query) {
    return { isMultiDoc: false, matchedPattern: null }
  }
  
  for (const pattern of MULTI_DOC_PATTERNS) {
    const match = query.match(pattern)
    if (match) {
      return { isMultiDoc: true, matchedPattern: match[0] }
    }
  }
  
  return { isMultiDoc: false, matchedPattern: null }
}

interface Chunk {
  id: string
  filename: string
  title: string | null
  content: string
  similarity: number
  [key: string]: unknown
}

interface ScopeResult {
  filteredChunks: Chunk[]
  dominantDocument: string | null
  chunksDiscarded: number
  scopeApplied: 'multi' | 'single'
}

function enforceSingleDocumentScope(chunks: Chunk[]): ScopeResult {
  if (!chunks || chunks.length === 0) {
    return {
      filteredChunks: [],
      dominantDocument: null,
      chunksDiscarded: 0,
      scopeApplied: 'single'
    }
  }
  
  // Group chunks by filename
  const docChunks: Map<string, Chunk[]> = new Map()
  const docRelevance: Map<string, number[]> = new Map()
  
  for (const chunk of chunks) {
    const filename = chunk.filename || 'unknown'
    
    if (!docChunks.has(filename)) {
      docChunks.set(filename, [])
      docRelevance.set(filename, [])
    }
    
    docChunks.get(filename)!.push(chunk)
    docRelevance.get(filename)!.push(chunk.similarity || 0.5)
  }
  
  // If only one document, no filtering needed
  if (docChunks.size === 1) {
    const onlyDoc = Array.from(docChunks.keys())[0]
    return {
      filteredChunks: chunks,
      dominantDocument: onlyDoc,
      chunksDiscarded: 0,
      scopeApplied: 'single'
    }
  }
  
  // Score each document: chunk count + average relevance as tiebreaker
  const docScores: Array<{ filename: string; chunkCount: number; avgRelevance: number }> = []
  
  for (const [filename, chunkList] of docChunks.entries()) {
    const relevances = docRelevance.get(filename)!
    const avgRelevance = relevances.reduce((a, b) => a + b, 0) / relevances.length
    docScores.push({
      filename,
      chunkCount: chunkList.length,
      avgRelevance
    })
  }
  
  // Sort by chunk count (desc), then avg relevance (desc)
  docScores.sort((a, b) => {
    if (b.chunkCount !== a.chunkCount) {
      return b.chunkCount - a.chunkCount
    }
    return b.avgRelevance - a.avgRelevance
  })
  
  const dominantDoc = docScores[0].filename
  const filteredChunks = docChunks.get(dominantDoc)!
  
  // Calculate discarded chunks
  let chunksDiscarded = 0
  for (const [filename, chunkList] of docChunks.entries()) {
    if (filename !== dominantDoc) {
      chunksDiscarded += chunkList.length
    }
  }
  
  return {
    filteredChunks,
    dominantDocument: dominantDoc,
    chunksDiscarded,
    scopeApplied: 'single'
  }
}

function applyDocumentScope(
  query: string,
  chunks: Chunk[]
): ScopeResult {
  // Step 1: Detect multi-document intent
  const { isMultiDoc, matchedPattern } = detectMultiDocumentIntent(query)
  
  if (isMultiDoc) {
    console.log(`[document_scope] Multi-document intent detected: '${matchedPattern}'`)
    console.log(`[document_scope] Allowing cross-document aggregation`)
    return {
      filteredChunks: chunks,
      dominantDocument: null,
      chunksDiscarded: 0,
      scopeApplied: 'multi'
    }
  }
  
  // Step 2: Default to single-document scope
  console.log(`[document_scope] No multi-document intent, enforcing single-document scope`)
  return enforceSingleDocumentScope(chunks)
}

// =========================================================
// Main Edge Function Handler
// =========================================================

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
    const { data: rawChunks, error: rpcError } = await supabase.rpc('match_knowledge_base', {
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

    console.log('[query] Retrieved chunks from RPC:', rawChunks?.length ?? 0)

    // =========================================================
    // STEP 3: Apply document scope enforcement
    // =========================================================
    const scopeResult = applyDocumentScope(latestUserMessage, rawChunks || [])
    
    console.log('[document_scope] === SCOPE ENFORCEMENT RESULT ===')
    console.log(`[document_scope] Scope applied: ${scopeResult.scopeApplied}`)
    console.log(`[document_scope] Dominant document: ${scopeResult.dominantDocument || '(multi-doc mode)'}`)
    console.log(`[document_scope] Chunks before filtering: ${rawChunks?.length ?? 0}`)
    console.log(`[document_scope] Chunks after filtering: ${scopeResult.filteredChunks.length}`)
    console.log(`[document_scope] Chunks discarded: ${scopeResult.chunksDiscarded}`)
    console.log('[document_scope] === END SCOPE ENFORCEMENT ===')

    const chunks = scopeResult.filteredChunks

    // =========================================================
    // STEP 4: Build context from filtered chunks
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
    // STEP 5: Call OpenAI with context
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
    // STEP 6: Return response with answer and sources
    // =========================================================
    const response = {
      answer: aiAnswer,
      sources: sources,
    }

    console.log('[query] Returning response with', sources.length, 'sources from', scopeResult.dominantDocument || 'multiple documents')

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
