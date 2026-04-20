import {
  DESIGN_TYPE_OPTIONS,
  PALETTE_OPTIONS,
  REPEAT_TYPE_OPTIONS,
  USE_CASE_OPTIONS,
} from '../data/studioOptions'
import type { FormState, GenerationRecord } from '../types/studio'
import {
  QUALITY_LABELS,
  formatDateTime,
  getOptionLabel,
  toAspectRatioCss,
} from '../utils/studio'
import {
  CopyIcon,
  DownloadIcon,
  ImageIcon,
  RefreshIcon,
  SaveIcon,
  SparkIcon,
} from './StudioIcons'
import styles from './PreviewPanel.module.css'

interface PreviewPanelProps {
  formData: FormState
  currentGeneration: GenerationRecord | null
  isGenerating: boolean
  sourceImagePreviewUrls: string[]
  onDownload: () => void
  onRegenerate: () => void
  onSave: () => void
  onCopyPrompt: () => void
}

function PreviewPanel({
  formData,
  currentGeneration,
  isGenerating,
  sourceImagePreviewUrls,
  onDownload,
  onRegenerate,
  onSave,
  onCopyPrompt,
}: PreviewPanelProps) {
  const generationMode =
    currentGeneration?.generationMode || (sourceImagePreviewUrls.length > 0 ? 'image' : 'text')
  const referenceTitle =
    sourceImagePreviewUrls.length === 2
      ? 'Source image references'
      : 'Source image reference'
  const referenceText =
    sourceImagePreviewUrls.length === 2
      ? 'This session is set to blend two uploaded references into a single textile direction.'
      : 'This session is set to image-to-image generation using an uploaded textile or artwork reference.'
  const previewPrompt =
    currentGeneration?.finalPrompt ||
    formData.enhancedPrompt ||
    formData.rawPrompt ||
    'Your refined textile direction will appear here once the prompt is ready.'

  const previewAspectRatio = toAspectRatioCss(
    currentGeneration?.aspectRatio || formData.aspectRatio,
  )

  const chips = [
    getOptionLabel(DESIGN_TYPE_OPTIONS, currentGeneration?.designType || formData.designType),
    getOptionLabel(PALETTE_OPTIONS, currentGeneration?.palette || formData.palette),
    getOptionLabel(USE_CASE_OPTIONS, currentGeneration?.useCase || formData.useCase),
    getOptionLabel(
      REPEAT_TYPE_OPTIONS,
      currentGeneration?.repeatType || formData.repeatType,
    ),
  ]

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Live Output Preview</p>
          <h2 className={styles.title}>Studio canvas</h2>
          <p className={styles.subtitle}>
            Watch the render state, inspect the final prompt, and export or reuse
            the latest generation.
          </p>
        </div>
        <div className={styles.statusPill}>
          <span className={styles.statusDot} />
          {isGenerating
            ? 'Generating'
            : currentGeneration
              ? 'Latest render'
              : 'Awaiting first render'}
        </div>
      </div>

      {sourceImagePreviewUrls.length > 0 ? (
        <div
          className={[
            styles.referenceCard,
            sourceImagePreviewUrls.length === 2 ? styles.referenceCardTwo : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div
            className={[
              styles.referenceMediaGrid,
              sourceImagePreviewUrls.length === 2 ? styles.referenceMediaGridTwo : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {sourceImagePreviewUrls.map((imageUrl, index) => (
              <div key={imageUrl} className={styles.referenceMedia}>
                <img
                  className={styles.referenceImage}
                  src={imageUrl}
                  alt={`Source reference ${index + 1}`}
                />
              </div>
            ))}
          </div>
          <div className={styles.referenceBody}>
            <p className={styles.referenceLabel}>{referenceTitle}</p>
            <p className={styles.referenceText}>{referenceText}</p>
          </div>
        </div>
      ) : null}

      <div className={styles.previewShell}>
        <div className={styles.canvas} style={{ aspectRatio: previewAspectRatio }}>
          {isGenerating ? (
            <div className={styles.loadingState}>
              <div className={styles.loadingPattern} />
              <div className={styles.loadingContent}>
                <span className={styles.loadingBadge}>
                  <SparkIcon className={styles.loadingIcon} />
                  Rendering textile preview
                </span>
                <h3 className={styles.loadingTitle}>Weaving your design directions together</h3>
                <p className={styles.loadingText}>
                  The model is preparing the pattern, texture rhythm, and palette
                  depth for the selected quality mode.
                </p>
                <div className={styles.loadingBars}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          ) : currentGeneration?.imageUrl ? (
            <>
              <img
                className={styles.previewImage}
                src={currentGeneration.imageUrl}
                alt={currentGeneration.prompt}
              />
              <div className={styles.imageOverlay}>
                <span className={styles.overlayBadge}>
                  {QUALITY_LABELS[currentGeneration.quality]}
                </span>
                <span className={styles.overlayTimestamp}>
                  {formatDateTime(currentGeneration.createdAt)}
                </span>
              </div>
            </>
          ) : (
            <div className={styles.placeholder}>
              <div className={styles.placeholderPattern} />
              <div className={styles.placeholderContent}>
                <span className={styles.placeholderBadge}>
                  <ImageIcon className={styles.placeholderIcon} />
                  Preview ready
                </span>
                <h3 className={styles.placeholderTitle}>
                  A premium textile mockup will appear here
                </h3>
                <p className={styles.placeholderText}>
                  Enhance the prompt, choose your design settings, and generate a
                  polished swatch preview for your studio workflow.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={styles.chips}>
        {chips.map((chip) => (
          <span key={chip} className={styles.chip}>
            {chip}
          </span>
        ))}
      </div>

      <div className={styles.infoGrid}>
        <article className={styles.infoCard}>
          <p className={styles.infoLabel}>Generation mode</p>
          <p className={styles.infoValue}>
            {sourceImagePreviewUrls.length === 2
              ? 'Two-image blend'
              : generationMode === 'image'
                ? 'Image variation'
                : 'Text to image'}
          </p>
        </article>

        <article className={styles.infoCard}>
          <p className={styles.infoLabel}>Selected quality</p>
          <p className={styles.infoValue}>
            {QUALITY_LABELS[currentGeneration?.quality || formData.quality]}
          </p>
        </article>

        <article className={styles.infoCard}>
          <p className={styles.infoLabel}>Timestamp</p>
          <p className={styles.infoValue}>
            {currentGeneration ? formatDateTime(currentGeneration.createdAt) : 'Ready when you are'}
          </p>
        </article>

        <article className={styles.infoCard}>
          <p className={styles.infoLabel}>Save state</p>
          <p className={styles.infoValue}>
            {currentGeneration?.saved ? 'Saved' : currentGeneration ? 'Draft' : 'Not generated'}
          </p>
        </article>
      </div>

      <article className={styles.promptCard}>
        <p className={styles.infoLabel}>Final enhanced prompt</p>
        <p className={styles.promptText}>{previewPrompt}</p>
      </article>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.actionButton}
          onClick={onDownload}
          disabled={!currentGeneration || isGenerating}
        >
          <DownloadIcon className={styles.actionIcon} />
          Download
        </button>
        <button
          type="button"
          className={styles.actionButton}
          onClick={onRegenerate}
          disabled={isGenerating || !formData.rawPrompt.trim()}
        >
          <RefreshIcon className={styles.actionIcon} />
          Regenerate
        </button>
        <button
          type="button"
          className={styles.actionButton}
          onClick={onSave}
          disabled={!currentGeneration || currentGeneration.saved}
        >
          <SaveIcon className={styles.actionIcon} />
          {currentGeneration?.saved ? 'Saved' : 'Save'}
        </button>
        <button
          type="button"
          className={styles.actionButton}
          onClick={onCopyPrompt}
          disabled={!previewPrompt.trim()}
        >
          <CopyIcon className={styles.actionIcon} />
          Copy prompt
        </button>
      </div>
    </section>
  )
}

export default PreviewPanel
