const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/departments รายชื่อแผนกทั้งหมด
router.get('/', async (req, res) => {
const [rows] = await db.query('SELECT id, name FROM departments ORDER BY id');

res.json({
status: 'success',
message: 'พบ ' + rows.length + ' แผนก',
data: rows
});
});

// POST /api/departments เพิ่มแผนกใหม่ body: { "name": "ชื่อแผนก" }
router.post('/', async (req, res) => {
const name = (req.body.name || '').trim();

if (name === '') {
return res.status(400).json({
status: 'error',
message: 'กรุณากรอกชื่อแผนก',
data: null
});
}

try {
const [result] = await db.query('INSERT INTO departments (name) VALUES (?)', [name]);

res.status(201).json({
status: 'success',
message: 'เพิ่มแผนก ' + name + ' แล้ว',
data: { id: result.insertId, name: name }
});
} catch (err) {
// ชื่อแผนกซ้ำกับที่มีอยู่แล้ว (คอลัมน์ name เป็น UNIQUE)
if (err.code === 'ER_DUP_ENTRY') {
return res.status(400).json({
status: 'error',
message: 'มีแผนก ' + name + ' อยู่แล้ว',
data: null
});
}
throw err;
}
});

// PUT /api/departments/3 แก้ชื่อแผนก body: { "name": "ชื่อใหม่" }
router.put('/:id', async (req, res) => {
const id = req.params.id;
const name = (req.body.name || '').trim();

if (name === '') {
return res.status(400).json({
status: 'error',
message: 'กรุณากรอกชื่อแผนก',
data: null
});
}

try {
const [result] = await db.query('UPDATE departments SET name = ? WHERE id = ?', [name, id]);

if (result.affectedRows === 0) {
return res.status(404).json({
status: 'error',
message: 'ไม่พบแผนก id ' + id,
data: null
});
}

res.json({
status: 'success',
message: 'แก้ชื่อแผนก id ' + id + ' เป็น ' + name + ' แล้ว',
data: { id: Number(id), name: name }
});
} catch (err) {
if (err.code === 'ER_DUP_ENTRY') {
return res.status(400).json({
status: 'error',
message: 'มีแผนก ' + name + ' อยู่แล้ว',
data: null
});
}
throw err;
}
});

// DELETE /api/departments/3 ลบแผนก
router.delete('/:id', async (req, res) => {
const id = req.params.id;

try {
const [result] = await db.query('DELETE FROM departments WHERE id = ?', [id]);

if (result.affectedRows === 0) {
return res.status(404).json({
status: 'error',
message: 'ไม่พบแผนก id ' + id,
data: null
});
}

res.json({
status: 'success',
message: 'ลบแผนก id ' + id + ' แล้ว',
data: null
});
} catch (err) {
// ยังมีบุคลากรอยู่ในแผนกนี้ (users.department_id อ้างถึงอยู่) จึงลบไม่ได้
if (err.code === 'ER_ROW_IS_REFERENCED_2') {
return res.status(400).json({
status: 'error',
message: 'ลบไม่ได้ ยังมีบุคลากรอยู่ในแผนกนี้',
data: null
});
}
throw err;
}
});

module.exports = router;