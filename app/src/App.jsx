import React, { useState, useCallback, useRef, useEffect } from 'react'
import { Search, Mic, Upload, X, Check, Loader2, FileText, AlertCircle } from 'lucide-react'

// ✅ FOCUS-FIX: Isolated Search Input Component (prevents remounting)
const SearchInput = React.memo(({ 
  query, 
  setQuery, 
  loading, 
  isListening, 
  onSubmit, 
  startListening 
}) => {
  const inputRef = useRef(null)
  const [localQuery, setLocalQuery] = useState(query)
  
  // Sync local state mit parent state
  useEffect(() => {
    setLocalQuery(query)
  }, [query])
  
  // Focus-Management mit useRef
  useEffect(() => {
    if (inputRef.current && document.activeElement === inputRef.current) {
      const cursorPos = inputRef.current.selectionStart
      inputRef.current.setSelectionRange(cursorPos, cursorPos)
    }
  }, [localQuery])
  
  const handleChange = useCallback((e) => {
    const value = e.target.value
    setLocalQuery(value)
    setQuery(value)
  }, [setQuery])
  
  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    if (localQuery.trim() && !loading) {
      onSubmit()
    }
  }, [localQuery, loading, onSubmit])

  return (
    <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
      <div className="space-y-3 sm:space-y-0 sm:relative">
        <input
          ref={inputRef}
          key="alfred-search-input-isolated" // Stable key
          type="text"
          value={localQuery}
          onChange={handleChange}
          placeholder="Fragen Sie nach Unternehmenswissen..."
          className="w-full p-4 pr-4 sm:pr-24 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={loading || isListening}
        />
        <div className="flex justify-center space-x-3 sm:justify-end sm:space-x-2 sm:absolute sm:right-2 sm:top-2">
          <button
            type="button"
            onClick={startListening}
            disabled={loading || isListening}
            className={`p-3 sm:p-2 text-gray-600 hover:text-blue-600 transition-colors ${isListening ? 'text-red-500' : ''}`}
            title="Spracheingabe"
          >
            <Mic className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} />
          </button>
          <button
            type="submit"
            disabled={loading || !localQuery.trim() || isListening}
            className="p-3 sm:p-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Suchen"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </form>
  )
})

// Set display name for debugging
SearchInput.displayName = 'SearchInput'

