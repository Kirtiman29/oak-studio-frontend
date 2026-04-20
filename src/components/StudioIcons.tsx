import type { SVGProps } from 'react'

function BaseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.85"
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    />
  )
}

export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <rect x="5" y="5" width="38" height="38" rx="14" fill="url(#brandGradient)" />
      <path
        d="M15 17.5C15 15.8431 16.3431 14.5 18 14.5H30C31.6569 14.5 33 15.8431 33 17.5V30.5C33 32.1569 31.6569 33.5 30 33.5H18C16.3431 33.5 15 32.1569 15 30.5V17.5Z"
        stroke="rgba(255,255,255,0.9)"
        strokeWidth="2"
      />
      <path
        d="M18.5 19.5H29.5M18.5 24H29.5M18.5 28.5H25.5"
        stroke="white"
        strokeWidth="2"
      />
      <defs>
        <linearGradient id="brandGradient" x1="6" y1="8" x2="42" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF8B3A" />
          <stop offset="1" stopColor="#EF5A22" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function SparkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3L13.9 8.1L19 10L13.9 11.9L12 17L10.1 11.9L5 10L10.1 8.1L12 3Z" />
      <path d="M19.5 16L20.3 18.2L22.5 19L20.3 19.8L19.5 22L18.7 19.8L16.5 19L18.7 18.2L19.5 16Z" />
    </BaseIcon>
  )
}

export function GridIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="4" width="7" height="7" rx="1.75" />
      <rect x="13" y="4" width="7" height="7" rx="1.75" />
      <rect x="4" y="13" width="7" height="7" rx="1.75" />
      <rect x="13" y="13" width="7" height="7" rx="1.75" />
    </BaseIcon>
  )
}

export function ImageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M20.5 15L15.5 10L7 19" />
    </BaseIcon>
  )
}

export function HistoryIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <path d="M4.5 12A7.5 7.5 0 1 0 7 6.6" />
      <path d="M4.5 4.5V9H9" />
      <path d="M12 8.5V12.2L14.7 14.2" />
    </BaseIcon>
  )
}

export function UserCircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="9.2" r="2.2" />
      <path d="M7.5 17.1C8.8 15.2 10.2 14.3 12 14.3C13.8 14.3 15.2 15.2 16.5 17.1" />
    </BaseIcon>
  )
}

export function DownloadIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4V14" />
      <path d="M8.2 10.8L12 14.6L15.8 10.8" />
      <path d="M5 19H19" />
    </BaseIcon>
  )
}

export function RefreshIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <path d="M20 12A8 8 0 0 0 6.3 6.3" />
      <path d="M4 4V9H9" />
      <path d="M4 12A8 8 0 0 0 17.7 17.7" />
      <path d="M20 20V15H15" />
    </BaseIcon>
  )
}

export function SaveIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <path d="M6 4.5H16.6L20 7.9V19.5H4V6.5C4 5.39543 4.89543 4.5 6 4.5Z" />
      <path d="M8 4.5V10H15V4.5" />
      <path d="M8.5 15.5H15.5" />
    </BaseIcon>
  )
}

export function CopyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <rect x="8" y="8" width="11" height="11" rx="2.2" />
      <path d="M6.5 15.5H5.5C4.4 15.5 3.5 14.6 3.5 13.5V5.5C3.5 4.4 4.4 3.5 5.5 3.5H13.5C14.6 3.5 15.5 4.4 15.5 5.5V6.5" />
    </BaseIcon>
  )
}

export function UploadIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <path d="M12 15V5" />
      <path d="M8.3 8.7L12 5L15.7 8.7" />
      <path d="M4.5 15.5V17.5C4.5 18.6046 5.39543 19.5 6.5 19.5H17.5C18.6046 19.5 19.5 18.6046 19.5 17.5V15.5" />
    </BaseIcon>
  )
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <BaseIcon {...props}>
      <path d="M6 6L18 18" />
      <path d="M18 6L6 18" />
    </BaseIcon>
  )
}
