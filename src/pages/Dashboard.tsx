import { useEffect, useRef, useState } from 'react'
import Header from '../components/Header'
import HistoryPanel from '../components/HistoryPanel'
import PreviewPanel from '../components/PreviewPanel'
import PromptForm from '../components/PromptForm'
import StatCard from '../components/StatCard'
import { GridIcon, HistoryIcon, ImageIcon, SparkIcon } from '../components/StudioIcons'
import { DEFAULT_FORM_STATE, DESIGN_TYPE_OPTIONS } from '../data/studioOptions'
import {
  enhancePrompt,
  generateDesign,
  generateDesignFromImage,
  generateDesignFromTwoImages,
  getUserHistory,
} from '../services/api'
import type { FormState, GenerationRecord, NoticeState } from '../types/studio'
import {
  countEnhancedPrompts,
  createDownloadName,
  createGenerationRecord,
  formatDateTime,
  getFavoriteCategory,
  getOptionLabel,
  humanizeModelName,
  normalizeImageEditQuality,
} from '../utils/studio'
import styles from './Dashboard.module.css'

const USER_ID = 1
type SourceImageState = {
  file: File | null
  previewUrl: string | null
  fileName: string | null
}

const EMPTY_SOURCE_IMAGE: SourceImageState = {
  file: null,
  previewUrl: null,
  fileName: null,
}

