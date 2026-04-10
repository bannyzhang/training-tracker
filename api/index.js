const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const path = req.url;
    const method = req.method;

    let authUser = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        authUser = jwt.verify(token, JWT_SECRET);
      } catch (e) {
        authUser = null;
      }
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const { phone, password } = req.body;

      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('phone', phone)
        .single();

      if (error || !user) {
        return res.status(401).json({ error: '用户不存在' });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: '密码错误' });
      }

      const token = jwt.sign({ id: user.id, role: user.role, phone: user.phone }, JWT_SECRET);

      return res.json({ token, user: { ...user, password: undefined } });
    }

    if (path === '/api/auth/admin/login' && method === 'POST') {
      const { username, password } = req.body;

      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('phone', username)
        .eq('role', 'admin')
        .single();

      if (error || !user) {
        return res.status(401).json({ error: '管理员不存在' });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: '密码错误' });
      }

      const token = jwt.sign({ id: user.id, role: user.role, phone: user.phone }, JWT_SECRET);

      return res.json({ token, user: { ...user, password: undefined } });
    }

    if (!authUser && path !== '/api/auth/login' && path !== '/api/auth/admin/login') {
      return res.status(401).json({ error: '未授权' });
    }

    if (path === '/api/auth/me' && method === 'GET') {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error) {
        return res.status(500).json({ error: '获取用户信息失败' });
      }

      return res.json({ ...user, password: undefined });
    }

    if (path === '/api/students' && method === 'GET' && authUser.role === 'admin') {
      const { data: students, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'student');

      if (error) {
        return res.status(500).json({ error: '获取学员列表失败' });
      }

      return res.json(students.map(s => ({ ...s, password: undefined })));
    }

    if (path === '/api/students' && method === 'POST' && authUser.role === 'admin') {
      const { name, phone, password, project } = req.body;

      const hashedPassword = await bcrypt.hash(password, 10);
      const newStudent = {
        id: generateId(),
        name,
        phone,
        password: hashedPassword,
        role: 'student',
        project,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('users')
        .insert(newStudent)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: '添加学员失败' });
      }

      return res.status(201).json({ ...data, password: undefined });
    }

    if (path.startsWith('/api/students/') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[3];
      const updateData = req.body;

      const { data, error } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: '更新学员信息失败' });
      }

      return res.json({ ...data, password: undefined });
    }

    if (path.startsWith('/api/students/') && method === 'DELETE' && authUser.role === 'admin') {
      const id = path.split('/')[3];

      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (error) {
        return res.status(500).json({ error: '删除学员失败' });
      }

      return res.json({ success: true });
    }

    if (path === '/api/nodes' && method === 'GET') {
      const { data: nodes, error } = await supabase
        .from('nodes')
        .select('*')
        .order('date', { ascending: true });

      if (error) {
        return res.status(500).json({ error: '获取节点列表失败' });
      }

      return res.json(nodes);
    }

    if (path === '/api/nodes/published' && method === 'GET') {
      const { data: nodes, error } = await supabase
        .from('nodes')
        .select('*')
        .eq('status', 'published')
        .order('date', { ascending: true });

      if (error) {
        return res.status(500).json({ error: '获取节点列表失败' });
      }

      return res.json(nodes);
    }

    if (path === '/api/nodes' && method === 'POST' && authUser.role === 'admin') {
      const newNode = {
        id: generateId(),
        ...req.body,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('nodes')
        .insert(newNode)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: '添加节点失败' });
      }

      return res.status(201).json(data);
    }

    if (path.startsWith('/api/nodes/') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[3];
      const updateData = req.body;

      const { data, error } = await supabase
        .from('nodes')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: '更新节点失败' });
      }

      return res.json(data);
    }

    if (path.startsWith('/api/nodes/') && path.endsWith('/toggle') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[3];
      
      const { data: node } = await supabase
        .from('nodes')
        .select('*')
        .eq('id', id)
        .single();

      const newStatus = node.status === 'published' ? 'hidden' : 'published';

      const { data, error } = await supabase
        .from('nodes')
        .update({ status: newStatus })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: '切换节点状态失败' });
      }

      return res.json(data);
    }

    if (path.startsWith('/api/nodes/') && method === 'DELETE' && authUser.role === 'admin') {
      const id = path.split('/')[3];

      const { error } = await supabase
        .from('nodes')
        .delete()
        .eq('id', id);

      if (error) {
        return res.status(500).json({ error: '删除节点失败' });
      }

      return res.json({ success: true });
    }

    if (path === '/api/assignments' && method === 'GET' && authUser.role === 'admin') {
      const { data: assignments, error } = await supabase
        .from('assignments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return res.status(500).json({ error: '获取作业列表失败' });
      }

      return res.json(assignments);
    }

    if (path === '/api/assignments/student' && method === 'GET') {
      const { data: assignments, error } = await supabase
        .from('assignments')
        .select('*')
        .eq('student_id', authUser.id)
        .order('created_at', { ascending: false });

      if (error) {
        return res.status(500).json({ error: '获取作业列表失败' });
      }

      return res.json(assignments);
    }

    if (path === '/api/assignments' && method === 'POST') {
      const { studentId, studentName, nodeId, nodeTitle } = req.body;

      const newAssignment = {
        id: generateId(),
        student_id: studentId,
        student_name: studentName,
        node_id: nodeId,
        node_title: nodeTitle,
        status: 'submitted',
        submitted_date: new Date().toISOString(),
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('assignments')
        .insert(newAssignment)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: '提交作业失败' });
      }

      return res.status(201).json(data);
    }

    if (path.startsWith('/api/assignments/') && path.endsWith('/grade') && method === 'PUT' && authUser.role === 'admin') {
      const id = path.split('/')[3];

      const { data, error } = await supabase
        .from('assignments')
        .update({ status: 'graded' })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ error: '批改作业失败' });
      }

      return res.json(data);
    }

    if (path.startsWith('/api/assignments/') && method === 'DELETE' && authUser.role === 'admin') {
      const id = path.split('/')[3];

      const { error } = await supabase
        .from('assignments')
        .delete()
        .eq('id', id);

      if (error) {
        return res.status(500).json({ error: '删除作业失败' });
      }

      return res.json({ success: true });
    }

    if (path === '/api/project' && method === 'GET') {
      const { data: setting, error } = await supabase
        .from('project_settings')
        .select('*')
        .single();

      if (error) {
        return res.status(500).json({ error: '获取项目设置失败' });
      }

      return res.json(setting);
    }

    if (path === '/api/project' && method === 'PUT' && authUser.role === 'admin') {
      const body = req.body;
      const { data: existingSetting } = await supabase
        .from('project_settings')
        .select('*')
        .single();

      let result;
      if (existingSetting) {
        const { data, error } = await supabase
          .from('project_settings')
          .update({ ...body, updated_at: new Date().toISOString() })
          .eq('id', existingSetting.id)
          .select()
          .single();
        result = { data, error };
      } else {
        const { data, error } = await supabase
          .from('project_settings')
          .insert({
            id: generateId(),
            ...body,
            updated_at: new Date().toISOString()
          })
          .select()
          .single();
        result = { data, error };
      }

      if (result.error) {
        return res.status(500).json({ error: '更新项目设置失败' });
      }

      return res.json(result.data);
    }

    return res.status(404).json({ error: '未找到接口' });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
};
