import {
  ASPECT_RATIO_OPTIONS,
  DESIGN_TYPE_OPTIONS,
  PALETTE_OPTIONS,
  PROMPT_SUGGESTIONS,
  REPEAT_TYPE_OPTIONS,
  USE_CASE_OPTIONS,
} from '../data/studioOptions'
import type { FormState, NoticeState, SelectOption } from '../types/studio'
import ImageUploadField from './ImageUploadField'
import { SparkIcon } from './StudioIcons'
import LoadingButton from './LoadingButton'
import PromptEditor from './PromptEditor'
import QualitySelector from './QualitySelector'
import styles from './PromptForm.module.css'

interface PromptFormProps {
  formData: FormState
  onFieldChange: (field: keyof FormState, value: string) => void
  onEnhance: () => void
  onGenerate: () => void
  onClear: () => void
  onSuggestionSelect: (value: string) => void
  onSourceImageSelect: (slotIndex: number, file: File | null) => void
  onSourceImageRemove: (slotIndex: number) => void
  isEnhancing: boolean
  isGenerating: boolean
  enhanceFeedback: NoticeState | null
  sourceImages: Array<{
    previewUrl: string | null
    fileName: string | null
  }>
}

type SelectFieldKey =
  | 'designType'
  | 'palette'
  | 'useCase'
  | 'repeatType'
  | 'aspectRatio'

const SELECT_FIELDS: Array<{
  field: SelectFieldKey
  label: string
  helper: string
  options: SelectOption[]
}> = [
  {
    field: 'designType',
    label: 'Design Type',
    helper: 'Choose the visual language.',
    options: DESIGN_TYPE_OPTIONS,
  },
  {
    field: 'palette',
    label: 'Palette',
    helper: 'Set the color emotion.',
    options: PALETTE_OPTIONS,
  },
  {
    field: 'useCase',
    label: 'Use Case',
    helper: 'Target the end fabric application.',
    options: USE_CASE_OPTIONS,
  },
  {
    field: 'repeatType',
    label: 'Repeat Type',
    helper: 'Control the print layout.',
    options: REPEAT_TYPE_OPTIONS,
  },
  {
    field: 'aspectRatio',
    label: 'Aspect Ratio',
    helper: 'Frame your preview canvas.',
    options: ASPECT_RATIO_OPTIONS,
  },
]

