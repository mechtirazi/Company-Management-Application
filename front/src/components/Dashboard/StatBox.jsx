import styles from "../../styles/Dashboard.module.css";

export default function StatBox({ value, label, color }) {
  return (
    <div className={styles.statBox}>
      <div className={styles.statValue} style={{ color }}>
        {value}
      </div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}
