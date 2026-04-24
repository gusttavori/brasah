import React from 'react';
import styles from './Loader.module.css';

const Loader = ({ fullScreen = true }) => {
  return (
    <div className={fullScreen ? styles.fullScreenWrapper : styles.inlineWrapper}>
      <div className={styles.spinner}></div>
    </div>
  );
};

export default Loader;
