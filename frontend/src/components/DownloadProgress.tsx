import { useEffect, useState } from 'react'
import './DownloadProgress.css'

export interface DownloadProgressProps {
  fileName: string
  downloadedBytes: number
  totalBytes: number
  speed: number
  onCancel?: () => void
}

function DownloadProgress({ fileName, downloadedBytes, totalBytes, speed, onCancel }: DownloadProgressProps) {
  const [timeRemaining, setTimeRemaining] = useState<string>('')

  useEffect(() => {
    if (speed > 0 && totalBytes > downloadedBytes) {
      const remaining = (totalBytes - downloadedBytes) / speed
      if (remaining < 60) {
        setTimeRemaining(`${Math.ceil(remaining)}s`)
      } else if (remaining < 3600) {
        setTimeRemaining(`${Math.ceil(remaining / 60)}m`)
      } else {
        setTimeRemaining(`${Math.ceil(remaining / 3600)}h`)
      }
    } else {
      setTimeRemaining('')
    }
  }, [downloadedBytes, totalBytes, speed])

  const percentage = totalBytes > 0 ? Math.round((downloadedBytes / totalBytes) * 100) : 0
  const downloadedMB = (downloadedBytes / (1024 * 1024)).toFixed(2)
  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2)
  const speedMBps = (speed / (1024 * 1024)).toFixed(2)

  return (
    <div className="download-progress">
      <div className="download-info">
        <div className="download-file-name">📥 {fileName}</div>
        <div className="download-stats">
          <span>{downloadedMB} MB / {totalMB} MB</span>
          <span className="separator">•</span>
          <span>{speedMBps} MB/s</span>
          {timeRemaining && (
            <>
              <span className="separator">•</span>
              <span>{timeRemaining} remaining</span>
            </>
          )}
          <span className="separator">•</span>
          <span>{percentage}%</span>
        </div>
      </div>
      <div className="progress-bar-container">
        <div className="progress-bar" style={{ width: `${percentage}%` }}></div>
      </div>
      {onCancel && (
        <button onClick={onCancel} className="btn-cancel" title="Cancel download">
          ✕
        </button>
      )}
    </div>
  )
}

export default DownloadProgress
