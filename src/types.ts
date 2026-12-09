// OpenAI API types

export interface TextContentPart {
  type: 'text';
  text: string;
}

export interface ImageContentPart {
  type: 'image_url';
  image_url: {
    url: string;
    detail?: 'low' | 'high' | 'auto';
  };
}

export type ContentPart = TextContentPart | ImageContentPart;

export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant' | 'tool' | 'function';
  content: string | ContentPart[] | null;
  name?: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

/** Tool call delta in streaming — MUST include `index` per OpenAI spec */
export interface StreamToolCallDelta {
  index: number;
  id?: string;
  type?: 'function';
  function?: {
    name?: string;
    arguments?: string;
  };
}

export interface Tool {
  type: 'function';
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, unknown>;
  };
}

export interface OpenAIChatRequest {
  model: string;
  messages: OpenAIMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
  tools?: Tool[];
  tool_choice?: 'auto' | 'none' | 'required' | { type: 'function'; function: { name: string } };
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stop?: string | string[];
  n?: number;
}

export interface OpenAIChatResponse {
  id: string;
  object: 'chat.completion';
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: OpenAIMessage;
    finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter' | null;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    /** OpenAI-style breakdown; cached_tokens is Anthropic's cache_read_input_tokens */
    prompt_tokens_details?: { cached_tokens: number };
  };
}

export interface OpenAIStreamChunk {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  choices: Array<{
    index: number;
    delta: {
      role?: string;
      content?: string | null;
      tool_calls?: StreamToolCallDelta[];
    };
    finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter' | null;
  }>;
}

// Provider configuration
export interface ProviderConfig {
  provider:
    | 'anthropic'
    | 'anthropic-compatible'
    | 'google'
    | 'openai'
    | 'openai-compatible'
    | 'cloudflare-ai';
  model: string;
  apiKeys: string[];
  baseUrl?: string;
  /** Enable Google Search grounding (Google provider only) */
  grounding?: boolean;

  // ---- Anthropic provider options (anthropic / anthropic-compatible only) ----
  /**
   * Prompt caching: a cache breakpoint on the system prompt plus automatic
   * caching of the growing conversation, so each turn re-reads the prior
   * prefix at the cache-read price instead of paying full input price.
   */
  cache?: boolean;
  /** Cache lifetime. "5m" (default) is cheaper when replies come under 5 minutes apart; "1h" survives longer pauses at 2x the write price. */
  cacheTtl?: '5m' | '1h';
  /** Pass the client's temperature / top_p through. Off by default: current Claude models reject them with a 400. */
  sampling?: boolean;
  /** Write thinking blocks into the reply text as [thinking] ... [/thinking]. Off by default. */
  showThinking?: boolean;
  /** Reasoning effort for models that take output_config.effort. */
  effort?: 'low' | 'medium' | 'high' | 'xhigh' | 'max';
  /** Server-side refusal fallback: a safety-classifier refusal is re-run on a fallback model inside the same call. */
  fallbacks?: boolean;
}

export interface RouteConfig {
  [route: string]: ProviderConfig[];
}

// Environment bindings
export interface Env {
  AI?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  PROXY_AUTH_TOKEN: string;
  /** Optional override of the bundled routes.json — a JSON string of RouteConfig. */
  ROUTES_CONFIG?: string;
  [key: string]: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

// Provider response
export interface ProviderResponse {
  success: boolean;
  response?: OpenAIChatResponse;
  /** Anthropic-native raw response (used by nativeChat path) */
  rawResponse?: unknown;
  stream?: ReadableStream<Uint8Array>;
  error?: string;
  statusCode?: number;
}
