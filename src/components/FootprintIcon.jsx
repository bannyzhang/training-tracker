import React from 'react';

const FootprintIcon = ({ isCompleted, size = 48, color = '#4CC9F0' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.4"/>
        </filter>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* 脚印图标 */}
      <g filter={isCompleted ? "url(#glow)" : "url(#shadow)"}>
        {/* 左脚 */}
        <path
          d="M30 30 C40 20 50 25 55 40 C60 55 55 70 45 80 C35 90 20 85 15 75 C10 65 15 50 20 40 C25 30 25 30 30 30 Z"
          fill={isCompleted ? color : '#6B7280'}
        />
        {/* 脚趾细节 */}
        <circle cx="45" cy="35" r="3" fill={isCompleted ? color : '#6B7280'} />
        <circle cx="50" cy="38" r="2" fill={isCompleted ? color : '#6B7280'} />
        <circle cx="53" cy="42" r="2" fill={isCompleted ? color : '#6B7280'} />
        <circle cx="55" cy="46" r="1.5" fill={isCompleted ? color : '#6B7280'} />
        
        {/* 右脚 */}
        <path
          d="M70 50 C80 40 90 45 95 60 C100 75 95 90 85 100 C75 110 60 105 55 95 C50 85 55 70 60 60 C65 50 65 50 70 50 Z"
          fill={isCompleted ? color : '#6B7280'}
        />
        {/* 脚趾细节 */}
        <circle cx="85" cy="55" r="3" fill={isCompleted ? color : '#6B7280'} />
        <circle cx="90" cy="58" r="2" fill={isCompleted ? color : '#6B7280'} />
        <circle cx="93" cy="62" r="2" fill={isCompleted ? color : '#6B7280'} />
        <circle cx="95" cy="66" r="1.5" fill={isCompleted ? color : '#6B7280'} />
      </g>
      
      {/* 完成状态的装饰光环 */}
      {isCompleted && (
        <g>
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke={color}
            strokeWidth="2"
            fill="none"
            opacity="0.3"
            strokeDasharray="4 4"
          />
          <circle
            cx="50"
            cy="50"
            r="50"
            stroke={color}
            strokeWidth="1"
            fill="none"
            opacity="0.2"
          />
        </g>
      )}
    </svg>
  );
};

export default FootprintIcon;
