import styles from './Card.module.css';

const Card = ({ children, className = '', hoverable = false, padding = 'md', ref }) => {
  return (
    <div ref={ref} className={`${styles.card} ${hoverable ? styles.hoverable : ''} ${styles[padding]} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
