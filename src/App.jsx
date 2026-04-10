import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import HomePage from './components/HomePage';
import NodeDetailPage from './components/NodeDetailPage';
import ProfilePage from './components/ProfilePage';
import AdminLoginPage from './components/admin/AdminLoginPage';
import AdminDashboard from './components/admin/AdminDashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [isAdmin, setIsAdmin] = useState(false);
  const [pageProps, setPageProps] = useState({});

  // 监听URL变化，处理/admin路径
  useEffect(() => {
    const checkPath = () => {
      if (window.location.pathname === '/admin') {
        setCurrentPage('adminLogin');
      }
    };

    // 初始检查
    checkPath();

    // 监听popstate事件
    window.addEventListener('popstate', checkPath);
    return () => window.removeEventListener('popstate', checkPath);
  }, []);

  const navigateTo = (page, defaultSection = 'intro') => {
    setCurrentPage(page);
    setPageProps(defaultSection);
  };

  const handleAdminLogin = () => {
    setIsAdmin(true);
    setCurrentPage('adminDashboard');
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setCurrentPage('adminLogin');
  };

  // 管理员登录入口
  if (currentPage === 'adminLogin') {
    return (
      <div className="container">
        <AdminLoginPage onLogin={handleAdminLogin} />
      </div>
    );
  }

  // 管理员后台
  if (isAdmin && currentPage === 'adminDashboard') {
    return (
      <div className="admin-container">
        <AdminDashboard onLogout={handleAdminLogout} />
      </div>
    );
  }

  // 学员端
  return (
    <div className="container">
      {currentPage === 'login' && <LoginPage onLogin={() => navigateTo('home')} />}
      {currentPage === 'home' && <HomePage onNavigate={navigateTo} defaultSection={pageProps} />}
      {currentPage === 'nodeDetail' && <NodeDetailPage onBack={() => navigateTo('home')} />}
      {currentPage === 'profile' && <ProfilePage onBack={() => navigateTo('home')} onNavigate={navigateTo} />}
    </div>
  );
}

export default App;