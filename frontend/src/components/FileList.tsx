import { FileItem } from '../App'

interface FileListProps {
  files: FileItem[]
  onNavigate: (path: string) => void
  onDelete: (path: string) => void
  onDownload: (path: string, name: string) => void
}

function FileList({ files, onNavigate, onDelete, onDownload }: FileListProps) {
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '-'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleString()
  }

  if (files.length === 0) {
    return <div className="empty-state">No files or folders here yet</div>
  }

  return (
    <div className="file-list">
      <div className="file-list-header">
        <div className="col-name">Name</div>
        <div className="col-size">Size</div>
        <div className="col-modified">Modified</div>
        <div className="col-actions">Actions</div>
      </div>

      {files.map((file) => (
        <div key={file.path} className="file-item">
          <div className="col-name">
            {file.is_directory ? (
              <button
                onClick={() => onNavigate(file.path)}
                className="file-link folder"
              >
                📁 {file.name}
              </button>
            ) : (
              <span className="file-link file">📄 {file.name}</span>
            )}
          </div>
          <div className="col-size">{formatSize(file.size)}</div>
          <div className="col-modified">{formatDate(file.modified)}</div>
          <div className="col-actions">
            {!file.is_directory && (
              <button
                onClick={() => onDownload(file.path, file.name)}
                className="btn-action"
                title="Download"
              >
                ⬇️
              </button>
            )}
            <button
              onClick={() => onDelete(file.path)}
              className="btn-action danger"
              title="Delete"
            >
              🗑️
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default FileList
