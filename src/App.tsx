import { useState } from 'react';
import { WebcamDialog } from './components/WebcamDialog';
import './App.css';

function App() {
  const [fullName, setFullName] = useState('');
  const [transactionType, setTransactionType] = useState('deposit');
  const [verificationPhoto, setVerificationPhoto] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handlePhotoCapture = (photoBase64: string) => {
    setVerificationPhoto(photoBase64);
  };

  const handleResetPhoto = () => {
    setVerificationPhoto(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !verificationPhoto) return;

    // Simulate sending transaction data to server
    console.log('Submitting Transaction Data:', {
      fullName,
      transactionType,
      photoLength: verificationPhoto.length,
      photoPreview: verificationPhoto.substring(0, 100) + '...'
    });

    setIsSubmitted(true);
  };

  const handleResetForm = () => {
    setFullName('');
    setTransactionType('deposit');
    setVerificationPhoto(null);
    setIsSubmitted(false);
  };

  return (
    <div className="dashboard">
      <div className="header">
        <div className="logoArea">
          <span className="logoIcon">🛡️</span>
          <span className="logoText">Secure Gate</span>
        </div>
        <h1 className="title">ระบบทำธุรกรรมออนไลน์</h1>
        <p className="subtitle">กรุณากรอกข้อมูลและถ่ายภาพยืนยันตัวตนเพื่อดำเนินธุรกรรมต่อ</p>
      </div>

      {isSubmitted ? (
        <div className="successOverlay">
          <span className="successIcon">🎉</span>
          <h2>ทำธุรกรรมสำเร็จ!</h2>
          <p style={{ color: '#94a3b8', marginBottom: '24px' }}>
            ระบบได้รับการยืนยันตัวตนของท่านเป็นที่เรียบร้อยแล้ว
          </p>
          <button className="submitBtn" onClick={handleResetForm}>
            ทำธุรกรรมใหม่
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid">
          {/* Left Column: Form Details */}
          <div className="card">
            <h2 className="cardTitle">
              <span>📝</span> รายละเอียดธุรกรรม
            </h2>

            <div className="formGroup">
              <label className="label" htmlFor="fullName">
                ชื่อ-นามสกุล ผู้ทำธุรกรรม
              </label>
              <input
                id="fullName"
                type="text"
                className="input"
                placeholder="กรอกชื่อและนามสกุลจริง"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="formGroup">
              <label className="label" htmlFor="transactionType">
                ประเภทธุรกรรม
              </label>
              <select
                id="transactionType"
                className="select"
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
              >
                <option value="deposit">ฝากเงิน (Deposit)</option>
                <option value="withdraw">ถอนเงิน (Withdrawal)</option>
                <option value="transfer">โอนเงินต่างประเทศ (International Transfer)</option>
                <option value="open-account">เปิดบัญชีใหม่ (Open Account)</option>
              </select>
            </div>

            <div className="actionArea">
              <button
                type="submit"
                className="submitBtn"
                disabled={!fullName || !verificationPhoto}
              >
                ยืนยันการทำธุรกรรม
              </button>
            </div>
          </div>

          {/* Right Column: Verification Photo */}
          <div className="card">
            <h2 className="cardTitle">
              <span>📷</span> ภาพถ่ายยืนยันตัวตน
            </h2>

            {verificationPhoto ? (
              // Captured State
              <div>
                <div className="photoFrame">
                  <img
                    src={verificationPhoto}
                    alt="Verified Transaction Profile"
                    className="capturedImage"
                  />
                  <div className="photoOverlay">
                    <span>✅</span> ยืนยันแล้ว
                  </div>
                </div>
                <div className="photoActions">
                  <button type="button" className="retakeLink" onClick={handleResetPhoto}>
                    ต้องการถ่ายใหม่?
                  </button>
                </div>
                {/* Meta details showing base64 string works */}
                <div className="dataMeta">
                  <strong>Base64 Data (DataURL):</strong><br />
                  {verificationPhoto.substring(0, 45)}... ({Math.round(verificationPhoto.length / 1024)} KB)
                </div>
              </div>
            ) : (
              // Empty/Uncaptured State
              <div className="photoPlaceholder" onClick={() => setIsDialogOpen(true)}>
                <span className="placeholderIcon">👤</span>
                <p className="placeholderText">คลิกเพื่อถ่ายรูปยืนยันตัวตน</p>
                <p className="placeholderSubtext">
                  ต้องเปิดใช้งานกล้องเพื่อถ่ายภาพใบหน้าสด
                </p>
              </div>
            )}
          </div>
        </form>
      )}

      {/* Webcam Dialog Modal */}
      <WebcamDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onCapture={handlePhotoCapture}
      />
    </div>
  );
}

export default App;
