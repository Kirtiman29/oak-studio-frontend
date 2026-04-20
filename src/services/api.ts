import type {
  EnhancePromptPayload,
  EnhancePromptResponse,
  GenerateDesignPayload,
  GenerateDesignResponse,
  GenerateFromImagePayload,
  GenerateFromTwoImagesPayload,
  GenerationRecord,
  QualityLevel,
} from '../types/studio'
import {
  defaultImageEditModelName,
  defaultModelName,
  normalizeImageEditQuality,
} from '../utils/studio'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

function buildUrl(path: string): string {
  if (/^(https?:|data:|blob:)/i.test(path)) {
    return path
  }

  return `${API_BASE_URL}${path}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function extractMessage(value: unknown, fallback: string): string {
  if (typeof value === 'string' && value.trim()) {
    return value
  }

  if (isRecord(value)) {
    const candidate = value.message ?? value.detail ?? value.error

    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate
    }
  }

  return fallback
}

function normalizeQuality(value: unknown): QualityLevel {
  if (typeof value !== 'string') {
    return 'standard'
  }

  const lower = value.toLowerCase()

  if (lower.includes('ultra')) {
    return 'ultra'
  }

  if (lower.includes('fast')) {
    return 'fast'
  }

  return 'standard'
}

function resolveImageUrl(value: string): string {
  if (/^(https?:|data:|blob:)/i.test(value)) {
    return value
  }

  try {
    if (API_BASE_URL) {
      return new URL(value, `${API_BASE_URL}/`).toString()
    }
  } catch {
    return value
  }

  return value
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const requestUrl = buildUrl(path)
  const isFormDataBody = init.body instanceof FormData

  const response = await fetch(requestUrl, {
    ...init,
    headers: isFormDataBody
      ? init.headers
      : {
          'Content-Type': 'application/json',
          ...init.headers,
        },
  })

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const body = isJson ? await response.json() : await response.text()

  if (!response.ok) {
    const fallbackMessage =
      response.status === 404
        ? `API route ${path} returned 404. In local dev, restart the Vite server so the proxy is applied and make sure the backend endpoint exists.`
        : `Request failed with status ${response.status}`

    throw new Error(
      extractMessage(body, fallbackMessage),
    )
  }

  return body as T
}

export async function enhancePrompt(
  payload: EnhancePromptPayload,
): Promise<EnhancePromptResponse> {
  const response = await request<Record<string, unknown>>(
    '/api/v1/prompt/enhance',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )

  return {
    status: typeof response.status === 'string' ? response.status : 'success',
    message: extractMessage(response, 'Prompt enhanced successfully'),
    originalPrompt:
      typeof response.original_prompt === 'string'
        ? response.original_prompt
        : payload.prompt,
    enhancedPrompt:
      typeof response.enhanced_prompt === 'string'
        ? response.enhanced_prompt
        : payload.prompt,
  }
}

export async function generateDesign(
  payload: GenerateDesignPayload,
): Promise<GenerateDesignResponse> {
  const response = await request<Record<string, unknown>>(
    '/api/v1/design/generate',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )

  return {
    status: typeof response.status === 'string' ? response.status : 'success',
    message: extractMessage(response, 'Image generated successfully'),
    generationId:
      typeof response.generation_id === 'number' ||
      typeof response.generation_id === 'string'
        ? response.generation_id
        : Date.now(),
    imageUrl:
      typeof response.image_url === 'string'
        ? resolveImageUrl(response.image_url)
        : '',
    prompt:
      typeof response.prompt === 'string' ? response.prompt : payload.prompt,
    finalPrompt:
      typeof response.final_prompt === 'string'
        ? response.final_prompt
        : payload.enhanced_prompt,
    modelName:
      typeof response.model_name === 'string'
        ? response.model_name
        : defaultModelName(payload.quality),
  }
}

export async function generateDesignFromImage(
  payload: GenerateFromImagePayload,
): Promise<GenerateDesignResponse> {
  const formData = new FormData()

  formData.append('file', payload.file)
  formData.append('prompt', payload.prompt)
  formData.append('user_id', String(payload.user_id))

  if (payload.design_type) {
    formData.append('design_type', payload.design_type)
  }

  if (payload.palette) {
    formData.append('palette', payload.palette)
  }

  if (payload.use_case) {
    formData.append('use_case', payload.use_case)
  }

  if (payload.repeat_type) {
    formData.append('repeat_type', payload.repeat_type)
  }

  if (payload.aspect_ratio) {
    formData.append('aspect_ratio', payload.aspect_ratio)
  }

  formData.append(
    'quality',
    normalizeImageEditQuality(payload.quality ?? 'standard'),
  )

  const response = await request<Record<string, unknown>>(
    '/api/v1/design/generate-from-image',
    {
      method: 'POST',
      body: formData,
    },
  )

  return {
    status: typeof response.status === 'string' ? response.status : 'success',
    message: extractMessage(
      response,
      'Image generated from uploaded image successfully',
    ),
    generationId:
      typeof response.generation_id === 'number' ||
      typeof response.generation_id === 'string'
        ? response.generation_id
        : Date.now(),
    imageUrl:
      typeof response.image_url === 'string'
        ? resolveImageUrl(response.image_url)
        : '',
    prompt:
      typeof response.prompt === 'string' ? response.prompt : payload.prompt,
    finalPrompt:
      typeof response.final_prompt === 'string'
        ? response.final_prompt
        : payload.prompt,
    modelName:
      typeof response.model_name === 'string'
        ? response.model_name
        : defaultImageEditModelName(payload.quality ?? 'standard'),
  }
}

export async function generateDesignFromTwoImages(
  payload: GenerateFromTwoImagesPayload,
): Promise<GenerateDesignResponse> {
  const formData = new FormData()

  formData.append('image_1', payload.image_1)
  formData.append('image_2', payload.image_2)
  formData.append('prompt', payload.prompt)
  formData.append('user_id', String(payload.user_id))

  if (payload.design_type) {
    formData.append('design_type', payload.design_type)
  }

  if (payload.palette) {
    formData.append('palette', payload.palette)
  }

  if (payload.use_case) {
    formData.append('use_case', payload.use_case)
  }

  if (payload.repeat_type) {
    formData.append('repeat_type', payload.repeat_type)
  }

  if (payload.aspect_ratio) {
    formData.append('aspect_ratio', payload.aspect_ratio)
  }

  formData.append(
    'quality',
    normalizeImageEditQuality(payload.quality ?? 'standard'),
  )

  const response = await request<Record<string, unknown>>(
    '/api/v1/design/generate-from-two-images',
    {
      method: 'POST',
      body: formData,
    },
  )

  return {
    status: typeof response.status === 'string' ? response.status : 'success',
    message: extractMessage(
      response,
      'Image generated from two uploaded images successfully',
    ),
    generationId:
      typeof response.generation_id === 'number' ||
      typeof response.generation_id === 'string'
        ? response.generation_id
        : Date.now(),
    imageUrl:
      typeof response.image_url === 'string'
        ? resolveImageUrl(response.image_url)
        : '',
    prompt:
      typeof response.prompt === 'string' ? response.prompt : payload.prompt,
    finalPrompt:
      typeof response.final_prompt === 'string'
        ? response.final_prompt
        : payload.prompt,
    modelName:
      typeof response.model_name === 'string'
        ? response.model_name
        : defaultImageEditModelName(payload.quality ?? 'standard'),
  }
}

function extractHistoryItems(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload.filter(isRecord)
  }

  if (isRecord(payload)) {
    const collections = [
      payload.history,
      payload.data,
      payload.items,
      payload.results,
      isRecord(payload.data) ? payload.data.history : null,
      isRecord(payload.data) ? payload.data.items : null,
    ]

    for (const candidate of collections) {
      if (Array.isArray(candidate)) {
        return candidate.filter(isRecord)
      }
    }
  }

  return []
}

function normalizeHistoryRecord(
  item: Record<string, unknown>,
  index: number,
): GenerationRecord {
  const prompt =
    typeof item.prompt === 'string' && item.prompt.trim()
      ? item.prompt
      : 'Untitled textile exploration'

  const finalPrompt =
    typeof item.final_prompt === 'string' && item.final_prompt.trim()
      ? item.final_prompt
      : typeof item.enhanced_prompt === 'string' && item.enhanced_prompt.trim()
        ? item.enhanced_prompt
        : prompt

  const quality = normalizeQuality(item.quality ?? item.model_quality)
  const modelName =
    typeof item.model_name === 'string'
      ? item.model_name
      : defaultModelName(quality)
  const generationMode = modelName.includes('image-preview') ? 'image' : 'text'

  return {
    id:
      typeof item.generation_id === 'number' ||
      typeof item.generation_id === 'string'
        ? item.generation_id
        : typeof item.id === 'number' || typeof item.id === 'string'
          ? item.id
          : `history-${index}`,
    imageUrl:
      typeof item.image_url === 'string'
        ? resolveImageUrl(item.image_url)
        : '',
    prompt,
    finalPrompt,
    generationMode,
    designType:
      typeof item.design_type === 'string' ? item.design_type : 'abstract',
    palette: typeof item.palette === 'string' ? item.palette : 'pastel',
    useCase: typeof item.use_case === 'string' ? item.use_case : 'saree',
    repeatType:
      typeof item.repeat_type === 'string'
        ? item.repeat_type
        : 'all_over_print',
    aspectRatio:
      typeof item.aspect_ratio === 'string' ? item.aspect_ratio : '1:1',
    quality,
    modelName,
    createdAt:
      typeof item.created_at === 'string'
        ? item.created_at
        : typeof item.timestamp === 'string'
          ? item.timestamp
          : new Date().toISOString(),
    saved: typeof item.saved === 'boolean' ? item.saved : true,
    sourceImageUrl: null,
  }
}

export async function getUserHistory(userId: number): Promise<GenerationRecord[]> {
  const response = await request<unknown>(`/api/v1/history/user/${userId}`, {
    method: 'GET',
  })

  return extractHistoryItems(response)
    .map(normalizeHistoryRecord)
    .sort(
      (left, right) =>
        new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
    )
}
