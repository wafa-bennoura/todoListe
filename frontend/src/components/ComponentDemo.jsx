import React from 'react';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from './Toast';
import AuthCard from './AuthCard';
import TodoCard from './TodoCard';
import Skeleton from './Skeleton';

const ComponentDemo = () => {
  const { toasts, removeToast, success, error, warning, info } = useToast();

  const handleSuccessToast = () => {
    success('Todo completed successfully!');
  };

  const handleErrorToast = () => {
    error('Failed to save todo. Please try again.');
  };

  const handleWarningToast = () => {
    warning('This action cannot be undone.');
  };

  const handleInfoToast = () => {
    info('New feature available! Check it out.');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Component Demo</h1>
      
      {/* Toast Demo */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Toast Notifications</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={handleSuccessToast} className="btn btn-success">
            Success Toast
          </button>
          <button onClick={handleErrorToast} className="btn btn-danger">
            Error Toast
          </button>
          <button onClick={handleWarningToast} className="btn btn-secondary">
            Warning Toast
          </button>
          <button onClick={handleInfoToast} className="btn btn-primary">
            Info Toast
          </button>
        </div>
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </section>

      {/* AuthCard Demo */}
      <section style={{ marginBottom: '40px' }}>
        <h2>AuthCard Component</h2>
        <AuthCard title="Sign In">
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="Enter your email" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Enter your password" />
          </div>
          <button className="btn btn-primary">Sign In</button>
        </AuthCard>
      </section>

      {/* TodoCard Demo */}
      <section style={{ marginBottom: '40px' }}>
        <h2>TodoCard Component</h2>
        <TodoCard 
          title="My Tasks" 
          stats={[
            { text: '5 todos', className: 'todo-count' },
            { text: '2 completed', className: 'completed-count' }
          ]}
        >
          <div className="todos-container">
            <div className="todo-item">
              <div className="todo-content">
                <input type="checkbox" className="todo-checkbox" />
                <span className="todo-title">Sample todo item</span>
              </div>
              <div className="todo-actions">
                <button className="btn btn-sm btn-secondary">Edit</button>
                <button className="btn btn-sm btn-danger">Delete</button>
              </div>
            </div>
          </div>
        </TodoCard>
      </section>

      {/* Skeleton Demo */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Skeleton Loading States</h2>
        <div style={{ display: 'grid', gap: '20px' }}>
          <div>
            <h3>Text Skeletons</h3>
            <Skeleton variant="text" lines={3} />
          </div>
          <div>
            <h3>Button Skeleton</h3>
            <Skeleton variant="button" width="120px" height="40px" />
          </div>
          <div>
            <h3>Card Skeleton</h3>
            <Skeleton variant="card" />
          </div>
        </div>
      </section>
    </div>
  );
};

export default ComponentDemo;