function Dashboard() {
  const [formData, setFormData] = useState<FormState>(DEFAULT_FORM_STATE)
  const [history, setHistory] = useState<GenerationRecord[]>([])
  const [currentGeneration, setCurrentGeneration] = useState<GenerationRecord | null>(null)
  const [notice, setNotice] = useState<NoticeState | null>(null)
  const [enhanceFeedback, setEnhanceFeedback] = useState<NoticeState | null>(null)
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isHistoryLoading, setIsHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [enhancedCount, setEnhancedCount] = useState(0)
  const [sourceImages, setSourceImages] = useState<SourceImageState[]>([
    { ...EMPTY_SOURCE_IMAGE },
    { ...EMPTY_SOURCE_IMAGE },
  ])
  const sourceImagesRef = useRef(sourceImages)

  sourceImagesRef.current = sourceImages

  useEffect(() => {
    if (!notice) {
      return undefined
    }

    const timeout = window.setTimeout(() => {
      setNotice(null)
    }, 3600)

    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    let cancelled = false

    async function loadHistory() {
      setIsHistoryLoading(true)
      setHistoryError(null)

      try {
        const response = await getUserHistory(USER_ID)

        if (cancelled) {
          return
        }

        setHistory(response)
        setEnhancedCount(countEnhancedPrompts(response))
        setCurrentGeneration((current) => current ?? response[0] ?? null)
      } catch (error) {
        if (cancelled) {
          return
        }

        setHistoryError(
          error instanceof Error
            ? `${error.message}. Showing local session history only.`
            : 'Unable to load history right now. Showing local session history only.',
        )
      } finally {
        if (!cancelled) {
          setIsHistoryLoading(false)
        }
      }
    }

    void loadHistory()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      for (const image of sourceImagesRef.current) {
        if (image.previewUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(image.previewUrl)
        }
      }
    }
  }, [])

  function showNotice(nextNotice: NoticeState) {
    setNotice(nextNotice)
  }

  function updateField(field: keyof FormState, value: string) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function replaceSourceImage(slotIndex: number, file: File | null) {
    if (file && !file.type.startsWith('image/')) {
      showNotice({
        type: 'error',
        text: 'Please choose a valid image file.',
      })
      return
    }

    setSourceImages((current) => {
      const next = [...current]
      const previous = next[slotIndex]

      if (previous.previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previous.previewUrl)
      }

      next[slotIndex] = file
        ? {
            file,
            previewUrl: URL.createObjectURL(file),
            fileName: file.name,
          }
        : { ...EMPTY_SOURCE_IMAGE }

      return next
    })
  }

  function buildEnhancePayload(current: FormState) {
    return {
      prompt: current.rawPrompt.trim(),
      design_type: current.designType,
      palette: current.palette,
      use_case: current.useCase,
      repeat_type: current.repeatType,
      aspect_ratio: current.aspectRatio,
      quality: current.quality,
      user_id: USER_ID,
    } as const
  }

  async function handleEnhancePrompt() {
    if (!formData.rawPrompt.trim()) {
      const nextNotice = {
        type: 'error',
        text: 'Add a raw prompt before enhancing.',
      } satisfies NoticeState

      setEnhanceFeedback(nextNotice)
      showNotice(nextNotice)
      return
    }

    setIsEnhancing(true)
    setEnhanceFeedback(null)

    try {
      const response = await enhancePrompt(buildEnhancePayload(formData))

      setFormData((current) => ({
        ...current,
        enhancedPrompt: response.enhancedPrompt,
      }))
      setEnhancedCount((current) => current + 1)

      const successNotice = {
        type: 'success',
        text: response.message || 'Prompt enhanced successfully',
      } satisfies NoticeState

      setEnhanceFeedback(successNotice)
      showNotice(successNotice)
    } catch (error) {
      const errorNotice = {
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Prompt enhancement failed. Please try again.',
      } satisfies NoticeState

      setEnhanceFeedback(errorNotice)
      showNotice(errorNotice)
    } finally {
      setIsEnhancing(false)
    }
  }

  async function handleGenerateImage() {
    if (!formData.rawPrompt.trim()) {
      showNotice({
        type: 'error',
        text: 'Add a prompt before generating an image.',
      })
      return
    }

    setIsGenerating(true)
    setEnhanceFeedback(null)

    const finalEnhancedPrompt =
      formData.enhancedPrompt.trim() || formData.rawPrompt.trim()
    const filledSourceImages = sourceImages.filter((image) => image.file)
    const isImageVariation = filledSourceImages.length > 0
    const isTwoImageVariation = filledSourceImages.length === 2

    try {
      const imageQuality = normalizeImageEditQuality(formData.quality)
      const effectiveQuality = isImageVariation ? imageQuality : formData.quality

      const response = isTwoImageVariation
        ? await generateDesignFromTwoImages({
            image_1: filledSourceImages[0].file!,
            image_2: filledSourceImages[1].file!,
            prompt: finalEnhancedPrompt,
            design_type: formData.designType,
            palette: formData.palette,
            use_case: formData.useCase,
            repeat_type: formData.repeatType,
            aspect_ratio: formData.aspectRatio,
            quality: imageQuality,
            user_id: USER_ID,
          })
        : isImageVariation
          ? await generateDesignFromImage({
              file: filledSourceImages[0].file!,
              prompt: finalEnhancedPrompt,
              design_type: formData.designType,
              palette: formData.palette,
              use_case: formData.useCase,
              repeat_type: formData.repeatType,
              aspect_ratio: formData.aspectRatio,
              quality: imageQuality,
              user_id: USER_ID,
            })
          : await generateDesign({
              ...buildEnhancePayload(formData),
              enhanced_prompt: finalEnhancedPrompt,
            })

      const nextRecord = createGenerationRecord(
        response,
        {
          ...formData,
          enhancedPrompt: finalEnhancedPrompt,
          quality: effectiveQuality,
        },
        {
          generationMode: isImageVariation ? 'image' : 'text',
          promptOverride: formData.rawPrompt.trim(),
          qualityOverride: effectiveQuality,
        },
      )

      setFormData((current) => ({
        ...current,
        enhancedPrompt: finalEnhancedPrompt,
        quality: effectiveQuality,
      }))
      setCurrentGeneration(nextRecord)
      setHistory((current) => [
        nextRecord,
        ...current.filter((item) => item.id !== nextRecord.id),
      ])
      showNotice({
        type: 'success',
        text:
          isImageVariation && formData.quality === 'fast'
            ? `${response.message || 'Image generated successfully'} Standard quality was used because uploaded-image generation does not support Fast.`
            : response.message || 'Image generated successfully',
      })
    } catch (error) {
      showNotice({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Image generation failed. Please try again.',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  function handleReuseHistory(item: GenerationRecord) {
    setFormData({
      rawPrompt: item.prompt,
      enhancedPrompt: item.finalPrompt,
      designType: item.designType,
      palette: item.palette,
      useCase: item.useCase,
      repeatType: item.repeatType,
      aspectRatio: item.aspectRatio,
      quality: item.quality,
    })
    setSourceImages([
      { ...EMPTY_SOURCE_IMAGE },
      { ...EMPTY_SOURCE_IMAGE },
    ])
    setCurrentGeneration(item)
    setEnhanceFeedback(null)
    showNotice({
      type: 'info',
      text: `Prompt restored from ${formatDateTime(item.createdAt)}.`,
    })
  }

  function handleClearForm() {
    setFormData(DEFAULT_FORM_STATE)
    setSourceImages([
      { ...EMPTY_SOURCE_IMAGE },
      { ...EMPTY_SOURCE_IMAGE },
    ])
    setEnhanceFeedback(null)
    showNotice({
      type: 'info',
      text: 'Prompt form cleared.',
    })
  }

  async function handleCopyPrompt() {
    const value =
      currentGeneration?.finalPrompt ||
      formData.enhancedPrompt ||
      formData.rawPrompt

    if (!value.trim()) {
      showNotice({
        type: 'error',
        text: 'There is no prompt content to copy yet.',
      })
      return
    }

    try {
      await navigator.clipboard.writeText(value)
      showNotice({
        type: 'success',
        text: 'Prompt copied to clipboard.',
      })
    } catch {
      showNotice({
        type: 'error',
        text: 'Clipboard access was unavailable. Please copy manually.',
      })
    }
  }

  function handleDownloadImage() {
    if (!currentGeneration) {
      return
    }

    const link = document.createElement('a')
    link.href = currentGeneration.imageUrl
    link.download = createDownloadName(currentGeneration)
    link.target = '_blank'
    link.rel = 'noreferrer'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    showNotice({
      type: 'success',
      text: 'Image download started.',
    })
  }

  function handleSaveCurrent() {
    if (!currentGeneration) {
      return
    }

    if (currentGeneration.saved) {
      showNotice({
        type: 'info',
        text: 'This generation is already saved.',
      })
      return
    }

    setCurrentGeneration((current) =>
      current ? { ...current, saved: true } : current,
    )
    setHistory((current) =>
      current.map((item) =>
        item.id === currentGeneration.id ? { ...item, saved: true } : item,
      ),
    )

    showNotice({
      type: 'success',
      text: 'Generation saved to your session history.',
    })
  }

  const favoriteCategory =
    getFavoriteCategory(history) || formData.designType

  const lastModel =
    currentGeneration?.modelName || history[0]?.modelName || 'Not generated yet'

  const statCards = [
    {
      label: 'Total generations',
      value: String(history.length),
      helper:
        history.length > 0
          ? 'Session history is ready for rapid reuse.'
          : 'Start generating to build your studio archive.',
      icon: <ImageIcon />,
      tone: 'primary' as const,
    },
    {
      label: 'Enhanced prompts',
      value: String(enhancedCount),
      helper: 'Count of prompts refined through the AI enhancer.',
      icon: <SparkIcon />,
      tone: 'warm' as const,
    },
    {
      label: 'Last model used',
      value: humanizeModelName(lastModel),
      helper: 'Active render engine across your most recent generation.',
      icon: <HistoryIcon />,
      tone: 'soft' as const,
    },
    {
      label: 'Favorite category',
      value: getOptionLabel(DESIGN_TYPE_OPTIONS, favoriteCategory),
      helper: 'Most frequently used design direction in this studio view.',
      icon: <GridIcon />,
      tone: 'neutral' as const,
    },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.glowOne} />
      <div className={styles.glowTwo} />

      <div className={styles.shell}>
        <Header
          activeModel={humanizeModelName(lastModel)}
          rightMeta={
            <>
              <span className={styles.metaPill}>User ID #{USER_ID}</span>
              <span className={styles.metaPill}>Responsive studio dashboard</span>
            </>
          }
        />

        {notice ? (
          <div
            className={[
              styles.notice,
              notice.type === 'success'
                ? styles.noticeSuccess
                : notice.type === 'error'
                  ? styles.noticeError
                  : styles.noticeInfo,
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {notice.text}
          </div>
        ) : null}

        <section className={styles.statsGrid}>
          {statCards.map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </section>

        <section className={styles.workspace}>
          <div className={styles.formColumn}>
            <PromptForm
              formData={formData}
              onFieldChange={updateField}
              onEnhance={handleEnhancePrompt}
              onGenerate={handleGenerateImage}
              onClear={handleClearForm}
              onSuggestionSelect={(value) => updateField('rawPrompt', value)}
              onSourceImageSelect={replaceSourceImage}
              onSourceImageRemove={(slotIndex) => replaceSourceImage(slotIndex, null)}
              isEnhancing={isEnhancing}
              isGenerating={isGenerating}
              enhanceFeedback={enhanceFeedback}
              sourceImages={sourceImages}
            />
          </div>

          <div className={styles.previewColumn}>
            <PreviewPanel
              formData={formData}
              currentGeneration={currentGeneration}
              isGenerating={isGenerating}
              sourceImagePreviewUrls={sourceImages.flatMap((image) =>
                image.previewUrl ? [image.previewUrl] : [],
              )}
              onDownload={handleDownloadImage}
              onRegenerate={handleGenerateImage}
              onSave={handleSaveCurrent}
              onCopyPrompt={() => {
                void handleCopyPrompt()
              }}
            />
          </div>
        </section>

        <HistoryPanel
          history={history}
          isLoading={isHistoryLoading}
          error={historyError}
          selectedId={currentGeneration?.id ?? null}
          onReuse={handleReuseHistory}
        />
      </div>
    </div>
  )
}

export default Dashboard
