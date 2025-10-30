import { useRef, useState } from 'react'
import axios from 'axios'

interface UploadButtonProps {
  currentPath: string
  onUploadSuccess: () => void
}

const API_BASE = import.meta.env.VITE_API_URL || '/api'

function UploadButton({ currentPath, onUploadSuccess }: UploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.append('file', file)

        await axios.post(`${API_BASE}/upload`, formData, {
          params: { path: currentPath },
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
      }

      onUploadSuccess()
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err) {
      alert('Failed to upload file(s)')
      console.error(err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="btn btn-primary"
      >
        {uploading ? 'Uploading...' : '↑ Upload Files'}
      </button>
    </>
  )
}

export default UploadButton
