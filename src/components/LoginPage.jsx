import React, { useState } from 'react';
import { authAPI } from '../services/api';

const LoginPage = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!phone || !password) {
      setError('请输入手机号和密码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = await authAPI.login(phone, password);
      onLogin(user);
    } catch (err) {
      setError('登录失败，请检查手机号和密码');
      console.error('登录错误:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="gradient-bg"></div>
      <div className="logo">培训成长足迹</div>
      <div className="login-card">
        {error && <div className="error-message">{error}</div>}
        <div className="form-group">
          <label htmlFor="phone">手机号</label>
          <input
            type="tel"
            id="phone"
            className="input"
            placeholder="请输入手机号"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">密码</label>
          <input
            type="password"
            id="password"
            className="input"
            placeholder="请输入密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button 
          className="btn btn-primary" 
          style={{ width: '100%', marginTop: '32px' }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? '登录中...' : '登录'}
        </button>
        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <button 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: '#165DFF', 
              fontSize: '14px', 
              cursor: 'pointer' 
            }}
            onClick={() => window.location.href = '/admin'}
          >
            管理员登录
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;