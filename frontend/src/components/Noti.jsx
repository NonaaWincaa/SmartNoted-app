import React from 'react';

/**
 * Noti Mascot - The student character for Smart Noted.
 * Expressions: 'senang', 'semangat', 'bingung', 'tidur'
 */
const Noti = ({ expression = 'senang', size = 120, className = '' }) => {
  const getExpression = () => {
    switch (expression) {
      case 'semangat':
        return (
          <g id="eyes-semangat">
            <path d="M40 45L50 35L60 45" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M70 45L80 35L90 45" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'bingung':
        return (
          <g id="eyes-bingung">
            <circle cx="50" cy="45" r="4" fill="currentColor" />
            <circle cx="80" cy="45" r="4" fill="currentColor" />
            <path d="M60 65Q65 60 70 65" stroke="currentColor" strokeWidth="2" fill="none" />
          </g>
        );
      case 'tidur':
        return (
          <g id="eyes-tidur">
            <path d="M40 45Q50 45 60 45" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M70 45Q80 45 90 45" stroke="currentColor" strokeWidth="2" fill="none" />
            <text x="95" y="35" fontSize="12" fill="currentColor">Zzz</text>
          </g>
        );
      case 'senang':
      default:
        return (
          <g id="eyes-senang">
            <circle cx="50" cy="45" r="5" fill="currentColor" />
            <circle cx="80" cy="45" r="5" fill="currentColor" />
            <path d="M50 65Q65 75 80 65" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 130 130" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`Maskot Noti berekspresi ${expression}`}
    >
      {/* Face/Head Shape */}
      <circle cx="65" cy="65" r="60" fill="#E3EBFF" stroke="#1D4ED8" strokeWidth="2" />
      
      {/* Glasses (Fixed style for all expressions) */}
      <rect x="35" y="38" width="28" height="20" rx="4" stroke="#0F1E5C" strokeWidth="3" />
      <rect x="67" y="38" width="28" height="20" rx="4" stroke="#0F1E5C" strokeWidth="3" />
      <path d="M63 48H67" stroke="#0F1E5C" strokeWidth="3" />
      
      {/* Dynamic Expression */}
      <g className="noti-expression" color="#0F1E5C">
        {getExpression()}
      </g>

      {/* Hair Detail */}
      <path d="M50 10Q65 0 80 10" stroke="#1D4ED8" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export default Noti;
