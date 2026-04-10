// API服务
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// 获取token
const getToken = () => {
  return localStorage.getItem('token');
};

// 设置token
const setToken = (token) => {
  localStorage.setItem('token', token);
};

// 移除token
const removeToken = () => {
  localStorage.removeItem('token');
};

// 通用请求函数
const request = async (url, options = {}) => {
  const token = getToken();
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, config);
    
    if (!response.ok) {
      throw new Error('请求失败');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
};

// 上传文件
const uploadFile = async (url, formData) => {
  const token = getToken();
  
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('上传失败');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('文件上传错误:', error);
    throw error;
  }
};

// 认证相关API
export const authAPI = {
  // 学员登录
  login: async (phone, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });
    setToken(data.token);
    return data;
  },
  
  // 管理员登录
  adminLogin: async (username, password) => {
    const data = await request('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(data.token);
    return data;
  },
  
  // 获取当前用户信息
  getCurrentUser: async () => {
    return await request('/auth/me');
  },
  
  // 退出登录
  logout: () => {
    removeToken();
  },
};

// 学员相关API
export const studentAPI = {
  // 获取所有学员
  getStudents: async () => {
    return await request('/students');
  },
  
  // 添加学员
  addStudent: async (student) => {
    return await request('/students', {
      method: 'POST',
      body: JSON.stringify(student),
    });
  },
  
  // 更新学员信息
  updateStudent: async (id, student) => {
    return await request(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(student),
    });
  },
  
  // 删除学员
  deleteStudent: async (id) => {
    return await request(`/students/${id}`, {
      method: 'DELETE',
    });
  },
};

// 培训节点相关API
export const nodeAPI = {
  // 获取所有培训节点（管理员）
  getNodes: async () => {
    return await request('/nodes');
  },
  
  // 获取已发布的培训节点（学员）
  getPublishedNodes: async () => {
    return await request('/nodes/published');
  },
  
  // 添加培训节点
  addNode: async (node) => {
    return await request('/nodes', {
      method: 'POST',
      body: JSON.stringify(node),
    });
  },
  
  // 更新培训节点
  updateNode: async (id, node) => {
    return await request(`/nodes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(node),
    });
  },
  
  // 删除培训节点
  deleteNode: async (id) => {
    return await request(`/nodes/${id}`, {
      method: 'DELETE',
    });
  },
  
  // 发布/隐藏节点
  toggleNodeStatus: async (id) => {
    return await request(`/nodes/${id}/toggle`, {
      method: 'PUT',
    });
  },
};

// 作业相关API
export const assignmentAPI = {
  // 获取所有作业（管理员）
  getAssignments: async () => {
    return await request('/assignments');
  },
  
  // 获取学员的作业（学员）
  getStudentAssignments: async () => {
    return await request('/assignments/student');
  },
  
  // 提交作业
  submitAssignment: async (assignment, file) => {
    const formData = new FormData();
    formData.append('studentId', assignment.studentId);
    formData.append('studentName', assignment.studentName);
    formData.append('nodeId', assignment.nodeId);
    formData.append('nodeTitle', assignment.nodeTitle);
    if (file) {
      formData.append('file', file);
    }
    return await uploadFile('/assignments', formData);
  },
  
  // 标记作业为已批改
  gradeAssignment: async (id) => {
    return await request(`/assignments/${id}/grade`, {
      method: 'PUT',
    });
  },
  
  // 删除作业
  deleteAssignment: async (id) => {
    return await request(`/assignments/${id}`, {
      method: 'DELETE',
    });
  },
};

// 项目设置相关API
export const projectAPI = {
  // 获取项目设置
  getProjectSetting: async () => {
    return await request('/project');
  },
  
  // 更新项目设置
  updateProjectSetting: async (setting) => {
    return await request('/project', {
      method: 'PUT',
      body: JSON.stringify(setting),
    });
  },
};

export default {
  authAPI,
  studentAPI,
  nodeAPI,
  assignmentAPI,
  projectAPI,
  getToken,
  setToken,
  removeToken,
};