const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { supabase, generateId } = require('../config/db');

// 生成JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// 学员登录
const login = async (req, res) => {
  const { phone, password } = req.body;

  try {
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .single();

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        project: user.project,
        token: generateToken(user.id),
      });
    } else {
      res.status(401).json({ message: '手机号或密码错误' });
    }
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 管理员登录
const adminLogin = async (req, res) => {
  const { username, password } = req.body;

  try {
    // 管理员账号固定为admin
    if (username === 'admin' && password === 'admin123') {
      // 检查是否存在管理员用户
      const { data: adminUser } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'admin')
        .single();
      
      if (!adminUser) {
        // 创建管理员用户
        const { data: newAdmin } = await supabase
          .from('users')
          .insert({
            id: generateId(),
            name: '管理员',
            phone: '13800138000',
            password: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // admin123
            role: 'admin',
            project: '产品经理培训项目',
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        res.json({
          _id: newAdmin.id,
          name: newAdmin.name,
          phone: newAdmin.phone,
          role: newAdmin.role,
          token: generateToken(newAdmin.id),
        });
      } else {
        res.json({
          _id: adminUser.id,
          name: adminUser.name,
          phone: adminUser.phone,
          role: adminUser.role,
          token: generateToken(adminUser.id),
        });
      }
    } else {
      res.status(401).json({ message: '用户名或密码错误' });
    }
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取当前用户信息
const getCurrentUser = async (req, res) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user._id)
      .single();

    if (!user) {
      res.status(404).json({ message: '用户不存在' });
      return;
    }

    // 移除密码
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 添加学员
const addStudent = async (req, res) => {
  const { name, phone, password, project } = req.body;

  try {
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .single();

    if (existingUser) {
      res.status(400).json({ message: '该手机号已注册' });
      return;
    }

    // 密码加密
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const { data: user } = await supabase
      .from('users')
      .insert({
        id: generateId(),
        name,
        phone,
        password: hashedPassword,
        role: 'student',
        project: project || '产品经理培训项目',
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    res.json({
      _id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      project: user.project,
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取所有学员
const getStudents = async (req, res) => {
  try {
    const { data: students } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'student');

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新学员信息
const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, phone, project } = req.body;

  try {
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (!user) {
      res.status(404).json({ message: '学员不存在' });
      return;
    }

    if (phone && phone !== user.phone) {
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('phone', phone)
        .single();

      if (existingUser) {
        res.status(400).json({ message: '该手机号已注册' });
        return;
      }
    }

    const { data: updatedUser } = await supabase
      .from('users')
      .update({
        name: name || user.name,
        phone: phone || user.phone,
        project: project || user.project
      })
      .eq('id', id)
      .select()
      .single();

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除学员
const deleteStudent = async (req, res) => {
  const { id } = req.params;

  try {
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (!user) {
      res.status(404).json({ message: '学员不存在' });
      return;
    }

    await supabase
      .from('users')
      .delete()
      .eq('id', id);

    res.json({ message: '学员删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  login,
  adminLogin,
  getCurrentUser,
  addStudent,
  getStudents,
  updateStudent,
  deleteStudent,
};