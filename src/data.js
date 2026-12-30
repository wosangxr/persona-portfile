// แก้ข้อความ ผลงาน และทักษะทั้งหมดได้ที่ไฟล์นี้
// ทุกข้อความมีสองภาษา: en และ th

export const profile = {
  name: 'wosangxr',
  avatar: '/avatar.webp',
  github: 'https://github.com/wosangxr',
  tagline: { en: 'Just a random person on the internet', th: 'คนธรรมดาคนหนึ่งบนอินเทอร์เน็ต' },
  about: {
    en: 'I enjoy playing games. I’m currently a university student in Thailand, and I love sleeping more than anything else. This is what I made in between.',
    th: 'ชอบเล่นเกม ตอนนี้เรียนมหาวิทยาลัยอยู่ และรักการนอนมากกว่าอะไรทั้งหมด นี่คือสิ่งที่ทำไว้ตอนยังไม่หลับ',
  },
};

// เรียงตามที่แสดงบนผ้านวม
//   fabric: ผ้าที่ใช้ มี plum, crimson, lilac, linen, gold, blue
//   wide:   true ให้กินสองช่อง
//   demo:   ลิงก์ลองเล่น ไม่มีก็ไม่ต้องใส่
//   shot:   ภาพใน public/shots ขนาด 960x600
export const projects = [
  {
    title: { en: 'Cozy Bakery Cafe', th: 'Cozy Bakery Cafe' },
    text: {
      en: 'A baking game with no timers. Whisk the batter in circles, bake it, and sell it to customers who never complain.',
      th: 'เกมทำขนมที่ไม่มีการจับเวลา วนตะกร้อตีแป้ง เข้าเตาอบ แล้วขายให้ลูกค้าที่ไม่เคยบ่น',
    },
    made: ['TypeScript', 'React', 'Web Audio'],
    shot: 'baking', repo: 'Baking-games', demo: 'https://baking-games.vercel.app/', fabric: 'crimson', wide: true,
  },
  {
    title: { en: 'Note App', th: 'Note App' },
    text: { en: 'Daily notes and checklists for Android and iOS. Each note takes the colour of its weekday.', th: 'แอปจดโน้ตและเช็กลิสต์สำหรับ Android และ iOS โน้ตได้สีตามวันที่เขียน' },
    made: ['React Native', 'SQLite'],
    shot: 'note', repo: 'Note-App', fabric: 'lilac',
  },
  {
    title: { en: 'Wi-Fi Report', th: 'Wi-Fi Report' },
    text: { en: 'Report bad Wi-Fi on campus with a screenshot. It reads the number of signal bars for you.', th: 'แจ้งจุดที่ Wi-Fi ไม่ดีในมหาวิทยาลัยด้วยภาพแคปหน้าจอ ระบบอ่านจำนวนขีดสัญญาณให้' },
    made: ['Node.js', 'Express', 'Supabase'],
    shot: 'wifi', repo: 'wifi-report-AI_V.2', fabric: 'gold',
  },
  {
    title: { en: 'Smart Fix Service', th: 'Smart Fix Service' },
    text: { en: 'Repair requests for a university, with live counts on a touch panel. A group project.', th: 'ระบบแจ้งซ่อมในมหาวิทยาลัย แสดงตัวเลขสดบนจอสัมผัส เป็นโครงงานกลุ่ม' },
    made: ['TypeScript', 'Next.js', 'MQTT'],
    shot: 'smartfix', repo: 'CPE-461', fabric: 'blue',
  },
  {
    title: { en: 'Shift management', th: 'Shift management' },
    text: { en: 'Plan shifts, clock in, and get the payroll worked out at the end of the month.', th: 'จัดกะ ลงเวลา และคิดเงินเดือนให้ตอนสิ้นเดือน' },
    made: ['JavaScript', 'React', 'Node.js'],
    shot: 'shift', repo: 'shift-management', fabric: 'linen',
  },
  {
    title: { en: 'Patient assessment', th: 'Patient assessment' },
    text: { en: 'Record vital signs on a ward and see who needs attention first.', th: 'บันทึกสัญญาณชีพในหอผู้ป่วย แล้วเห็นทันทีว่าใครต้องดูก่อน' },
    made: ['JavaScript', 'Google Sheets'],
    shot: 'patient', repo: 'patient-assessment', fabric: 'plum',
  },
  {
    title: { en: 'Indoor positioning', th: 'Indoor positioning' },
    text: { en: 'Drag a person around a floor plan and see how phones find you where GPS can’t.', th: 'ลากคนในแผนผัง แล้วดูว่ามือถือหาตำแหน่งเราในอาคารที่ไม่มี GPS ได้อย่างไร' },
    made: ['HTML', 'CSS', 'JavaScript'],
    shot: 'indoor', repo: 'Indoor-Positioning-', demo: 'https://indoor-positioning-red.vercel.app/', fabric: 'lilac',
  },
  {
    title: { en: 'Job board', th: 'Job board' },
    text: { en: 'Browse openings and post a job without making an account.', th: 'ดูตำแหน่งงานและลงประกาศได้โดยไม่ต้องสมัครสมาชิก' },
    made: ['JavaScript', 'PostgreSQL'],
    shot: 'jobs', repo: 'job-board', fabric: 'crimson',
  },
];

export const skills = [
  { name: { en: 'Languages', th: 'ภาษา' }, items: ['JavaScript', 'TypeScript', 'Python', 'HTML', 'CSS'] },
  { name: { en: 'Building with', th: 'ใช้สร้างงาน' }, items: ['React', 'Node.js', 'REST APIs', 'npm'] },
  { name: { en: 'Design', th: 'ออกแบบ' }, items: ['Figma', 'Responsive design', 'UI/UX'] },
  { name: { en: 'Shipping', th: 'ส่งงาน' }, items: ['Git & GitHub', 'Vercel'] },
];

export const words = {
  projects: { en: 'Projects', th: 'ผลงาน' },
  play: { en: 'Try it', th: 'ลองเล่น' },
  code: { en: 'Code', th: 'โค้ด' },
  of: { en: (action, title) => `${action}: ${title}`, th: (action, title) => `${action} ${title}` },
  madeOf: { en: 'Made of', th: 'ทำจาก' },
  lamp: { en: 'Bedside lamp', th: 'โคมไฟข้างเตียง' },
  language: { en: 'ภาษาไทย', th: 'English' },
  shot: { en: (title) => `Screenshot of ${title}`, th: (title) => `ภาพหน้าจอ ${title}` },
  github: { en: 'GitHub profile', th: 'โปรไฟล์ GitHub' },
  title: { en: 'wosangxr: things I made when I wasn’t asleep', th: 'wosangxr: ของที่ทำไว้ตอนยังไม่หลับ' },
};
