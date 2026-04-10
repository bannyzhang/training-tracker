const { supabase, generateId } = require('../config/db');

// 获取项目设置
const getProjectSetting = async (req, res) => {
  try {
    const { data: setting } = await supabase
      .from('project_settings')
      .select('*')
      .single();

    if (!setting) {
      // 如果没有设置，创建默认设置
      const { data: newSetting } = await supabase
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
        })
        .select()
        .single();

      // 解析JSON字段
      const parsedSetting = {
        ...newSetting,
        projectName: newSetting.project_name,
        companyName: newSetting.company_name,
        objectives: JSON.parse(newSetting.objectives),
        totalNodes: newSetting.total_nodes,
        updatedAt: newSetting.updated_at
      };

      res.json(parsedSetting);
    } else {
      // 解析JSON字段
      const parsedSetting = {
        ...setting,
        projectName: setting.project_name,
        companyName: setting.company_name,
        objectives: JSON.parse(setting.objectives),
        totalNodes: setting.total_nodes,
        updatedAt: setting.updated_at
      };

      res.json(parsedSetting);
    }
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新项目设置
const updateProjectSetting = async (req, res) => {
  const { projectName, companyName, description, objectives, duration, totalNodes } = req.body;

  try {
    const { data: setting } = await supabase
      .from('project_settings')
      .select('*')
      .single();

    if (!setting) {
      // 如果没有设置，创建新设置
      const { data: newSetting } = await supabase
        .from('project_settings')
        .insert({
          id: generateId(),
          project_name: projectName || '产品经理精英培训项目',
          company_name: companyName || '创新科技有限公司',
          description: description || '本项目旨在培养具备产品思维、设计能力和项目管理能力的全栈产品经理。通过系统的理论学习和实战项目训练，帮助学员快速成长为优秀的产品经理。',
          objectives: JSON.stringify(objectives || [
            '掌握产品设计方法论和工具',
            '具备用户研究和需求分析能力',
            '提升产品原型设计和交互设计能力',
            '掌握项目管理和团队协作技巧'
          ]),
          duration: duration || '6个月',
          total_nodes: totalNodes || 12,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      // 解析JSON字段
      const parsedSetting = {
        ...newSetting,
        projectName: newSetting.project_name,
        companyName: newSetting.company_name,
        objectives: JSON.parse(newSetting.objectives),
        totalNodes: newSetting.total_nodes,
        updatedAt: newSetting.updated_at
      };

      res.json(parsedSetting);
    } else {
      // 更新现有设置
      const { data: updatedSetting } = await supabase
        .from('project_settings')
        .update({
          project_name: projectName || setting.project_name,
          company_name: companyName || setting.company_name,
          description: description || setting.description,
          objectives: objectives ? JSON.stringify(objectives) : setting.objectives,
          duration: duration || setting.duration,
          total_nodes: totalNodes || setting.total_nodes,
          updated_at: new Date().toISOString()
        })
        .eq('id', setting.id)
        .select()
        .single();

      // 解析JSON字段
      const parsedSetting = {
        ...updatedSetting,
        projectName: updatedSetting.project_name,
        companyName: updatedSetting.company_name,
        objectives: JSON.parse(updatedSetting.objectives),
        totalNodes: updatedSetting.total_nodes,
        updatedAt: updatedSetting.updated_at
      };

      res.json(parsedSetting);
    }
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  getProjectSetting,
  updateProjectSetting,
};