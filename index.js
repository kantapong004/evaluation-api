require('dotenv').config();
const express = require('express');
 const departmentRouter = require('./routes/departments');
const userRouter = require('./routes/users')
const academicRankRouter = require('./routes/academicRanks');
const authRouter = require('./routes/auth');

const app = express();
// อ่าน body ที่ส่งมาเป็น JSON (ใช้กับ POST และ PUT) ได้ค่าใน req.body
app.use(express.json());
app.use(express.static('public'));
 
// URL ไหนขึ้นต้นด้วย /api/evaluatees ส่งต่อให้ไฟล์ routes/evaluatees.js จัดการ
app.use('/api/departments', departmentRouter);
app.use('/api/users', userRouter);
app.use('/api/academic-ranks', academicRankRouter);
app.use('/api/auth', authRouter);
 
app.listen(3000, () => {
  console.log('เซิร์ฟเวอร์ทำงานที่ http://localhost:3000');
});