// ✅ FOCUS-FIX: SearchInterface moved OUTSIDE App function (prevents recreation)
const SearchInterface = React.memo(({ 
  query, 
  setQuery, 
  loading, 
  isListening, 
  error, 
  response, 
  sources, 
  handleSubmit, 
  startListening 
}) => (
  <div className="space-y-6">
    {/* ✅ FOCUS-FIX: Isolated Search Input Component */}
    <SearchInput
      query={query}
      setQuery={setQuery}
      loading={loading}
      isListening={isListening}
      onSubmit={handleSubmit}
      startListening={startListening}
    />

    {/* Error Display */}
    {error && (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    )}

    {/* Loading */}
    {loading && (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Suche läuft...</span>
      </div>
    )}

    {/* Response */}
    {response && (
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Antwort</h3>
        <div className="prose prose-blue max-w-none">
          <p className="text-gray-700 whitespace-pre-wrap">{response}</p>
        </div>
        
        {sources.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="font-medium text-gray-900 mb-2">Quellen</h4>
            <ul className="space-y-1">
              {sources.map((source, index) => (
                <li key={index} className="text-sm text-gray-600">
                  • {source}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )}
  </div>
))

SearchInterface.displayName = 'SearchInterface'

// ✅ FOCUS-FIX: UploadInterface moved OUTSIDE App function (prevents recreation)
const UploadInterface = React.memo(({ 
  uploadFiles, 
  dragActive, 
  isUploading, 
  uploadProgress, 
  error,
  handleDrag, 
  handleDrop, 
  handleFileSelect, 
  removeFile, 
  handleUpload 
}) => (
  <div className="space-y-6">
    {/* Upload Header */}
    <div className="text-center">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-lg mb-6">
        <Upload className="w-12 h-12 mx-auto mb-4" />
        <h2 className="text-2xl font-bold">PDF-Dokumente hochladen</h2>
        <p className="mt-2 opacity-90">Erweitern Sie die Wissensdatenbank</p>
      </div>
    </div>

    {/* Drop Zone */}
    <div
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive 
        ? 'border-blue-400 bg-blue-50' 
        : 'border-blue-400 bg-blue-50 hover:border-blue-500'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <FileText className="w-16 h-16 text-blue-400 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        PDF-Dateien hier ablegen
      </h3>
      <p className="text-gray-600 mb-4">
        oder klicken Sie hier, um Dateien auszuwählen
      </p>
      <input
        type="file"
        multiple
        accept=".pdf"
        onChange={handleFileSelect}
        className="hidden"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer transition-colors"
      >
        <Upload className="w-4 h-4 mr-2" />
        Dateien auswählen
      </label>
      <p className="text-xs text-gray-500 mt-2">
        Nur PDF-Dateien, max. 50MB pro Datei
      </p>
    </div>

    {/* Error Display */}
    {error && (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    )}

    {/* File List */}
    {uploadFiles.length > 0 && (
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
          <h3 className="text-sm font-medium text-gray-900">Ausgewählte Dateien</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {uploadFiles.map((fileInfo) => (
            <div key={fileInfo.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="w-8 h-8 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{fileInfo.name}</p>
                    <p className="text-xs text-gray-500">
                      {(fileInfo.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {/* Progress Display */}
                  {uploadProgress[fileInfo.id] !== undefined && (
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress[fileInfo.id]}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">
                        {uploadProgress[fileInfo.id]}%
                      </span>
                    </div>
                  )}
                  
                  {/* Status Icons */}
                  {uploadProgress[fileInfo.id] === 100 ? (
                    <Check className="w-5 h-5 text-green-500" />
                  ) : uploadProgress[fileInfo.id] !== undefined ? (
                    <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                  ) : (
                    <button
                      onClick={() => removeFile(fileInfo.id)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      title="Datei entfernen"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Upload Button */}
        {uploadFiles.length > 0 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
            <button
              onClick={handleUpload}
              disabled={isUploading || uploadFiles.length === 0}
              className="w-full flex items-center justify-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Wird hochgeladen...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  {uploadFiles.length} Datei(en) hochladen
                </>
              )}
            </button>
          </div>
        )}
      </div>
    )}
  </div>
))

UploadInterface.displayName = 'UploadInterface'

function App() {
  // Tab State
  const [activeTab, setActiveTab] = useState('search') // 'search' | 'upload'
  
  // Search State 
  const [query, setQuery] = useState('')
  const [response, setResponse] = useState('')
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isListening, setIsListening] = useState(false)

  // Upload State
  const [uploadFiles, setUploadFiles] = useState([])
  const [dragActive, setDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})

  // ✅ FOCUS-FIX: useCallback for stable function references
  const handleSubmit = useCallback(async () => {
    if (!query.trim() || loading) return
    
    setLoading(true)
    setError('')
    setResponse('')
    setSources([])
    
    try {
      const queryParam = encodeURIComponent(query.trim())
      const result = await fetch(`https://rag-workflow.frankrath.com/webhook/nolte-gateway?query=${queryParam}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      })
      
      if (!result.ok) {
        throw new Error(`Server error: ${result.status}`)
      }
      
      const data = await result.json()
      
      if (data.answer) {
        setResponse(data.answer)
        if (data.sources && Array.isArray(data.sources)) {
          setSources(data.sources)
        }
      } else {
        setError('Keine Antwort vom Server erhalten')
      }
    } catch (err) {
      console.error('Fetch error:', err)
      setError(`Fehler bei der Abfrage: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }, [query, loading])

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Spracherkennung wird von diesem Browser nicht unterstützt')
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'de-DE'
    
    recognition.onstart = () => {
      setIsListening(true)
      setError('')
    }
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setQuery(transcript)
      setIsListening(false)
    }
    
    recognition.onerror = (event) => {
      setError(`Spracherkennungsfehler: ${event.error}`)
      setIsListening(false)
    }
    
    recognition.onend = () => {
      setIsListening(false)
    }
    
    recognition.start()
  }, [])

  // Upload Handler Functions (memoized for stable references)
  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFiles(files)
    }
  }, [])

  const handleFileSelect = useCallback((e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
    }
  }, [])

  const handleFiles = useCallback((files) => {
    const validFiles = []
    
    Array.from(files).forEach(file => {
      if (file.type === 'application/pdf') {
        if (file.size <= 50 * 1024 * 1024) { // 50MB limit
          validFiles.push({
            id: Date.now() + Math.random(),
            file: file,
            name: file.name,
            size: file.size
          })
        } else {
          setError(`Datei "${file.name}" ist zu groß (max. 50MB)`)
        }
      } else {
        setError(`Datei "${file.name}" ist keine PDF-Datei`)
      }
    })
    
    if (validFiles.length > 0) {
      setUploadFiles(prev => [...prev, ...validFiles])
      setError('')
    }
  }, [])

  const removeFile = useCallback((fileId) => {
    setUploadFiles(prev => prev.filter(f => f.id !== fileId))
    setUploadProgress(prev => {
      const newProgress = { ...prev }
      delete newProgress[fileId]
      return newProgress
    })
  }, [])

  const handleUpload = useCallback(async () => {
    if (uploadFiles.length === 0 || isUploading) return
    
    setIsUploading(true)
    setError('')
    
    try {
      for (const fileInfo of uploadFiles) {
        const formData = new FormData()
        formData.append('files', fileInfo.file)
        formData.append('title', fileInfo.name.replace('.pdf', ''))
        
        // Simulate progress
        setUploadProgress(prev => ({ ...prev, [fileInfo.id]: 0 }))
        
        const xhr = new XMLHttpRequest()
        
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100)
            setUploadProgress(prev => ({ ...prev, [fileInfo.id]: progress }))
          }
        }
        
        const uploadPromise = new Promise((resolve, reject) => {
          xhr.onload = () => {
            if (xhr.status === 200) {
              setUploadProgress(prev => ({ ...prev, [fileInfo.id]: 100 }))
              resolve(xhr.responseText)
            } else {
              reject(new Error(`Upload failed: ${xhr.status}`))
            }
          }
          xhr.onerror = () => reject(new Error('Network error'))
        })
        
        xhr.open('POST', '/api/upload')
        xhr.send(formData)
        
        await uploadPromise
      }
      
      // Clear files after successful upload
      setTimeout(() => {
        setUploadFiles([])
        setUploadProgress({})
      }, 2000)
      
    } catch (err) {
      console.error('Upload error:', err)
      setError(`Upload-Fehler: ${err.message}`)
    } finally {
      setIsUploading(false)
    }
  }, [uploadFiles, isUploading])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Alfred Nolte Wissen</h1>
          <p className="text-gray-600">Ihre intelligente Firmen-Wissensdatenbank</p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/70 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
          <div className="flex">
            <button
              onClick={() => setActiveTab('search')}
              className={`flex-1 px-6 py-4 font-medium text-center transition-colors ${
                activeTab === 'search'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/50 text-gray-700 hover:bg-blue-50'
              }`}
            >
              🔍 Wissensabfrage
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 px-6 py-4 font-medium text-center transition-colors ${
                activeTab === 'upload'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/50 text-gray-700 hover:bg-blue-50'
              }`}
            >
              📤 Upload
            </button>
          </div>

          {/* Tab Content */}
          <div className="bg-white/70 backdrop-blur-sm rounded-b-xl rounded-t-none shadow-lg p-8">
            {activeTab === 'search' && (
              <SearchInterface 
                query={query}
                setQuery={setQuery}
                loading={loading}
                isListening={isListening}
                error={error}
                response={response}
                sources={sources}
                handleSubmit={handleSubmit}
                startListening={startListening}
              />
            )}
            {activeTab === 'upload' && (
              <UploadInterface 
                uploadFiles={uploadFiles}
                dragActive={dragActive}
                isUploading={isUploading}
                uploadProgress={uploadProgress}
                error={error}
                handleDrag={handleDrag}
                handleDrop={handleDrop}
                handleFileSelect={handleFileSelect}
                removeFile={removeFile}
                handleUpload={handleUpload}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
