import { useState } from 'react'
import { WebcamDialog } from './components/WebcamDialog'
import { InputText } from 'primereact/inputtext'
import { Button } from 'primereact/button'
import { Dropdown } from 'primereact/dropdown'
import { Check, Camera, Shield, FileText } from 'lucide-react'

export default function App() {
  const [fullName, setFullName] = useState('')
  const [transactionType, setTransactionType] = useState('deposit')
  const [verificationPhoto, setVerificationPhoto] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const transactionOptions = [
    { label: 'ฝากเงิน (Deposit)', value: 'deposit' },
    { label: 'ถอนเงิน (Withdrawal)', value: 'withdraw' },
    { label: 'โอนเงินต่างประเทศ (International Transfer)', value: 'transfer' },
    { label: 'เปิดบัญชีใหม่ (Open Account)', value: 'open-account' },
  ]

  const handlePhotoCapture = (photoBase64: string) => {
    setVerificationPhoto(photoBase64)
  }

  const handleResetPhoto = () => {
    setVerificationPhoto(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName || !verificationPhoto) return

    console.log('Submitting Transaction Data:', {
      fullName,
      transactionType,
      photoLength: verificationPhoto.length,
      photoPreview: verificationPhoto.substring(0, 100) + '...',
    })

    setIsSubmitted(true)
  }

  const handleResetForm = () => {
    setFullName('')
    setTransactionType('deposit')
    setVerificationPhoto(null)
    setIsSubmitted(false)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-start p-6 md:p-12 font-sans">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-full px-4 py-1.5 mb-4 shadow">
            <Shield className="h-5 w-5 text-blue-400" />
            <span className="text-xs uppercase tracking-wider font-bold text-blue-400">Secure Gate</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">
            ระบบทำธุรกรรมออนไลน์
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            กรุณากรอกข้อมูลและถ่ายภาพยืนยันตัวตนเพื่อดำเนินธุรกรรมต่อ
          </p>
        </div>

        {isSubmitted ? (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center shadow-xl backdrop-blur max-w-md mx-auto animate-fade-in">
            <span className="text-6xl mb-6 inline-block animate-bounce">🎉</span>
            <h2 className="text-2xl font-bold mb-2 text-emerald-400">ทำธุรกรรมสำเร็จ!</h2>
            <p className="text-sm text-slate-400 mb-8">
              ระบบได้รับการยืนยันตัวตนของท่านเป็นที่เรียบร้อยแล้ว
            </p>
            <Button
              label="ทำธุรกรรมใหม่"
              icon={<Check className="mr-2 h-4 w-4" />}
              onClick={handleResetForm}
              className="w-full"
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {/* Left Column: Form Details (3/5 width) */}
            <div className="md:col-span-3 bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 shadow-lg backdrop-blur">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 border-b border-slate-800 pb-3 text-slate-200">
                <FileText className="h-5 w-5 text-blue-400" /> รายละเอียดธุรกรรม
              </h2>

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="fullName">
                    ชื่อ-นามสกุล ผู้ทำธุรกรรม
                  </label>
                  <InputText
                    id="fullName"
                    type="text"
                    placeholder="กรอกชื่อและนามสกุลจริง"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-950/80 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-blue-500 rounded-xl"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-400" htmlFor="transactionType">
                    ประเภทธุรกรรม
                  </label>
                  <Dropdown
                    id="transactionType"
                    value={transactionType}
                    options={transactionOptions}
                    onChange={(e) => setTransactionType(e.value)}
                    className="w-full bg-slate-950/80 border-slate-800 text-slate-100 focus:border-blue-500 rounded-xl"
                  />
                </div>

                <div className="mt-8 flex justify-end">
                  <Button
                    type="submit"
                    label="ยืนยันการทำธุรกรรม"
                    disabled={!fullName || !verificationPhoto}
                    className="px-6 py-2.5 rounded-xl shadow-lg font-bold transition duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Verification Photo (2/5 width) */}
            <div className="md:col-span-2 bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 shadow-lg backdrop-blur">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 border-b border-slate-800 pb-3 text-slate-200">
                <Camera className="h-5 w-5 text-blue-400" /> ภาพถ่ายยืนยันตัวตน
              </h2>

              {verificationPhoto ? (
                <div className="flex flex-col gap-4">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-800 shadow-md">
                    <img
                      src={verificationPhoto}
                      alt="Verified Face Profile"
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <div className="absolute top-3 right-3 bg-emerald-500 text-white text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1 shadow">
                      <Check className="h-3 w-3" /> ยืนยันแล้ว
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer"
                      onClick={handleResetPhoto}
                    >
                      ต้องการถ่ายใหม่?
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono bg-slate-950/80 p-3 rounded-lg border border-slate-900 break-all leading-relaxed">
                    <strong>Base64 Data (DataURL):</strong><br />
                    {verificationPhoto.substring(0, 45)}... ({Math.round(verificationPhoto.length / 1024)} KB)
                  </div>
                </div>
              ) : (
                <div
                  className="aspect-[4/3] bg-slate-950/40 border-2 border-dashed border-slate-800 hover:border-blue-500/50 hover:bg-blue-500/[0.02] rounded-xl flex flex-col justify-center items-center cursor-pointer transition duration-300 p-6 text-center group"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <span className="text-4xl text-slate-700 group-hover:text-blue-500/70 group-hover:scale-105 transition duration-300 mb-3">👤</span>
                  <p className="text-sm font-semibold text-slate-300">คลิกเพื่อถ่ายรูปยืนยันตัวตน</p>
                  <p className="text-xs text-slate-500 mt-1">ต้องเปิดใช้งานกล้องเพื่อถ่ายภาพใบหน้าสด</p>
                </div>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Webcam Dialog Modal */}
      <WebcamDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onCapture={handlePhotoCapture}
      />
    </div>
  )
}
