import React, { useEffect, useRef, useState } from 'react';
import { useWebcam } from '../hooks/useWebcam';
import styles from './WebcamDialog.module.css';

interface WebcamDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photoBase64: string) => void;
}

export const WebcamDialog: React.FC<WebcamDialogProps> = ({
  isOpen,
  onClose,
  onCapture
}) => {
  const {
    stream,
    devices,
    selectedDeviceId,
    error,
    isLoading,
    startStream,
    stopStream,
    switchDevice,
    capturePhoto
  } = useWebcam();

  const videoRef = useRef<HTMLVideoElement>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  // Handle dialog opening / closing
  useEffect(() => {
    if (isOpen) {
      startStream();
      setCapturedPhoto(null);
      // Disable body scrolling when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      stopStream();
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, startStream, stopStream]);

  // Connect video element to stream
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const handleCapture = () => {
    if (videoRef.current) {
      const photo = capturePhoto(videoRef.current);
      if (photo) {
        setCapturedPhoto(photo);
      }
    }
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
    // Restart stream to ensure it's active
    startStream();
  };

  const handleConfirm = () => {
    if (capturedPhoto) {
      onCapture(capturedPhoto);
      handleClose();
    }
  };

  const handleClose = () => {
    stopStream();
    setCapturedPhoto(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={handleClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.icon}>📷</span>
            <h3 className={styles.title}>ถ่ายภาพยืนยันตัวตน</h3>
          </div>
          
          {/* Camera Selector */}
          {!capturedPhoto && devices.length > 1 && (
            <div className={styles.deviceSelectorContainer}>
              <select
                className={styles.deviceSelector}
                value={selectedDeviceId}
                onChange={(e) => switchDevice(e.target.value)}
              >
                {devices.map((device, index) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `กล้องตัวที่ ${index + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          <button className={styles.closeBtn} onClick={handleClose} aria-label="Close dialog">
            &times;
          </button>
        </div>

        {/* Camera/Preview Viewport */}
        <div className={styles.viewportContainer}>
          {capturedPhoto ? (
            // Preview Captured Photo
            <div className={styles.previewWrapper}>
              <img
                src={capturedPhoto}
                alt="Captured Verification"
                className={styles.previewImage}
              />
              <div className={styles.previewBadge}>ภาพถ่ายที่บันทึกแล้ว</div>
            </div>
          ) : (
            // Live Stream
            <div className={styles.videoWrapper}>
              {isLoading && (
                <div className={styles.overlayMessage}>
                  <div className={styles.spinner}></div>
                  <p>กำลังเชื่อมต่อกล้อง...</p>
                </div>
              )}

              {error && (
                <div className={styles.errorMessage}>
                  <span className={styles.errorIcon}>⚠️</span>
                  <p>{error}</p>
                  <button className={styles.retryBtn} onClick={() => startStream()}>
                    ลองอีกครั้ง
                  </button>
                </div>
              )}

              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`${styles.video} ${isLoading ? styles.hidden : ''}`}
              />

              {/* Face Guide Overlay */}
              {!isLoading && !error && (
                <div className={styles.faceOverlay}>
                  <svg viewBox="0 0 100 100" className={styles.faceGuideSvg}>
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M 0,0 H 100 V 100 H 0 Z M 50,20 C 38,20 30,30 30,42 C 30,58 40,75 50,75 C 60,75 70,58 70,42 C 70,30 62,20 50,20 Z"
                      className={styles.faceMask}
                    />
                    <ellipse
                      cx="50"
                      cy="45"
                      rx="20"
                      ry="25"
                      className={styles.faceOutline}
                    />
                  </svg>
                  <div className={styles.guideText}>จัดใบหน้าให้อยู่ในกรอบ</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className={styles.footer}>
          {capturedPhoto ? (
            // Button Group for Preview
            <div className={styles.buttonGroup}>
              <button className={`${styles.btn} ${styles.btnSecondary}`} onClick={handleRetake}>
                <span className={styles.btnIcon}>🔄</span>
                ถ่ายใหม่
              </button>
              <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleConfirm}>
                <span className={styles.btnIcon}>✔️</span>
                ยืนยันและใช้งาน
              </button>
            </div>
          ) : (
            // Button Group for Live View
            <div className={styles.buttonGroup}>
              <button className={`${styles.btn} ${styles.btnCancel}`} onClick={handleClose}>
                ยกเลิก
              </button>
              <button
                className={styles.captureBtn}
                onClick={handleCapture}
                disabled={isLoading || !!error}
                aria-label="Capture photo"
              >
                <div className={styles.captureBtnInner} />
              </button>
              <div style={{ width: '80px' }} /> {/* Spacer to center the capture button */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
