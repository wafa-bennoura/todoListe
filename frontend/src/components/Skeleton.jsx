import React from 'react';

const Skeleton = ({ 
  variant = 'text', 
  width, 
  height, 
  className = '',
  lines = 1 
}) => {
  const getSkeletonClass = () => {
    switch (variant) {
      case 'text':
        return 'skeleton skeleton-text';
      case 'button':
        return 'skeleton skeleton-button';
      case 'card':
        return 'skeleton-card';
      default:
        return 'skeleton';
    }
  };

  const getSkeletonStyle = () => {
    const style = {};
    if (width) style.width = width;
    if (height) style.height = height;
    return style;
  };

  if (variant === 'text' && lines > 1) {
    return (
      <div className={className}>
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className={`${getSkeletonClass()} ${
              index === lines - 1 ? 'short' : index === 0 ? 'long' : 'medium'
            }`}
            style={getSkeletonStyle()}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`${getSkeletonClass()} ${className}`}
      style={getSkeletonStyle()}
    />
  );
};

export default Skeleton;
