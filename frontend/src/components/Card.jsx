import React from 'react';
import styles from './Card.module.css';

const Card = ({ children, className = '', hoverable = false, padding = 'md' }) => {
  return (
    <div className={`${styles.card} ${hoverable ? styles.hoverable : ''} ${styles[padding]} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
