const { supabase, generateId } = require('../config/db');

// 获取所有培训节点
const getNodes = async (req, res) => {
  try {
    const { data: nodes } = await supabase
      .from('nodes')
      .select('*')
      .order('date', { ascending: true });

    // 解析JSON字段
    const parsedNodes = nodes.map(node => ({
      ...node,
      position: JSON.parse(node.position),
      labelPosition: JSON.parse(node.label_position)
    }));

    res.json(parsedNodes);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 获取已发布的培训节点
const getPublishedNodes = async (req, res) => {
  try {
    const { data: nodes } = await supabase
      .from('nodes')
      .select('*')
      .eq('status', 'published')
      .order('date', { ascending: true });

    // 解析JSON字段
    const parsedNodes = nodes.map(node => ({
      ...node,
      position: JSON.parse(node.position),
      labelPosition: JSON.parse(node.label_position)
    }));

    res.json(parsedNodes);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 添加培训节点
const addNode = async (req, res) => {
  const { title, date, status, position, labelPosition } = req.body;

  try {
    const { data: node } = await supabase
      .from('nodes')
      .insert({
        id: generateId(),
        title,
        date: new Date(date).toISOString(),
        status: status || 'hidden',
        position: JSON.stringify(position),
        label_position: JSON.stringify(labelPosition),
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    // 解析JSON字段
    const parsedNode = {
      ...node,
      position: JSON.parse(node.position),
      labelPosition: JSON.parse(node.label_position)
    };

    res.json(parsedNode);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新培训节点
const updateNode = async (req, res) => {
  const { id } = req.params;
  const { title, date, status, position, labelPosition } = req.body;

  try {
    const { data: node } = await supabase
      .from('nodes')
      .select('*')
      .eq('id', id)
      .single();

    if (!node) {
      res.status(404).json({ message: '节点不存在' });
      return;
    }

    const { data: updatedNode } = await supabase
      .from('nodes')
      .update({
        title: title || node.title,
        date: date ? new Date(date).toISOString() : node.date,
        status: status || node.status,
        position: position ? JSON.stringify(position) : node.position,
        label_position: labelPosition ? JSON.stringify(labelPosition) : node.label_position
      })
      .eq('id', id)
      .select()
      .single();

    // 解析JSON字段
    const parsedNode = {
      ...updatedNode,
      position: JSON.parse(updatedNode.position),
      labelPosition: JSON.parse(updatedNode.label_position)
    };

    res.json(parsedNode);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 删除培训节点
const deleteNode = async (req, res) => {
  const { id } = req.params;

  try {
    const { data: node } = await supabase
      .from('nodes')
      .select('*')
      .eq('id', id)
      .single();

    if (!node) {
      res.status(404).json({ message: '节点不存在' });
      return;
    }

    await supabase
      .from('nodes')
      .delete()
      .eq('id', id);

    res.json({ message: '节点删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

// 发布/隐藏节点
const toggleNodeStatus = async (req, res) => {
  const { id } = req.params;

  try {
    const { data: node } = await supabase
      .from('nodes')
      .select('*')
      .eq('id', id)
      .single();

    if (!node) {
      res.status(404).json({ message: '节点不存在' });
      return;
    }

    const newStatus = node.status === 'published' ? 'hidden' : 'published';

    const { data: updatedNode } = await supabase
      .from('nodes')
      .update({ status: newStatus })
      .eq('id', id)
      .select()
      .single();

    // 解析JSON字段
    const parsedNode = {
      ...updatedNode,
      position: JSON.parse(updatedNode.position),
      labelPosition: JSON.parse(updatedNode.label_position)
    };

    res.json(parsedNode);
  } catch (error) {
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  getNodes,
  getPublishedNodes,
  addNode,
  updateNode,
  deleteNode,
  toggleNodeStatus,
};