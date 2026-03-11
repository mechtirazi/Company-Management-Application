import { createContext } from 'react';

export const ManagerContext = createContext({
  team: [],
  sentTasks: [],
  receivedTasks: [],
  notifications: [],
  loading: true,
  error: '',
  managerDept: '',
  statusLoading: {},
  changeTaskStatus: () => {},
  refreshData: () => {},
});