const multer = require('multer');
const path = require('path');
const { supabase, generateId } = require('../config/db');

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// 获取所有作业
const getAssignments = async (req, res) => {
  try {
    const { data: assignments } = await supabase
      .from('assignments')
      .select('*')
      .order('created_at', { ascending: false });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取学员的作业
const getStudentAssignments = async (req, res) => {
  try {
    const { data: assignments } = await supabase
      .from('assignments')
      .select('*')
      .eq('student_id', req.user._id)
      .order('created_at', { ascending: false });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 提交作业
const submitAssignment = async (req, res) => {
  const { studentId, studentName, nodeId, nodeTitle } = req.body;
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : '';

  try {
    // 检查是否已提交
    const { data: existingAssignment } = await supabase
      .from('assignments')
      .select('*')
      .eq('student_id', studentId)
      .eq('node_id', nodeId)
      .single();

    if (existingAssignment) {
      // 更新作业
      const { data: updatedAssignment } = await supabase
        .from('assignments')
        .update({
          submitted_date: new Date().toISOString(),
          status: 'submitted',
          file_url: fileUrl
        })
        .eq('id', existingAssignment.id)
        .select()
        .single();

      res.json(updatedAssignment);
    } else {
      // 创建新作业
      const { data: assignment } = await supabase
        .from('assignments')
        .insert({
          id: generateId(),
          student_id: studentId,
          student_name: studentName,
          node_id: nodeId,
          node_title: nodeTitle,
          submitted_date: new Date().toISOString(),
          status: 'submitted',
          file_url: fileUrl,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      res.json(assignment);
    }
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 标记作业为已批改
const gradeAssignment = async (req, res) => {
  const { id } = req.params;

  try {
    const { data: assignment } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', id)
      .single();

    if (!assignment) {
      res.status(404).json({ message: '作业不存在' });
      return;
    }

    const { data: updatedAssignment } = await supabase
      .from('assignments')
      .update({ status: 'graded' })
      .eq('id', id)
      .select()
      .single();

    res.json(updatedAssignment);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除作业
const deleteAssignment = async (req, res) => {
  const { id } = req.params;

  try {
    const { data: assignment } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', id)
      .single();

    if (!assignment) {
      res.status(404).json({ message: '作业不存在' });
      return;
    }

    await supabase
      .from('assignments')
      .delete()
      .eq('id', id);

    res.json({ message: '作业删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  upload,
  getAssignments,
  getStudentAssignments,
  submitAssignment,
  gradeAssignment,
  deleteAssignment,
};