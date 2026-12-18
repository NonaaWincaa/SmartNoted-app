import React from 'react';
import styles from './Button.module.css';

/**
 * Global 3D Button Component
 * variants: 'primary', 'secondary', 'accent', 'danger'
 */
const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  ...props 
}) => {
  const buttonClass = `${styles.btn} ${styles[variant]} ${styles[size]} ${className}`;

  return (
    <button
      type={type}
      className={buttonClass}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      <span className={styles.content}>
        {children}
      </span>
    </button>
  );
};

export default Button;
