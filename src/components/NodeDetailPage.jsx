import React, { useState } from 'react';

const NodeDetailPage = ({ onBack }) => {
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
    } else {
      alert('请上传PDF格式的文件');
    }
  };

  const handleUpload = () => {
    if (file) {
      console.log('上传文件:', file.name);
      // 这里可以添加上传逻辑
      alert('文件上传成功');
    } else {
      alert('请先选择文件');
    }
  };

  return (
    <div className="node-detail-page">
      <div className="detail-header">
        <div className="back-button" onClick={onBack}>←</div>
        <div className="detail-info">
          <div className="detail-title">用户研究方法</div>
          <div className="detail-date">2026-04-01</div>
        </div>
      </div>
      
      <div className="detail-section fade-in">
        <div className="section-title">学习资料</div>
        <div className="material-item">
          <div className="material-name">用户研究方法指南.pdf</div>
          <button className="download-btn">下载</button>
        </div>
        <div className="material-item">
          <div className="material-name">访谈技巧.pptx</div>
          <button className="download-btn">下载</button>
        </div>
      </div>
      
      <div className="detail-section fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="section-title">作业提交</div>
        <div className="upload-section">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="fileInput"
          />
          <button className="upload-btn" onClick={() => document.getElementById('fileInput').click()}>
            {file ? `上传: ${file.name}` : '上传作业 (PDF)'}
          </button>
          <div className="upload-hint">支持PDF格式，最大10MB</div>
        </div>
        {file && (
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }} onClick={handleUpload}>
            确认上传
          </button>
        )}
        <div className="deadline">截止时间：2026-04-10 23:59</div>
      </div>
      
      <div className="detail-section fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="section-title">现场相册</div>
        <div className="gallery">
          <div className="gallery-item">📸</div>
          <div className="gallery-item">📸</div>
          <div className="gallery-item">📸</div>
          <div className="gallery-item">📸</div>
          <div className="gallery-item">📸</div>
          <div className="gallery-item">📸</div>
        </div>
      </div>
    </div>
  );
};

export default NodeDetailPage;