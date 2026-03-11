import React, { useContext } from "react";
import { AuthContext } from "../../context/auth/AuthContext";
import useLogs from "../../hooks/useLogs";
import LogsFilter from "../../components/LogsFilter";
import LogsTable from "../../components/LogsTable";
import LogsPagination from "../../components/LogsPagination";
import MainLayout from "../../layouts/MainLayout/MainLayout";
import styles from "./Logs.module.css";
import { useSettings } from "../../context/SettingsContext";

// ✅ Add translation import
import TRANSLATIONS from "../../utils/translations";

const Logs = () => {
  const { token } = useContext(AuthContext);
  const {
    loading,
    error,
    filterUser,
    setFilterUser,
    filterAction,
    setFilterAction,
    page,
    setPage,
    totalPages,
    paginatedLogs,
    filteredLogs,
    expandedIdx,
    setExpandedIdx,
  } = useLogs(token);

  // ✅ Get selected language (from localStorage / context)
  // If you have SettingsContext use it. If not, fallback safely.
  const { settings, setSettings } = useSettings();


  // ✅ Translation alias
 const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;


  return (
    <MainLayout>
      <div className={styles.container}>
        <h2 className={styles.title}>{t.activityLogs}</h2>

        <LogsFilter
          filterUser={filterUser}
          setFilterUser={(val) => {
            setFilterUser(val);
            setPage(1);
          }}
          filterAction={filterAction}
          setFilterAction={(val) => {
            setFilterAction(val);
            setPage(1);
          }}
        />

        <div className={styles.tableWrapper}>
          <LogsTable
            paginatedLogs={paginatedLogs}
            expandedIdx={expandedIdx}
            setExpandedIdx={setExpandedIdx}
            loading={loading}
            error={error}
          />
        </div>

        {filteredLogs.length > 0 && (
          <LogsPagination
            page={page}
            totalPages={totalPages}
            setPage={setPage}
          />
        )}

        {filteredLogs.length === 0 && !loading && (
          <p className={styles.empty}>{t.noLogs}</p>
        )}
      </div>
    </MainLayout>
  );
};

export default Logs;
