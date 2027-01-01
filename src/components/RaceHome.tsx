import React, { useEffect, useState } from 'react';
import { Refresh } from '@mui/icons-material';
import {
  Alert,
  Tab,
  Box,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  MenuItem,
} from '@mui/material';
import { LoadingButton, TabContext, TabList, TabPanel } from '@mui/lab';
import { ListState } from 'interfaces/State';
import axios from 'config/AxiosConfig';
import getLoadErrorMessage from 'util/ErrorUtil';
import {
  getListStateFromStorage,
  getTabStateFromStorage,
  setListStateInStorage,
  setTabStateInStorage,
} from 'services/LocalStorageService';
import RaceStatus from './RaceStatus';
import RaceLeaderboard from './RaceLeaderboard';

function RaceHome(): React.JSX.Element {
  const [tabState, setTabState] = useState(getTabStateFromStorage());
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [listState, setListState] = useState<ListState>(
    getListStateFromStorage(),
  );

  const getRaceList = async (): Promise<boolean> => {
    try {
      const res = await axios.get('/races');
      setListState((prev) => ({ ...prev, raceList: res.data }));
      setErrorMessage('');
      return true;
    } catch (err) {
      setErrorMessage(getLoadErrorMessage(err));
      return false;
    }
  };

  function handleRaceSelect(event: SelectChangeEvent) {
    const selectedRace = event.target.value;

    setListState((prev) => ({ ...prev, selectedRace }));
  }

  async function handleRefresh() {
    setIsRefreshing(true);

    // a new refreshKey tells the selected race's tabs to re-fetch their data
    if (await getRaceList()) setRefreshKey((prev) => prev + 1);

    setIsRefreshing(false);
  }

  useEffect(() => {
    setListStateInStorage(listState);
  }, [listState]);

  useEffect(() => {
    setTabStateInStorage(tabState);
  }, [tabState]);

  return (
    <div>
      <Box
        style={{
          display: 'flex',
          flexDirection: 'row',
        }}
      >
        <FormControl variant="filled" fullWidth>
          <InputLabel id="raceInputLabel">Select Race</InputLabel>
          <Select
            value={listState.selectedRace}
            onChange={(e) => {
              handleRaceSelect(e);
            }}
            onOpen={() => {
              getRaceList();
            }}
            labelId="raceInputLabel"
            label="Select Race"
            style={{
              height: '50px',
              width: '100%',
              backgroundColor: 'white',
            }}
          >
            {listState.raceList.map(({ id, name }) => (
              <MenuItem key={id} value={id}>
                {name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <LoadingButton
          variant="contained"
          onClick={() => {
            handleRefresh();
          }}
          startIcon={<Refresh />}
          loading={isRefreshing}
          style={{
            marginLeft: '10px',
          }}
        >
          Refresh
        </LoadingButton>
      </Box>
      {errorMessage && (
        <Alert severity="error" style={{ marginTop: '10px' }}>
          {errorMessage}
        </Alert>
      )}
      <TabContext value={tabState}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList
            onChange={(event, newValue) => {
              setTabState(newValue);
            }}
          >
            <Tab label="Status" value="status" />
            <Tab label="Leaderboard" value="leaderboard" />
          </TabList>
        </Box>
        <TabPanel value="status">
          <RaceStatus
            key={listState.selectedRace}
            raceId={listState.selectedRace}
            refreshKey={refreshKey}
          />
        </TabPanel>
        <TabPanel value="leaderboard">
          <RaceLeaderboard
            key={listState.selectedRace}
            raceId={listState.selectedRace}
            refreshKey={refreshKey}
          />
        </TabPanel>
      </TabContext>
    </div>
  );
}

export default RaceHome;
