import { isAxiosError } from 'axios';

const getLoadErrorMessage = (err: unknown): string => {
  if (isAxiosError(err) && err.response) {
    return `The backend couldn't load data from SiTiming (error ${err.response.status}). Check that SQL Server is running, then press Refresh.`;
  }

  return "Can't reach the backend. It may still be starting, so wait a few seconds and press Refresh.";
};

export default getLoadErrorMessage;
