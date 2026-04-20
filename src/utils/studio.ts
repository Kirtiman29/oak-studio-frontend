import type {
  FormState,
  GenerateDesignResponse,
  GenerationMode,
  GenerationRecord,
  QualityLevel,
  SelectOption,
  SupportedImageEditQuality,
} from '../types/studio'

export const QUALITY_LABELS: Record<QualityLevel, string> = {
  fast: 'Fast',
  standard: 'Standard',
  ultra: 'Ultra',
}

const DEFAULT_MODELS: Record<QualityLevel, string> = {
  fast: 'imagen-4.0-fast-generate-001',
  standard: 'imagen-4.0-generate-001',
  ultra: 'imagen-4.0-ultra-generate-001',
}

const DEFAULT_IMAGE_EDIT_MODELS: Record<SupportedImageEditQuality, string> = {
  standard: 'gemini-3.1-flash-image-preview',
  ultra: 'gemini-3-pro-image-preview',
}

export function getOptionLabel(options: SelectOption[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value
}

export function toAspectRatioCss(value: string): string {
  const [width, height] = value.split(':')

  if (!width || !height) {
    return '1 / 1'
  }

  return `${width} / ${height}`
}

export function defaultModelName(quality: QualityLevel): string {
  return DEFAULT_MODELS[quality]
}

export function normalizeImageEditQuality(
  quality: QualityLevel,
): SupportedImageEditQuality {
  return quality === 'ultra' ? 'ultra' : 'standard'
}

export function defaultImageEditModelName(
  quality: SupportedImageEditQuality,
): string {
  return DEFAULT_IMAGE_EDIT_MODELS[quality]
}

export function humanizeModelName(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map((part) => {
      if (/^\d+\.\d+$/.test(part)) {
        return part
      }

      return part.charAt(0).toUpperCase() + part.slice(1)
    })
    .join(' ')
}

export function createGenerationRecord(
  response: GenerateDesignResponse,
  formData: FormState,
  options?: {
    generationMode?: GenerationMode
    promptOverride?: string
    qualityOverride?: QualityLevel
    sourceImageUrl?: string | null
  },
): GenerationRecord {
  return {
    id: response.generationId,
    imageUrl: response.imageUrl,
    prompt: options?.promptOverride || response.prompt || formData.rawPrompt,
    finalPrompt:
      response.finalPrompt || formData.enhancedPrompt || formData.rawPrompt,
    generationMode: options?.generationMode ?? 'text',
    designType: formData.designType,
    palette: formData.palette,
    useCase: formData.useCase,
    repeatType: formData.repeatType,
    aspectRatio: formData.aspectRatio,
    quality: options?.qualityOverride ?? formData.quality,
    modelName: response.modelName || defaultModelName(formData.quality),
    createdAt: new Date().toISOString(),
    saved: false,
    sourceImageUrl: options?.sourceImageUrl ?? null,
  }
}

export function formatDateTime(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Just now'
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function countEnhancedPrompts(records: GenerationRecord[]): number {
  return records.filter(
    (item) =>
      item.finalPrompt.trim().length > 0 &&
      item.finalPrompt.trim() !== item.prompt.trim(),
  ).length
}

export function getFavoriteCategory(records: GenerationRecord[]): string | null {
  if (records.length === 0) {
    return null
  }

  const counts = new Map<string, number>()

  for (const item of records) {
    counts.set(item.designType, (counts.get(item.designType) ?? 0) + 1)
  }

  let winner: string | null = null
  let winnerCount = 0

  for (const [key, count] of counts.entries()) {
    if (count > winnerCount) {
      winner = key
      winnerCount = count
    }
  }

  return winner
}

export function createDownloadName(record: GenerationRecord): string {
  const safePrompt = record.prompt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

  return `${safePrompt || 'textile-design'}-${record.id}.png`
}
