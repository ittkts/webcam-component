import { useEffect, useRef, useState } from 'react'
import { Dialog } from 'primereact/dialog'
import { Button } from 'primereact/button'
import { RefreshCw, Check, AlertTriangle } from 'lucide-react'
import { useWebcam } from '#/hooks/useWebcam'

type Props = {
  isOpen: boolean
  onClose: () => void
  onCapture: (photoBase64: string) => void
}

export function WebcamDialog({ isOpen, onClose, onCapture }: Props) {
  const {
    stream,
    devices,
    selectedDeviceId,
    error,
    isLoading,
    startStream,
    stopStream,
    switchDevice,
    capturePhoto,
  } = useWebcam()

  const videoRef = useRef<HTMLVideoElement>(null)
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      startStream()
      setCapturedPhoto(null)
    } else {
      stopStream()
    }
  }, [isOpen, startStream, stopStream])

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  const handleCapture = () => {
    if (videoRef.current) {
      const photo = capturePhoto(videoRef.current)
      if (photo) {
        setCapturedPhoto(photo)
      }
    }
  }

  const handleRetake = () => {
    setCapturedPhoto(null)
    startStream()
  }

  const handleConfirm = () => {
    if (capturedPhoto) {
      onCapture(capturedPhoto)
      handleClose()
    }
  }

  const handleClose = () => {
    stopStream()
    setCapturedPhoto(null)
    onClose()
  }

  const footerContent = capturedPhoto ? (
    <div className="flex justify-end gap-2 w-full pt-1">
      <Button
        label="ถ่ายใหม่"
        icon={<RefreshCw className="mr-2 h-4 w-4" />}
        onClick={handleRetake}
        outlined
        severity="secondary"
      />
      <Button
        label="ยืนยันและใช้งาน"
        icon={<Check className="mr-2 h-4 w-4" />}
        onClick={handleConfirm}
        severity="success"
      />
    </div>
  ) : (
    <div className="flex justify-between items-center w-full pt-1">
      <Button
        label="ยกเลิก"
        onClick={handleClose}
        link
        className="text-neutral-500 hover:text-neutral-700"
      />
      <button
        onClick={handleCapture}
        disabled={isLoading || !!error}
        type="button"
        className="w-16 h-16 rounded-full bg-white border-4 border-neutral-300 shadow-md flex items-center justify-center cursor-pointer active:scale-95 disabled:bg-neutral-200 disabled:border-neutral-200 disabled:cursor-not-allowed transition"
      >
        <div className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 transition" />
      </button>
      <div className="w-16" />
    </div>
  )

  return (
    <Dialog
      visible={isOpen}
      onHide={handleClose}
      header="ถ่ายภาพยืนยันตัวตน"
      footer={footerContent}
      modal
      draggable={false}
      resizable={false}
      className="w-full max-w-[540px]"
    >
      <div className="flex flex-col gap-4">
        {!capturedPhoto && devices.length > 1 && (
          <div className="flex justify-end">
            <select
              className="text-xs border border-neutral-300 rounded px-2.5 py-1 bg-white outline-none cursor-pointer text-neutral-700 font-sans"
              value={selectedDeviceId}
              onChange={(e) => switchDevice(e.target.value)}
            >
              {devices.map((device, index) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `กล้องถ่ายรูป ${index + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="relative bg-neutral-950 aspect-[4/3] rounded-xl overflow-hidden flex items-center justify-center border border-neutral-200 shadow-inner">
          {capturedPhoto ? (
            <div className="relative w-full h-full">
              <img
                src={capturedPhoto}
                alt="Captured Target"
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <span className="absolute top-3 left-3 bg-emerald-500 text-white text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 shadow-md">
                <Check className="h-3.5 w-3.5" /> ยืนยันภาพเรียบร้อย
              </span>
            </div>
          ) : (
            <div className="relative w-full h-full">
              {isLoading && (
                <div className="absolute inset-0 flex flex-col justify-center items-center bg-neutral-900 text-neutral-400 z-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-neutral-700 border-t-blue-500 mb-3" />
                  <p className="text-sm">กำลังเปิดการใช้งานกล้อง...</p>
                </div>
              )}

              {error && (
                <div className="absolute inset-0 flex flex-col justify-center items-center bg-neutral-900 text-red-400 p-4 text-center z-10">
                  <AlertTriangle className="h-8 w-8 mb-3" />
                  <p className="text-sm font-medium mb-4">{error}</p>
                  <Button
                    label="ลองเชื่อมต่ออีกครั้ง"
                    size="small"
                    onClick={() => startStream()}
                  />
                </div>
              )}

              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover scale-x-[-1] ${isLoading ? 'opacity-0' : 'opacity-100'}`}
              />

              {!isLoading && !error && (
                <div className="absolute inset-0 pointer-events-none flex flex-col justify-between items-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M 0,0 H 100 V 100 H 0 Z M 50,20 C 38,20 30,30 30,42 C 30,58 40,75 50,75 C 60,75 70,58 70,42 C 70,30 62,20 50,20 Z"
                      fill="rgba(10, 10, 10, 0.6)"
                    />
                    <ellipse
                      cx="50"
                      cy="45"
                      rx="18"
                      ry="24"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.35)"
                      strokeWidth="0.8"
                      strokeDasharray="3 2"
                    />
                  </svg>
                  <div className="absolute bottom-5 bg-neutral-900/80 border border-white/10 text-white text-xs px-3 py-1.5 rounded-lg shadow-sm">
                    จัดวางตำแหน่งใบหน้าให้อยู่ในกรอบประ
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Dialog>
  )
}
