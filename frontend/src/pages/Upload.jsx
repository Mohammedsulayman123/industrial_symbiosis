import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FileUpload from '../components/FileUpload'
import { uploadDocument, getTaskStatus } from '../services/api'

const Upload = () => {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [taskId, setTaskId] = useState(null)
  const [progress, setProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState(null)
  const navigate = useNavigate()

  const handleUpload = async (file) => {
    setIsUploading(true)
    setUploadStatus('uploading')
    setProgress(10)
    setErrorMessage(null)

    try {
      // Upload file
      const response = await uploadDocument(file)
      setTaskId(response.task_id)
      setUploadStatus('processing')
      setProgress(30)

      // Poll for task completion
      const pollTask = async () => {
        const maxAttempts = 30
        let attempts = 0

        const interval = setInterval(async () => {
          attempts++
          try {
            const task = await getTaskStatus(response.task_id)
            
            // Update progress
            const progressValue = Math.min(30 + (attempts * 2), 90)
            setProgress(progressValue)
            
            if (task.status === 'completed') {
              clearInterval(interval)
              setUploadStatus('completed')
              setProgress(100)
              setIsUploading(false)
              
              // Navigate to profile after a short delay
              setTimeout(() => {
                if (task.profile_id) {
                  navigate(`/profiles/${task.profile_id}`)
                } else {
                  navigate('/profiles')
                }
              }, 2000)
            } else if (task.status === 'failed') {
              clearInterval(interval)
              setUploadStatus('failed')
              setErrorMessage(task.error || 'Document processing failed. Please check the file format and try again.')
              setIsUploading(false)
            } else if (attempts >= maxAttempts) {
              clearInterval(interval)
              setUploadStatus('timeout')
              setIsUploading(false)
            }
          } catch (error) {
            console.error('Error polling task:', error)
            if (attempts >= maxAttempts) {
              clearInterval(interval)
              setUploadStatus('error')
              setErrorMessage(error.response?.data?.error || error.message || 'Failed to check task status')
              setIsUploading(false)
            }
          }
        }, 2000) // Poll every 2 seconds
      }

      pollTask()
    } catch (error) {
      console.error('Upload failed:', error)
      setUploadStatus('error')
      const errorMsg = error.response?.data?.error || error.message || 'Failed to upload file. Please try again.'
      setErrorMessage(errorMsg)
      setIsUploading(false)
    }
  }

  const getStatusConfig = () => {
    switch (uploadStatus) {
      case 'uploading':
        return {
          icon: 'upload',
          title: 'Uploading file...',
          description: 'Please wait while we upload your document',
          color: 'blue',
          gradient: 'from-blue-500 to-blue-600'
        }
      case 'processing':
        return {
          icon: 'processing',
          title: 'Processing document...',
          description: 'Extracting information from your document',
          color: 'purple',
          gradient: 'from-purple-500 to-indigo-600'
        }
      case 'completed':
        return {
          icon: 'success',
          title: 'Success!',
          description: 'Document processed successfully. Redirecting...',
          color: 'green',
          gradient: 'from-emerald-500 to-green-600'
        }
      case 'failed':
      case 'error':
        return {
          icon: 'error',
          title: 'Upload Failed',
          description: 'There was an error processing your document. Please try again.',
          color: 'red',
          gradient: 'from-red-500 to-rose-600'
        }
      case 'timeout':
        return {
          icon: 'timeout',
          title: 'Processing Timeout',
          description: 'The process is taking longer than expected. Please check back later.',
          color: 'yellow',
          gradient: 'from-amber-500 to-yellow-600'
        }
      default:
        return null
    }
  }

  const statusConfig = getStatusConfig()

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-2">Upload Document</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">Upload a company profile document to create a new industry profile</p>
      </div>

      {/* Upload Area */}
      <div className="card-modern p-8 mb-6">
        <FileUpload onUpload={handleUpload} isUploading={isUploading} />

          {/* Progress Bar */}
          {isUploading && progress > 0 && (
            <div className="mt-6 animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500 ease-out shadow-lg shadow-primary-500/25"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Status Card */}
          {statusConfig && (
            <div className={`mt-6 p-6 rounded-xl bg-gradient-to-br ${statusConfig.gradient} text-white animate-slide-up shadow-lg`}>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  {statusConfig.icon === 'upload' && (
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <svg className="w-6 h-6 text-white animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  )}
                  {statusConfig.icon === 'processing' && (
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                    </div>
                  )}
                  {statusConfig.icon === 'success' && (
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  {(statusConfig.icon === 'error' || statusConfig.icon === 'timeout') && (
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-bold mb-1">{statusConfig.title}</h3>
                  <p className="text-sm text-white/90">
                    {errorMessage || statusConfig.description}
                  </p>
                  {taskId && (
                    <p className="text-xs text-white/70 mt-2 font-mono">Task ID: {taskId}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

      {/* Guidelines Card */}
      <div className="card-modern p-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-start">
          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 mr-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Document Format Guidelines</h3>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center mt-0.5 mr-3">
                  <span className="text-primary-600 dark:text-primary-400 text-xs font-bold">1</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">Supported Formats</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">PDF, DOCX, or TXT files are accepted</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center mt-0.5 mr-3">
                  <span className="text-primary-600 dark:text-primary-400 text-xs font-bold">2</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">Required Information</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Include company name, location (coordinates), inputs, and outputs/waste streams</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 w-6 h-6 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center mt-0.5 mr-3">
                  <span className="text-primary-600 dark:text-primary-400 text-xs font-bold">3</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">Example Format</p>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mt-2 border border-gray-200 dark:border-gray-700">
                    <code className="text-xs text-gray-700 dark:text-gray-300 font-mono whitespace-pre">
{`Company Name
Location: 12.34, 56.78
Inputs: material1, material2
Outputs: waste1, waste2`}
                    </code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Upload

