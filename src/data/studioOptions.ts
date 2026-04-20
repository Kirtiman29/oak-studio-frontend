import type { FormState, QualityOption, SelectOption } from '../types/studio'

export const NAV_ITEMS = ['Studio', 'Generations', 'Library']

export const DESIGN_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Floral', value: 'floral' },
  { label: 'Geometric', value: 'geometric' },
  { label: 'Paisley', value: 'paisley' },
  { label: 'Ethnic', value: 'ethnic' },
  { label: 'Abstract', value: 'abstract' },
  { label: 'Jacquard', value: 'jacquard' },
  { label: 'Embroidery', value: 'embroidery' },
]

export const PALETTE_OPTIONS: SelectOption[] = [
  { label: 'Pastel', value: 'pastel' },
  { label: 'Vibrant', value: 'vibrant' },
  { label: 'Earthy', value: 'earthy' },
  { label: 'Monochrome', value: 'monochrome' },
  { label: 'Festive', value: 'festive' },
]

export const USE_CASE_OPTIONS: SelectOption[] = [
  { label: 'Saree', value: 'saree' },
  { label: 'Shirt', value: 'shirt' },
  { label: 'Kurti', value: 'kurti' },
  { label: 'Curtain', value: 'curtain' },
  { label: 'Upholstery', value: 'upholstery' },
  { label: 'Bedsheet', value: 'bedsheet' },
]

export const REPEAT_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Seamless', value: 'seamless' },
  { label: 'All Over Print', value: 'all_over_print' },
  { label: 'Single Motif', value: 'single_motif' },
  { label: 'Border Design', value: 'border_design' },
]

export const ASPECT_RATIO_OPTIONS: SelectOption[] = [
  { label: '1:1', value: '1:1' },
  { label: '4:3', value: '4:3' },
  { label: '3:4', value: '3:4' },
  { label: '16:9', value: '16:9' },
]

export const QUALITY_OPTIONS: QualityOption[] = [
  {
    label: 'Fast',
    value: 'fast',
    description: 'Quick concept drafts for iteration.',
  },
  {
    label: 'Standard',
    value: 'standard',
    description: 'Balanced quality for daily production work.',
  },
  {
    label: 'Ultra',
    value: 'ultra',
    description: 'Premium detail and richer textile depth.',
  },
]

export const PROMPT_SUGGESTIONS = [
  'Luxury floral saree print with zari-inspired vines and soft peach highlights',
  'Modern geometric jacquard for premium upholstery with warm clay and ivory',
  'Festive paisley border design for kurti fabric with gold-thread feel',
]

export const DEFAULT_FORM_STATE: FormState = {
  rawPrompt: '',
  enhancedPrompt: '',
  designType: 'floral',
  palette: 'pastel',
  useCase: 'saree',
  repeatType: 'all_over_print',
  aspectRatio: '1:1',
  quality: 'ultra',
}
