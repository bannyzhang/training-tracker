import React from 'react';

const ProfilePage = ({ onBack, onNavigate }) => {
  // 模拟作业记录数据
  const assignments = [
    {
      id: 1,
      title: '用户研究方法作业',
      status: 'submitted',
      submittedDate: '2026-04-05'
    },
    {
      id: 2,
      title: '产品设计实践作业',
      status: 'pending',
      deadline: '2026-04-15'
    }
  ];

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">张</div>
        <div className="profile-name">张三</div>
        <div className="profile-project">产品经理培训项目</div>
      </div>
      
      <div className="profile-section">
        <div className="section-header">作业记录</div>
        {assignments.map(assignment => (
          <div className="assignment-item" key={assignment.id}>
            <div className="assignment-title">{assignment.title}</div>
            <div className={`assignment-status status-${assignment.status}`}>
              <span className="status-icon">
                {assignment.status === 'submitted' ? '✅' : '⏳'}
              </span>
              {assignment.status === 'submitted' 
                ? `已提交 | ${assignment.submittedDate}` 
                : `未提交 | 截止：${assignment.deadline}`}
            </div>
          </div>
        ))}
      </div>
      
      <div className="nav-bar">
        <div className="nav-item" onClick={onBack}>
          <div className="nav-icon">🏠</div>
          <div>首页</div>
        </div>
        <div className="nav-item" onClick={() => onNavigate('home', 'footprint')}>
          <div className="nav-icon">👣</div>
          <div>足迹</div>
        </div>
        <div className="nav-item active">
          <div className="nav-icon">👤</div>
          <div>我的</div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;