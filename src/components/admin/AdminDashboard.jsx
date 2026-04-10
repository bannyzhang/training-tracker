import React, { useState, useEffect } from 'react';
import { studentAPI, nodeAPI, assignmentAPI, projectAPI, authAPI } from '../../services/api';

const AdminDashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('students');
  const [students, setStudents] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [projectSetting, setProjectSetting] = useState({
    projectName: '产品经理培训项目',
    companyName: '示例公司'
  });
  const [loading, setLoading] = useState(false);

  // 获取学员数据
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await studentAPI.getStudents();
      setStudents(data);
    } catch (error) {
      console.error('获取学员数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 获取培训节点数据
  const fetchNodes = async () => {
    setLoading(true);
    try {
      const data = await nodeAPI.getNodes();
      setNodes(data);
    } catch (error) {
      console.error('获取节点数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 获取作业数据
  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const data = await assignmentAPI.getAssignments();
      setAssignments(data);
    } catch (error) {
      console.error('获取作业数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 获取项目设置数据
  const fetchProjectSetting = async () => {
    setLoading(true);
    try {
      const data = await projectAPI.getProjectSetting();
      setProjectSetting(data);
    } catch (error) {
      console.error('获取项目设置失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 切换标签时获取对应数据
  useEffect(() => {
    if (activeTab === 'students') {
      fetchStudents();
    } else if (activeTab === 'nodes') {
      fetchNodes();
    } else if (activeTab === 'assignments') {
      fetchAssignments();
    } else if (activeTab === 'settings') {
      fetchProjectSetting();
    }
  }, [activeTab]);

  // 处理退出登录
  const handleLogout = () => {
    authAPI.logout();
    onLogout();
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>培训管理后台</h1>
        <button className="btn btn-secondary" onClick={handleLogout}>退出登录</button>
      </div>
      
      <div className="admin-tabs">
        <button 
          className={`tab ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          学员管理
        </button>
        <button 
          className={`tab ${activeTab === 'nodes' ? 'active' : ''}`}
          onClick={() => setActiveTab('nodes')}
        >
          培训节点
        </button>
        <button 
          className={`tab ${activeTab === 'assignments' ? 'active' : ''}`}
          onClick={() => setActiveTab('assignments')}
        >
          作业管理
        </button>
        <button 
          className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          项目设置
        </button>
      </div>
      
      <div className="admin-content">
        {/* 学员管理 */}
        {activeTab === 'students' && (
          <div className="students-tab">
            <div className="tab-header">
              <h2>学员管理</h2>
              <button className="btn btn-primary">添加学员</button>
            </div>
            <div className="table-container">
              {loading ? (
                <div className="loading">加载中...</div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>姓名</th>
                      <th>手机号</th>
                      <th>所属项目</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map(student => (
                      <tr key={student._id}>
                        <td>{student._id}</td>
                        <td>{student.name}</td>
                        <td>{student.phone}</td>
                        <td>{student.project}</td>
                        <td>
                          <button className="btn btn-secondary">编辑</button>
                          <button className="btn btn-danger">删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
        
        {/* 培训节点管理 */}
        {activeTab === 'nodes' && (
          <div className="nodes-tab">
            <div className="tab-header">
              <h2>培训节点管理</h2>
              <button className="btn btn-primary">添加节点</button>
            </div>
            <div className="table-container">
              {loading ? (
                <div className="loading">加载中...</div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>主题</th>
                      <th>日期</th>
                      <th>状态</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nodes.map(node => (
                      <tr key={node._id}>
                        <td>{node._id}</td>
                        <td>{node.title}</td>
                        <td>{new Date(node.date).toISOString().split('T')[0]}</td>
                        <td>
                          <span className={`status-badge ${node.status}`}>
                            {node.status === 'published' ? '已发布' : '未发布'}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-secondary">编辑</button>
                          <button className="btn btn-primary">
                            {node.status === 'published' ? '隐藏' : '发布'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
        
        {/* 作业管理 */}
        {activeTab === 'assignments' && (
          <div className="assignments-tab">
            <div className="tab-header">
              <h2>作业管理</h2>
            </div>
            <div className="table-container">
              {loading ? (
                <div className="loading">加载中...</div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>学员</th>
                      <th>作业主题</th>
                      <th>提交时间</th>
                      <th>状态</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map(assignment => (
                      <tr key={assignment._id}>
                        <td>{assignment._id}</td>
                        <td>{assignment.studentName}</td>
                        <td>{assignment.nodeTitle}</td>
                        <td>{assignment.submittedDate ? new Date(assignment.submittedDate).toISOString().split('T')[0] : '-'}</td>
                        <td>
                          <span className={`status-badge ${assignment.status}`}>
                            {assignment.status === 'submitted' ? '已提交' : assignment.status === 'graded' ? '已批改' : '未提交'}
                          </span>
                        </td>
                        <td>
                          {assignment.status === 'submitted' && (
                            <button className="btn btn-secondary">下载</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
        
        {/* 项目设置 */}
        {activeTab === 'settings' && (
          <div className="settings-tab">
            <div className="tab-header">
              <h2>项目设置</h2>
            </div>
            <div className="form-container">
              {loading ? (
                <div className="loading">加载中...</div>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="projectName">培训项目名称</label>
                    <input
                      type="text"
                      id="projectName"
                      className="input"
                      defaultValue={projectSetting.projectName}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="companyName">所属公司名称</label>
                    <input
                      type="text"
                      id="companyName"
                      className="input"
                      defaultValue={projectSetting.companyName}
                    />
                  </div>
                  <button className="btn btn-primary">保存设置</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;