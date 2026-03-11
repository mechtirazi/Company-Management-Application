import React from "react";
import styles from "./DashboardCard.module.css";

export const DashboardCard = ({
  title,
  icon,
  children,
  linkText,
  linkTo,
  linkColor = "primary",
  className = "",
}) => {
  return (
    <div className={`${styles.statCard} ${className}`}>
      {title && (
        <h3 className={styles.title}>
          {icon && <span>{icon}</span>}
          {title}
        </h3>
      )}

      {children}

      {linkText && linkTo && (
        <a
          href={linkTo}
          className={
            styles[
              `link${linkColor.charAt(0).toUpperCase() + linkColor.slice(1)}`
            ]
          }
        >
          {linkText}
        </a>
      )}
    </div>
  );
};
