import React, { useState, useEffect } from 'react';
import FootprintIcon from './FootprintIcon';
import { nodeAPI, projectAPI } from '../services/api';

const HomePage = ({ onNavigate, defaultSection = 'intro' }) => {
  const [activeSection, setActiveSection] = useState(defaultSection);
  const [nodes, setNodes] = useState([]);
  const [projectIntro, setProjectIntro] = useState({
    title: '产品经理精英培训项目',
    company: '创新科技有限公司',
    description: '本项目旨在培养具备产品思维、设计能力和项目管理能力的全栈产品经理。通过系统的理论学习和实战项目训练，帮助学员快速成长为优秀的产品经理。',
    objectives: [
      '掌握产品设计方法论和工具',
      '具备用户研究和需求分析能力',
      '提升产品原型设计和交互设计能力',
      '掌握项目管理和团队协作技巧'
    ],
    duration: '6个月',
    totalNodes: 12,
    completedNodes: 4
  });
  const [loading, setLoading] = useState(false);

  // 获取培训节点数据
  useEffect(() => {
    const fetchNodes = async () => {
      setLoading(true);
      try {
        const nodesData = await nodeAPI.getPublishedNodes();
        // 为节点添加status字段，published为completed，hidden为pending
        const processedNodes = nodesData.map(node => ({
          ...node,
          status: node.status === 'published' ? 'completed' : 'pending'
        }));
        setNodes(processedNodes);
      } catch (error) {
        console.error('获取节点数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    // 获取项目设置数据
    const fetchProjectSetting = async () => {
      try {
        const setting = await projectAPI.getProjectSetting();
        setProjectIntro({
          title: setting.projectName,
          company: setting.companyName,
          description: setting.description,
          objectives: setting.objectives,
          duration: setting.duration,
          totalNodes: setting.totalNodes,
          completedNodes: nodes.filter(node => node.status === 'completed').length
        });
      } catch (error) {
        console.error('获取项目设置失败:', error);
      }
    };

    fetchNodes();
    fetchProjectSetting();
  }, [nodes]);

  const handleNodeClick = (nodeId) => {
    if (nodes.find(node => node.id === nodeId).status === 'completed') {
      onNavigate('nodeDetail');
    }
  };

  // 生成连线
  const renderLines = () => {
    const lines = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const currentNode = nodes[i];
      const nextNode = nodes[i + 1];
      
      // 计算连线样式
      const isCompleted = currentNode.status === 'completed' && nextNode.status === 'completed';
      
      // 这里使用硬编码的连线样式，实际项目中可以根据节点位置动态计算
      const lineStyles = [
        { top: '528px', left: '208px', width: '136px', transform: 'rotate(-135deg)' },
        { top: '408px', left: '128px', width: '136px', transform: 'rotate(45deg)' },
        { top: '288px', left: '208px', width: '136px', transform: 'rotate(-135deg)' },
        { top: '168px', left: '128px', width: '136px', transform: 'rotate(45deg)' }
      ];
      
      if (lineStyles[i]) {
        lines.push(
          <div
            key={`line-${i}`}
            className={`line ${isCompleted ? '' : 'line-pending'}`}
            style={{
              ...lineStyles[i],
              transformOrigin: 'left center'
            }}
          ></div>
        );
      }
    }
    return lines;
  };

  return (
    <div className="home-page">
      <div className="home-header">
        <div className="user-info">
          <div className="name">张三</div>
          <div className="project">{projectIntro.title}</div>
        </div>
        <div className="settings-icon">⚙️</div>
      </div>
      
      {/* 项目介绍页面 */}
      {activeSection === 'intro' && (
        <div className="intro-section fade-in">
          <div className="intro-card">
            <div className="intro-title">{projectIntro.title}</div>
            <div className="intro-company">{projectIntro.company}</div>
          </div>
          
          <div className="intro-stats">
            <div className="stat-item">
              <div className="stat-value">{projectIntro.completedNodes}/{projectIntro.totalNodes}</div>
              <div className="stat-label">已完成节点</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{projectIntro.duration}</div>
              <div className="stat-label">培训周期</div>
            </div>
          </div>
          
          <div className="intro-description">
            <div className="section-title">项目简介</div>
            <p>{projectIntro.description}</p>
          </div>
          
          <div className="intro-objectives">
            <div className="section-title">培养目标</div>
            <ul>
              {projectIntro.objectives.map((objective, index) => (
              <li key={index}>{objective}</li>
            ))}
            </ul>
          </div>
        </div>
      )}
      
      {/* 成长足迹页面 */}
      {activeSection === 'footprint' && (
        <div className="map-container fade-in">
          {loading ? (
            <div className="loading">加载中...</div>
          ) : (
            <div className="footprint-path">
              {/* 节点 */}
              {nodes.map(node => (
                <React.Fragment key={node.id}>
                  <div
                    className={`node node-${node.status}`}
                    style={node.position}
                    onClick={() => handleNodeClick(node.id)}
                  >
                    <span>{node.id}</span>
                  </div>
                  <div
                    className="node-label"
                    style={{
                      ...node.labelPosition,
                      color: node.status === 'pending' ? 'var(--text-tertiary)' : 'var(--text-secondary)'
                    }}
                  >
                    {node.title}
                  </div>
                </React.Fragment>
              ))}
              
              {/* 连线 */}
              {renderLines()}
            </div>
          )}
        </div>
      )}
      
      <div className="nav-bar">
        <div className={`nav-item ${activeSection === 'intro' ? 'active' : ''}`} onClick={() => setActiveSection('intro')}>
          <div className="nav-icon">🏠</div>
          <div>首页</div>
        </div>
        <div className={`nav-item ${activeSection === 'footprint' ? 'active' : ''}`} onClick={() => setActiveSection('footprint')}>
          <div className="nav-icon">👣</div>
          <div>足迹</div>
        </div>
        <div className="nav-item" onClick={() => onNavigate('profile')}>
          <div className="nav-icon">👤</div>
          <div>我的</div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;