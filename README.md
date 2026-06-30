# Webcam Capture & Verification Component (React + TS + Vite)

โปรเจกต์ตัวอย่างการพัฒนาคอมโพเนนต์เชื่อมต่อกล้อง Webcam ด้วย **React, TypeScript และ Vite** เพื่อเก็บภาพใบหน้าสดของผู้ใช้งานสำหรับการทำธุรกรรมออนไลน์แบบปลอดภัย (Zero External Dependencies)

---

## ✨ คุณสมบัติหลัก (Key Features)

*   **📱 Native MediaDevices API**: เชื่อมต่อกล้องผ่าน API มาตรฐานของเบราว์เซอร์ ไม่ต้องพึ่งพาไลบรารีภายนอก
*   **🔄 Multi-Camera Support**: ค้นหาอุปกรณ์กล้องทั้งหมดที่เชื่อมต่อโดยอัตโนมัติ และสลับใช้กล้องหน้า/กล้องหลังได้ทันทีบนสมาร์ทโฟน
*   **👤 Face Overlay Guide**: มีขอบหน้ากากและวงรีช่วยเล็งใบหน้าของผู้ใช้งาน เพื่อให้ได้สัดส่วนภาพถ่ายพาสปอร์ต/ทำธุรกรรมที่ถูกต้องที่สุด
*   **💎 Premium Dark Mode Design**: หน้าตาโมดอลดีไซน์หรูหราทันสมัย รองรับการทำกระจกเบลอ (Glassmorphism), แอนิเมชันตอนเปิดตัว และการแสดงผลแบบ Responsive เต็มรูปแบบ
*   **💾 Base64 DataURL Export**: ส่งออกไฟล์ภาพถ่ายเป็น JPEG Base64 ในความละเอียดที่ต้องการ พร้อมใช้ส่งอัปโหลดหรือประมวลผลบนเซิร์ฟเวอร์ต่อทันที

---

## 📂 โครงสร้างโฟลเดอร์ของระบบกล้อง

```bash
webcam-test/
├── src/
│   ├── hooks/
│   │   └── useWebcam.ts        # Custom Hook ควบคุมระบบฮาร์ดแวร์กล้อง
│   ├── components/
│   │   ├── WebcamDialog.tsx    # UI Component หน้าต่างป๊อปอัปถ่ายรูป
│   │   └── WebcamDialog.module.css # ไฟล์ตกแต่งหน้าตาโมดอลและกรอบเล็งใบหน้า
│   ├── App.tsx                 # ฟอร์มธุรกรรมจำลองเพื่อทดสอบการรับส่งรูปภาพ
│   ├── App.css                 # สไตล์ชีทของหน้าทำธุรกรรมหลัก
│   └── index.css               # สไตล์ชีทส่วนกลางของโปรเจกต์
```

---

## 🚀 วิธีการทดสอบรันโปรเจกต์นี้

หากต้องการเปิดตัวทดสอบ (Demo App) บนคอมพิวเตอร์ของคุณ:

### 1. ติดตั้ง Dependencies
```bash
npm install
```

### 2. รัน Developer Server
```bash
npm run dev
```
หลังจากรันคำสั่ง ตัวเซิร์ฟเวอร์จะเปิดใช้งานโดยทั่วไปที่ลิงก์: **`http://localhost:5173/`**

### 3. ทดสอบการ Build โปรเจกต์จริง
```bash
npm run build
```

---

## 🔄 วิธีนำคอมโพเนนต์ไปใช้ในโปรเจกต์อื่น (เช่น RCWeb)

เพื่อให้โปรเจกต์อื่นๆ สามารถถ่ายรูปเพื่อเก็บเอกสารธุรกรรมได้ ให้คัดลอกไฟล์ต่อไปนี้ไปใช้งาน:

1.  **คัดลอกโฟลเดอร์/ไฟล์กล้อง**:
    *   คัดลอก `src/hooks/useWebcam.ts` ➔ ไปวางในโฟลเดอร์เก็บ hook ของโปรเจกต์เป้าหมาย
    *   คัดลอก `src/components/WebcamDialog.tsx` และ `WebcamDialog.module.css` ➔ ไปวางในโฟลเดอร์เก็บ component ของโปรเจกต์เป้าหมาย
2.  **เรียกใช้งาน Component ในหน้าจอทำธุรกรรมหลัก**:

```tsx
import { useState } from 'react';
import { WebcamDialog } from './components/WebcamDialog';

function TransactionForm() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  return (
    <div className="form-container">
      {/* ส่วนพรีวิวรูป */}
      {capturedImage ? (
        <img src={capturedImage} alt="Face Profile" />
      ) : (
        <div onClick={() => setIsDialogOpen(true)}>คลิกเพื่อถ่ายรูปยืนยันตัวตน</div>
      )}

      {/* เรียกใช้งาน Dialog */}
      <WebcamDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onCapture={(base64Image) => {
          setCapturedImage(base64Image); // นำรูป Base64 เก็บไว้ส่งไปกับ Payload ของฟอร์ม
        }}
      />
    </div>
  );
}
```

---

## ⚠️ ข้อแนะนำด้านความปลอดภัย (Security Note)
ตัวกล้อง Webcam จะถูกอนุญาตให้เข้าถึงจากเบราว์เซอร์ได้ภายใต้เงื่อนไข **Secure Contexts** เท่านั้น:
1.  ในระดับทดสอบ (Local Development): รันผ่าน **`http://localhost`**
2.  ในระดับใช้งานจริง (Production Server): จำเป็นต้องทำงานผ่าน **`https://`** เท่านั้น (หากโฮสต์เป็น `http://` ธรรมดา กล้องจะไม่ยอมเปิดทำงานเนื่องจากนโยบายความปลอดภัยของเบราว์เซอร์)
