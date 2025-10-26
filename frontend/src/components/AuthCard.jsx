import React from 'react';

const AuthCard = ({ children, title, className = '' }) => {
  return (
    <div className={`auth-card ${className}`}>
      {title && <h2>{title}</h2>}
      {children}
    </div>
  );
};

export default AuthCard;
