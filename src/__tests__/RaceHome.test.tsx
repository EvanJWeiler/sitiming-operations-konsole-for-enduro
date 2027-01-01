import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AxiosError, AxiosResponse } from 'axios';
import axios from 'config/AxiosConfig';
import RaceHome from 'components/RaceHome';

jest.mock('config/AxiosConfig', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const mockGet = axios.get as jest.Mock;
const raceId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const counts = {
  totalRacers: 1,
  interimDownloads: 0,
  intermediateDownloads: 0,
  finalDownloads: 1,
};

const respond = (url: string) => {
  const path = url.split('?')[0];
  const data: Record<string, unknown> = {
    '/races': [{ id: raceId, name: 'Sample Race' }],
    '/races/info': { id: raceId, ...counts },
    '/categories': [{ id: 'c1', name: 'Sample Category' }],
    '/categories/status': { id: 'c1', name: 'Sample Category', ...counts },
  };

  return Promise.resolve({ data: data[path] ?? [] });
};

const unreachable = () => Promise.reject(new AxiosError('Network Error'));
const serverError = () =>
  Promise.reject(
    new AxiosError('failed', undefined, undefined, undefined, {
      status: 500,
    } as AxiosResponse),
  );

const refreshButton = () => screen.getByRole('button', { name: /refresh/i });

describe('RaceHome', () => {
  beforeEach(() => {
    window.sessionStorage.setItem(
      'listState',
      JSON.stringify({
        raceList: [{ id: raceId, name: 'Sample Race' }],
        selectedRace: raceId,
      }),
    );
    mockGet.mockReset().mockImplementation(respond);
  });

  it('keeps the race and its data when a refresh fails, then recovers', async () => {
    render(<RaceHome />);
    expect(await screen.findByText('Sample Category')).toBeInTheDocument();

    mockGet.mockImplementation(unreachable);
    fireEvent.click(refreshButton());

    expect(await screen.findByText(/can't reach the backend/i)).toBeVisible();
    await waitFor(() => expect(refreshButton()).toBeEnabled());
    expect(screen.getByText('Sample Race')).toBeInTheDocument();
    expect(screen.getByText('Sample Category')).toBeInTheDocument();

    mockGet.mockReset().mockImplementation(respond);
    fireEvent.click(refreshButton());

    await waitFor(() =>
      expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(mockGet).toHaveBeenCalledWith(
        `/categories/status?raceId=${raceId}&categoryId=c1`,
      ),
    );
  });

  it('points to SQL Server when the backend returns an error', async () => {
    mockGet.mockImplementation(serverError);
    render(<RaceHome />);

    expect(await screen.findByText(/SQL Server is running/)).toBeVisible();
  });

  it('marks only the category that failed to load', async () => {
    mockGet.mockImplementation((url: string) =>
      url.startsWith('/categories/status') ? serverError() : respond(url),
    );
    render(<RaceHome />);

    expect(await screen.findByText("Couldn't load")).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
