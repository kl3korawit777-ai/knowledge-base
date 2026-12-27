/** เติมโฟลเดอร์ที่เว็บตั้งอยู่ (base ใน astro.config.ts) ให้ลิงก์ภายในที่ขึ้นต้นด้วย / */
export const link = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
