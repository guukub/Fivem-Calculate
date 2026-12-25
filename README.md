# Craft Lab – Christmas Edition

เว็บคำนวณต้นทุนคราฟต์ไอเทมแบบ static พร้อม Responsive UI, ระบบคำนวณ real-time และ Admin dashboard ในตัว

## เปิดใช้งาน

เปิด `index.html` ได้ทันที หรือ Deploy โฟลเดอร์นี้ไป Vercel โดยเลือกเป็น Static Site และไม่ต้องใช้ Build Command

## Admin

ระบบ Admin ต้องเชื่อมต่อระบบ Authentication ฝั่ง server ก่อนใช้งานจริง

ข้อมูลสูตร ราคาวัตถุดิบ และจำนวนที่มีแล้วจะบันทึกใน `localStorage` ของเบราว์เซอร์

## หมายเหตุฐานข้อมูล

เวอร์ชันนี้ไม่ต้องพึ่งเซิร์ฟเวอร์และใช้งานได้ทันทีบน static hosting ข้อมูลเป็น client-side demo หากต้องการใช้งานจริงหลายผู้ใช้ ควรเชื่อม Supabase/Firebase พร้อมระบบ Auth และฐานข้อมูล โดยย้าย `loadData`/`saveData` ใน `app.js` ไปเป็น API หรือ database client
