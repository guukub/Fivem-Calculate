# Craft Lab – Christmas Edition

เว็บคำนวณต้นทุนคราฟต์ไอเทมแบบ static พร้อม Responsive UI, ระบบคำนวณ real-time และ Admin dashboard ในตัว

## เปิดใช้งาน

เปิด `index.html` ได้ทันที หรือ Deploy โฟลเดอร์นี้ไป Vercel โดยเลือกเป็น Static Site และไม่ต้องใช้ Build Command

## Admin

ระบบ Admin ใช้ MongoDB และค่าตั้งต้นใน `.env` โดยคัดลอก `.env.example` เป็น `.env` แล้วใส่ `MONGODB_URI`, `MONGODB_DB`, `ADMIN_USERNAME` และ `ADMIN_PASSWORD` ก่อนรัน `npm run dev`

ข้อมูลสูตร ราคาวัตถุดิบ และจำนวนที่มีแล้วจะบันทึกใน `localStorage` ของเบราว์เซอร์

## หมายเหตุฐานข้อมูล

เวอร์ชันนี้ไม่ต้องพึ่งเซิร์ฟเวอร์และใช้งานได้ทันทีบน static hosting ข้อมูลเป็น client-side demo หากต้องการใช้งานจริงหลายผู้ใช้ ควรเชื่อม Supabase/Firebase พร้อมระบบ Auth และฐานข้อมูล โดยย้าย `loadData`/`saveData` ใน `app.js` ไปเป็น API หรือ database client
