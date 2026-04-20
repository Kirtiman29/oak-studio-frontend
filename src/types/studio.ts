export type QualityLevel = 'fast' | 'standard' | 'ultra'
export type SupportedImageEditQuality = 'standard' | 'ultra'
export type GenerationMode = 'text' | 'image'

export interface SelectOption {
  label: string
  value: string
  description?: string
}

export interface QualityOption {
  label: string
  value: QualityLevel
  description: string
}

export interface FormState {
  rawPrompt: string
  enhancedPrompt: string
  designType: string
  palette: string
  useCase: string
  repeatType: string
  aspectRatio: string
  quality: QualityLevel
}

export interface EnhancePromptPayload {
  prompt: string
  design_type: string
  palette: string
  use_case: string
  repeat_type: string
  aspect_ratio: string
  quality: QualityLevel
  user_id: number
}

export interface EnhancePromptResponse {
  status: string
  message: string
  originalPrompt: string
  enhancedPrompt: string
}

export interface GenerateDesignPayload extends EnhancePromptPayload {
  enhanced_prompt: string
}

export interface GenerateFromImagePayload {
  file: File
  prompt: string
  user_id: number
  design_type?: string
  palette?: string
  use_case?: string
  repeat_type?: string
  aspect_ratio?: string
  quality?: SupportedImageEditQuality
}

export interface GenerateFromTwoImagesPayload {
  image_1: File
  image_2: File
  prompt: string
  user_id: number
  design_type?: string
  palette?: string
  use_case?: string
  repeat_type?: string
  aspect_ratio?: string
  quality?: SupportedImageEditQuality
}

export interface GenerateDesignResponse {
  status: string
  message: string
  generationId: number | string
  imageUrl: string
  prompt: string
  finalPrompt: string
  modelName: string
}

export interface GenerationRecord {
  id: number | string
  imageUrl: string
  prompt: string
  finalPrompt: string
  generationMode: GenerationMode
  designType: string
  palette: string
  useCase: string
  repeatType: string
  aspectRatio: string
  quality: QualityLevel
  modelName: string
  createdAt: string
  saved: boolean
  sourceImageUrl?: string | null
}

export interface NoticeState {
  type: 'success' | 'error' | 'info'
  text: string
}
