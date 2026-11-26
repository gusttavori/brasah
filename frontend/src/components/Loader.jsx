import React from "react";
import styles from "./Loader.module.css";

const Loader = ({ fullScreen = true, message = "Carregando conteúdo..." }) => {
  return (
    <div
      className={fullScreen ? styles.fullScreenWrapper : styles.inlineWrapper}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className={styles.spinner} aria-hidden="true"></div>
      <span className="sr-only">{message}</span>
    </div>
  );
};

export default Loader;