function PromptForm({
  formData,
  onFieldChange,
  onEnhance,
  onGenerate,
  onClear,
  onSuggestionSelect,
  onSourceImageSelect,
  onSourceImageRemove,
  isEnhancing,
  isGenerating,
  enhanceFeedback,
  sourceImages,
}: PromptFormProps) {
  const sourceImageCount = sourceImages.filter((image) => image.previewUrl).length
  const isImageMode = sourceImageCount > 0
  const isTwoImageMode = sourceImageCount === 2

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Prompt Direction</p>
          <h2 className={styles.title}>Craft the textile brief</h2>
          <p className={styles.subtitle}>
            Enhance the raw idea, keep every design choice intact, and guide the
            model with studio-level precision.
          </p>
        </div>
        <div className={styles.iconShell}>
          <SparkIcon className={styles.icon} />
        </div>
      </div>

      <PromptEditor
        label="Raw Prompt"
        value={formData.rawPrompt}
        onChange={(value) => onFieldChange('rawPrompt', value)}
        placeholder="Describe the textile pattern you want to generate..."
        helperText="Start with motif ideas, fabric feel, and any cultural or fashion cues."
      />

      <div className={styles.uploadGrid}>
        {sourceImages.map((image, index) => (
          <ImageUploadField
            key={index}
            title={index === 0 ? 'Reference Image A' : 'Reference Image B'}
            helperText={
              index === 0
                ? 'Primary reference for motifs, composition, or textile direction.'
                : 'Optional second reference for mixing styles, details, or layout cues.'
            }
            emptyBadgeText={index === 0 ? 'Optional' : 'Blend optional'}
            activeBadgeText={index === 0 ? 'Reference ready' : 'Blend reference ready'}
            previewText={
              index === 0
                ? 'Used as the main uploaded source for variation generation.'
                : 'Used as the second uploaded source when blending two references.'
            }
            previewUrl={image.previewUrl}
            fileName={image.fileName}
            onSelect={(file) => onSourceImageSelect(index, file)}
            onRemove={() => onSourceImageRemove(index)}
          />
        ))}
      </div>

      {isImageMode ? (
        <div className={styles.modeNotice}>
          <span className={styles.modeTitle}>
            {isTwoImageMode
              ? 'Two-image blend mode is active.'
              : 'Image variation mode is active.'}
          </span>
          <span className={styles.modeText}>
            Generate will call
            {' '}
            <code className={styles.modeCode}>
              {isTwoImageMode
                ? '/api/v1/design/generate-from-two-images'
                : '/api/v1/design/generate-from-image'}
            </code>
            {' '}
            and send the prompt with
            {' '}
            {isTwoImageMode
              ? 'both uploaded references as multipart/form-data.'
              : 'your uploaded reference image as multipart/form-data.'}
          </span>
        </div>
      ) : null}

      <div className={styles.suggestionBlock}>
        <p className={styles.suggestionTitle}>Quick inspiration</p>
        <div className={styles.suggestions}>
          {PROMPT_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className={styles.suggestionChip}
              onClick={() => onSuggestionSelect(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.enhanceRow}>
        <LoadingButton
          variant="secondary"
          loading={isEnhancing}
          onClick={onEnhance}
          disabled={!formData.rawPrompt.trim() || isGenerating}
        >
          Enhance Prompt
        </LoadingButton>

        {enhanceFeedback ? (
          <span
            className={[
              styles.feedback,
              enhanceFeedback.type === 'error'
                ? styles.feedbackError
                : styles.feedbackSuccess,
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {enhanceFeedback.text}
          </span>
        ) : (
          <span className={styles.feedbackMuted}>
            AI enhancement only updates the editable refined prompt field.
          </span>
        )}
      </div>

      <PromptEditor
        label="Enhanced Prompt"
        value={formData.enhancedPrompt}
        onChange={(value) => onFieldChange('enhancedPrompt', value)}
        placeholder="Your enhanced prompt will appear here, and you can still fine-tune it before generation."
        helperText="Editable output for final art direction before the image render."
        badge="Editable"
        rows={6}
      />

      <div className={styles.selectGrid}>
        {SELECT_FIELDS.map((field) => (
          <label key={field.field} className={styles.selectField}>
            <span className={styles.selectLabelRow}>
              <span className={styles.selectLabel}>{field.label}</span>
              <span className={styles.selectHint}>{field.helper}</span>
            </span>
            <span className={styles.selectShell}>
              <select
                className={styles.select}
                value={formData[field.field]}
                onChange={(event) => onFieldChange(field.field, event.target.value)}
              >
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </span>
          </label>
        ))}
      </div>

      <QualitySelector
        value={formData.quality}
        onChange={(value) => onFieldChange('quality', value)}
      />

      {isImageMode ? (
        <p className={styles.qualityNote}>
          Image-to-image currently supports
          {' '}
          <strong>Standard</strong>
          {' '}
          and
          {' '}
          <strong>Ultra</strong>
          . If
          {' '}
          <strong>Fast</strong>
          {' '}
          is selected, the request will use
          {' '}
          <strong>Standard</strong>
          .
        </p>
      ) : null}

      <div className={styles.footerActions}>
        <LoadingButton
          fullWidth
          loading={isGenerating}
          onClick={onGenerate}
          disabled={!formData.rawPrompt.trim() || isEnhancing}
        >
          {isTwoImageMode
            ? 'Generate Blend'
            : isImageMode
              ? 'Generate Variation'
              : 'Generate Image'}
        </LoadingButton>

        <button
          type="button"
          className={styles.clearButton}
          onClick={onClear}
          disabled={isEnhancing || isGenerating}
        >
          Clear Form
        </button>
      </div>
    </section>
  )
}

export default PromptForm
