import { useState } from 'react';
import Login from './Login';
import Register from './Register';
import AuthCard from './AuthCard';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-header">
          <h1>Todo App</h1>
          <p>Manage your tasks efficiently</p>
        </div>
        
        <div className="auth-container">
          <AuthCard title={isLogin ? 'Sign In' : 'Sign Up'}>
            {isLogin ? (
              <Login onToggleMode={() => setIsLogin(false)} />
            ) : (
              <Register onToggleMode={() => setIsLogin(true)} />
            )}
          </AuthCard>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;






