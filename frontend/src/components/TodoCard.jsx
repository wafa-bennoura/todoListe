import React from 'react';

const TodoCard = ({ children, title, stats, className = '' }) => {
  return (
    <div className={`todo-card ${className}`}>
      {title && (
        <div className="todo-header">
          <h2>{title}</h2>
          {stats && (
            <div className="todo-stats">
              {stats.map((stat, index) => (
                <span key={index} className={stat.className}>
                  {stat.text}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
};

export default TodoCard;
