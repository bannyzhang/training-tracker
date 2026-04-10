const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

// 创建Supabase客户端
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// 生成唯一ID
const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// 初始化数据库表
const initTables = async () => {
  try {
    // 创建users表
    const { error: usersError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (usersError) {
      // 表不存在，创建表
      await supabase.rpc('create_users_table');
    }
    
    // 创建nodes表
    const { error: nodesError } = await supabase
      .from('nodes')
      .select('id')
      .limit(1);
    
    if (nodesError) {
      await supabase.rpc('create_nodes_table');
    }
    
    // 创建assignments表
    const { error: assignmentsError } = await supabase
      .from('assignments')
      .select('id')
      .limit(1);
    
    if (assignmentsError) {
      await supabase.rpc('create_assignments_table');
    }
    
    // 创建project_settings表
    const { error: settingsError } = await supabase
      .from('project_settings')
      .select('id')
      .limit(1);
    
    if (settingsError) {
      await supabase.rpc('create_project_settings_table');
    }
    
    // 初始化默认数据
    await initDefaultData();
    
    console.log('Supabase数据库初始化成功');
  } catch (error) {
    console.error('数据库初始化失败:', error);
  }
};

// 初始化默认数据
const initDefaultData = async () => {
  try {
    // 检查是否存在管理员用户
    const { data: adminUser } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'admin')
      .single();
    
    if (!adminUser) {
      // 创建默认管理员
      await supabase
        .from('users')
        .insert({
          id: generateId(),
          name: '管理员',
          phone: '13800138000',
          password: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // admin123
          role: 'admin',
          project: '产品经理培训项目',
          created_at: new Date().toISOString()
        });
    }
    
    // 检查是否存在默认学员
    const { data: studentUser } = await supabase
      .from('users')
      .select('*')
      .eq('phone', '13800138001')
      .single();
    
    if (!studentUser) {
      // 创建默认学员
      await supabase
        .from('users')
        .insert({
          id: generateId(),
          name: '张三',
          phone: '13800138001',
          password: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // admin123
          role: 'student',
          project: '产品经理培训项目',
          created_at: new Date().toISOString()
        });
    }
    
    // 检查是否存在默认培训节点
    const { count: nodesCount } = await supabase
      .from('nodes')
      .select('*', { count: 'exact' });
    
    if (nodesCount === 0) {
      // 创建默认培训节点
      const nodes = [
        {
          id: generateId(),
          title: '培训启动会',
          date: new Date('2026-03-01').toISOString(),
          status: 'published',
          position: JSON.stringify({ top: '500px', left: '180px' }),
          label_position: JSON.stringify({ top: '560px', left: '160px' }),
          created_at: new Date().toISOString()
        },
        {
          id: generateId(),
          title: '产品基础理论',
          date: new Date('2026-03-15').toISOString(),
          status: 'published',
          position: JSON.stringify({ top: '380px', left: '100px' }),
          label_position: JSON.stringify({ top: '440px', left: '80px' }),
          created_at: new Date().toISOString()
        },
        {
          id: generateId(),
          title: '用户研究方法',
          date: new Date('2026-04-01').toISOString(),
          status: 'published',
          position: JSON.stringify({ top: '260px', left: '180px' }),
          label_position: JSON.stringify({ top: '320px', left: '160px' }),
          created_at: new Date().toISOString()
        },
        {
          id: generateId(),
          title: '产品设计实践',
          date: new Date('2026-04-15').toISOString(),
          status: 'published',
          position: JSON.stringify({ top: '140px', left: '100px' }),
          label_position: JSON.stringify({ top: '200px', left: '80px' }),
          created_at: new Date().toISOString()
        },
        {
          id: generateId(),
          title: '项目实战',
          date: new Date('2026-05-01').toISOString(),
          status: 'hidden',
          position: JSON.stringify({ top: '20px', left: '180px' }),
          label_position: JSON.stringify({ top: '80px', left: '160px' }),
          created_at: new Date().toISOString()
        }
      ];
      
      await supabase.from('nodes').insert(nodes);
    }
    
    // 检查是否存在默认项目设置
    const { data: projectSetting } = await supabase
      .from('project_settings')
      .select('*')
      .single();
    
    if (!projectSetting) {
      // 创建默认项目设置
      await supabase
        .from('project_settings')
        .insert({
          id: generateId(),
          project_name: '产品经理精英培训项目',
          company_name: '创新科技有限公司',
          description: '本项目旨在培养具备产品思维、设计能力和项目管理能力的全栈产品经理。通过系统的理论学习和实战项目训练，帮助学员快速成长为优秀的产品经理。',
          objectives: JSON.stringify([
            '掌握产品设计方法论和工具',
            '具备用户研究和需求分析能力',
            '提升产品原型设计和交互设计能力',
            '掌握项目管理和团队协作技巧'
          ]),
          duration: '6个月',
          total_nodes: 12,
          updated_at: new Date().toISOString()
        });
    }
  } catch (error) {
    console.error('初始化默认数据失败:', error);
  }
};

const connectDB = async () => {
  try {
    // 测试连接
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (error) {
      // 连接失败，初始化表结构
      await initTables();
    } else {
      console.log('Supabase数据库连接成功');
    }
  } catch (error) {
    console.error('数据库连接失败:', error);
    // 初始化表结构
    await initTables();
  }
};

module.exports = {
  connectDB,
  supabase,
  generateId
};