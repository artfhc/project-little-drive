import { useState, useEffect } from 'react'
import axios from 'axios'
import FileList from './components/FileList'
import UploadButton from './components/UploadButton'
import './App.css'

export interface FileItem {
  name: string
  path: string
  is_directory: boolean
  size: number
  modified: number
}

const API_BASE = import.meta.env.VITE_API_URL || '/api'

function App() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [currentPath, setCurrentPath] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newFolderName, setNewFolderName] = useState('')
  const [showNewFolder, setShowNewFolder] = useState(false)

  const fetchFiles = async (path: string = '') => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get(`${API_BASE}/files`, {
        params: { path }
      })
      setFiles(response.data.items)
      setCurrentPath(response.data.current_path)
    } catch (err) {
      setError('Failed to load files')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFiles()
  }, [])

  const handleNavigate = (path: string) => {
    fetchFiles(path)
  }

  const handleUploadSuccess = () => {
    fetchFiles(currentPath)
  }

  const handleDelete = async (filePath: string) => {
    if (!confirm('Are you sure you want to delete this item?')) {
      return
    }

    try {
      await axios.delete(`${API_BASE}/delete/${filePath}`)
      fetchFiles(currentPath)
    } catch (err) {
      alert('Failed to delete item')
      console.error(err)
    }
  }

  const handleDownload = async (filePath: string, fileName: string) => {
    try {
      const response = await axios.get(`${API_BASE}/download/${filePath}`, {
        responseType: 'blob'
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', fileName)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert('Failed to download file')
      console.error(err)
    }
  }

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFolderName.trim()) return

    try {
      await axios.post(`${API_BASE}/create-folder`, null, {
        params: {
          path: currentPath,
          name: newFolderName
        }
      })
      setNewFolderName('')
      setShowNewFolder(false)
      fetchFiles(currentPath)
    } catch (err) {
      alert('Failed to create folder')
      console.error(err)
    }
  }

  const navigateUp = () => {
    const parts = currentPath.split('/').filter(Boolean)
    parts.pop()
    const parentPath = parts.join('/')
    handleNavigate(parentPath)
  }

  const getPathParts = () => {
    if (!currentPath) return []
    return currentPath.split('/').filter(Boolean)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>📁 Little Drive</h1>
        <p className="subtitle">Local Network File Sharing</p>
      </header>

      <div className="container">
        <div className="toolbar">
          <div className="breadcrumb">
            <button onClick={() => handleNavigate('')} className="breadcrumb-item">
              Home
            </button>
            {getPathParts().map((part, index) => {
              const path = getPathParts().slice(0, index + 1).join('/')
              return (
                <span key={path}>
                  <span className="breadcrumb-separator">/</span>
                  <button onClick={() => handleNavigate(path)} className="breadcrumb-item">
                    {part}
                  </button>
                </span>
              )
            })}
          </div>

          <div className="actions">
            {currentPath && (
              <button onClick={navigateUp} className="btn btn-secondary">
                ↑ Up
              </button>
            )}
            <button
              onClick={() => setShowNewFolder(!showNewFolder)}
              className="btn btn-secondary"
            >
              + New Folder
            </button>
            <UploadButton
              currentPath={currentPath}
              onUploadSuccess={handleUploadSuccess}
            />
          </div>
        </div>

        {showNewFolder && (
          <form onSubmit={handleCreateFolder} className="new-folder-form">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="input"
              autoFocus
            />
            <button type="submit" className="btn btn-primary">
              Create
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNewFolder(false)
                setNewFolderName('')
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </form>
        )}

        {error && <div className="error">{error}</div>}

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <FileList
            files={files}
            onNavigate={handleNavigate}
            onDelete={handleDelete}
            onDownload={handleDownload}
          />
        )}
      </div>
    </div>
  )
}

export default App
