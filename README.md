# MediAct - Nurse Scheduling System

ระบบจัดการเวรพยาบาลที่พัฒนาด้วย Next.js และเชื่อมต่อกับ Backend API

## การติดตั้ง

1. ติดตั้ง dependencies:

```bash
npm install
```

2. สร้างไฟล์ `.env.local` ในโฟลเดอร์ `mediact`:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Frontend URL (for CORS)
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000
```

3. รันโปรเจค:

```bash
npm run dev
```

## โครงสร้างโปรเจค

### Frontend (Next.js)

- **Authentication**: ระบบเข้าสู่ระบบและจัดการสิทธิ์
- **Nurse Dashboard**: แดชบอร์ดสำหรับพยาบาล
- **Head Nurse Dashboard**: แดชบอร์ดสำหรับหัวหน้าพยาบาล
- **Schedule Management**: จัดการตารางเวร
- **Leave Request**: ระบบขออนุมัติลา

### Backend API Endpoints

- **Auth**: `/api/auth/*` - การเข้าสู่ระบบ, สมัครสมาชิก, จัดการผู้ใช้
- **Shifts**: `/api/shifts/*` - จัดการเวร
- **Shift Assignments**: `/api/shift-assignments/*` - จัดเวรให้พยาบาล
- **Leave Requests**: `/api/leave-requests/*` - จัดการคำขอลา
- **My Schedule**: `/api/my-schedule/*` - ตารางเวรของพยาบาล

## การใช้งาน

### สำหรับพยาบาล

1. เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน
2. ดูเวรวันนี้และเวรที่กำลังจะมาถึง
3. ดูตารางเวรทั้งหมด (เดือน, สัปดาห์, รายการ)
4. ขออนุมัติลาสำหรับเวรที่ได้รับมอบหมาย

### สำหรับหัวหน้าพยาบาล

1. เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน
2. ดูสถิติการทำงานทั้งหมด
3. จัดการเวรและจัดเวรให้พยาบาล
4. อนุมัติ/ปฏิเสธคำขอลาของพยาบาล
5. จัดการผู้ใช้ในระบบ

## เทคโนโลยีที่ใช้

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Form Handling**: React Hook Form
- **Notifications**: React Hot Toast
- **Icons**: Custom SVG Icons

## การพัฒนา

### การเพิ่มหน้าใหม่

1. สร้างไฟล์ใน `src/app/`
2. ใช้ `useAuth()` hook สำหรับการจัดการ authentication
3. ใช้ API functions จาก `src/lib/api.ts`
4. ใช้ UI components จาก `src/components/ui/`

### การเพิ่ม API endpoint ใหม่

1. เพิ่ม function ใน `src/lib/api.ts`
2. เพิ่ม type definitions ที่จำเป็น
3. อัปเดต interface ที่เกี่ยวข้อง

## การทดสอบ

1. รัน Backend server ก่อน (port 5000)
2. รัน Frontend (port 3000)
3. ทดสอบการเข้าสู่ระบบด้วยข้อมูลที่ถูกต้อง
4. ทดสอบฟีเจอร์ต่างๆ ตามบทบาท

## การแก้ไขปัญหา

### ปัญหาการเชื่อมต่อ API

- ตรวจสอบว่า Backend server กำลังทำงานอยู่
- ตรวจสอบ URL ใน `.env.local`
- ตรวจสอบ CORS settings ใน Backend

### ปัญหา Authentication

- ตรวจสอบ JWT token ใน localStorage
- ตรวจสอบ token expiration
- ลอง logout และ login ใหม่

## การ Deploy

1. Build โปรเจค:

```bash
npm run build
```

2. รัน production server:

```bash
npm start
```

## License

MIT License
