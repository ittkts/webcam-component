import { useState, useEffect, useCallback } from 'react'

export type UseWebcamOptions = {
  videoConfig?: MediaTrackConstraints
}

export function useWebcam(options: UseWebcamOptions = {}) {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [permissionStatus, setPermissionStatus] = useState<
    PermissionState | 'unknown'
  >('unknown')

  const updateDevices = useCallback(async (currentSelectedId?: string) => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = allDevices.filter(
        (device) => device.kind === 'videoinput',
      )
      setDevices(videoDevices)

      if (videoDevices.length > 0) {
        const defaultId = currentSelectedId || videoDevices[0].deviceId
        setSelectedDeviceId(defaultId)
        return defaultId
      }
    } catch (err) {
      console.error('Error enumerating devices:', err)
    }
    return currentSelectedId || ''
  }, [])

  const startStream = useCallback(
    async (deviceIdToUse?: string) => {
      setIsLoading(true)
      setError(null)

      const activeDeviceId = deviceIdToUse || selectedDeviceId
      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: activeDeviceId ? { exact: activeDeviceId } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: activeDeviceId ? undefined : 'user',
          ...options.videoConfig,
        },
        audio: false,
      }

      try {
        const newStream =
          await navigator.mediaDevices.getUserMedia(constraints)

        setStream((prevStream) => {
          if (prevStream) {
            prevStream.getTracks().forEach((track) => track.stop())
          }
          return newStream
        })

        setPermissionStatus('granted')
        await updateDevices(activeDeviceId)
      } catch (err: any) {
        console.error('Error starting camera stream:', err)
        if (
          err.name === 'NotAllowedError' ||
          err.name === 'PermissionDeniedError'
        ) {
          setError(
            'ไม่ได้รับอนุญาตให้ใช้งานกล้อง กรุณาเปิดสิทธิ์การใช้งานกล้องในการตั้งค่าเบราว์เซอร์',
          )
          setPermissionStatus('denied')
        } else if (
          err.name === 'NotFoundError' ||
          err.name === 'DevicesNotFoundError'
        ) {
          setError('ไม่พบอุปกรณ์กล้องที่เชื่อมต่ออยู่')
        } else {
          setError(err.message || 'ไม่สามารถเปิดกล้องได้')
        }
      } finally {
        setIsLoading(false)
      }
    },
    [selectedDeviceId, options.videoConfig, updateDevices],
  )

  const stopStream = useCallback(() => {
    setStream((prevStream) => {
      if (prevStream) {
        prevStream.getTracks().forEach((track) => track.stop())
      }
      return null
    })
  }, [])

  const switchDevice = useCallback(
    async (deviceId: string) => {
      setSelectedDeviceId(deviceId)
      await startStream(deviceId)
    },
    [startStream],
  )

  const capturePhoto = useCallback(
    (videoElement: HTMLVideoElement): string | null => {
      if (!videoElement || videoElement.readyState < 2) return null

      const canvas = document.createElement('canvas')
      canvas.width = videoElement.videoWidth
      canvas.height = videoElement.videoHeight

      const ctx = canvas.getContext('2d')
      if (!ctx) return null

      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/jpeg', 0.9)
    },
    [],
  )

  useEffect(() => {
    return () => {
      setStream((prevStream) => {
        if (prevStream) {
          prevStream.getTracks().forEach((track) => track.stop())
        }
        return null
      })
    }
  }, [])

  return {
    stream,
    devices,
    selectedDeviceId,
    error,
    isLoading,
    permissionStatus,
    startStream,
    stopStream,
    switchDevice,
    capturePhoto,
  }
}
