import React, { useEffect, useState } from 'react';
import { ExpandMoreSharp } from '@mui/icons-material';
import {
  Alert,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Divider,
  List,
  Typography,
  Box,
  Chip,
  CircularProgress,
} from '@mui/material';
import { RaceStatusColumns } from 'interfaces/ColumnDefinitions';
import { validate as uuidValidate } from 'uuid';
import { CategoryWithStatus, RaceInfo, RacerStatus } from 'interfaces/Database';
import {
  getCategoryStatusIcon,
  getCategoryStatusString,
} from 'util/StatusUtil';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'config/AxiosConfig';
import getLoadErrorMessage from 'util/ErrorUtil';
import CategoryStatus from './CategoryStatus';

interface RaceStatusProps {
  raceId: string;
  refreshKey: number;
}

function RaceStatus({
  raceId,
  refreshKey,
}: RaceStatusProps): React.JSX.Element {
  const [racerList, setRacerList] = useState<Array<RacerStatus>>([]);
  const [categoryList, setCategoryList] = useState<Array<CategoryWithStatus>>(
    [],
  );
  const [raceInfo, setRaceInfo] = useState<RaceInfo>({
    id: '',
    totalRacers: 0,
    interimDownloads: 0,
    intermediateDownloads: 0,
    finalDownloads: 0,
  });
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!uuidValidate(raceId)) return undefined;

    let isStale = false;

    Promise.all([
      axios.get(`/racers/status?raceId=${raceId}`),
      axios.get(`/categories?raceId=${raceId}`),
      axios.get(`/races/info?raceId=${raceId}`),
    ])
      .then(([racers, categories, info]) => {
        if (isStale) return null;
        setRacerList(racers.data);
        setCategoryList(categories.data);
        setRaceInfo(info.data);
        setIsLoaded(true);
        setErrorMessage('');
        return null;
      })
      .catch((err) => {
        if (!isStale) setErrorMessage(getLoadErrorMessage(err));
      });

    return () => {
      isStale = true;
    };
  }, [raceId, refreshKey]);

  return (
    <div>
      {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
      {!isLoaded && !errorMessage && uuidValidate(raceId) && (
        <CircularProgress size="2rem" />
      )}
      {categoryList.length !== 0 && (
        <List>
          <Accordion
            key={raceId}
            disableGutters
            square
            slotProps={{ transition: { unmountOnExit: true } }}
          >
            <AccordionSummary expandIcon={<ExpandMoreSharp />}>
              <Box
                style={getCategoryStatusIcon(
                  raceInfo.totalRacers,
                  raceInfo.interimDownloads,
                  raceInfo.intermediateDownloads,
                  raceInfo.finalDownloads,
                )}
              />
              <Typography>All Racers</Typography>
              <Chip
                variant="outlined"
                label={getCategoryStatusString(
                  raceInfo.totalRacers,
                  raceInfo.interimDownloads,
                  raceInfo.intermediateDownloads,
                  raceInfo.finalDownloads,
                )}
                style={{
                  height: '25px',
                  marginLeft: '10px',
                  cursor: 'pointer',
                }}
              />
            </AccordionSummary>
            <AccordionDetails>
              <DataGrid
                density="compact"
                disableRowSelectionOnClick
                autoHeight
                initialState={{
                  pagination: { paginationModel: { pageSize: 15 } },
                }}
                pageSizeOptions={[15, 25, 50]}
                rows={racerList}
                columns={RaceStatusColumns}
              />
            </AccordionDetails>
          </Accordion>
          <Divider />
          {categoryList.map((category) => (
            <div key={category.id}>
              <CategoryStatus raceId={raceId} category={category} />
            </div>
          ))}
        </List>
      )}
    </div>
  );
}

export default RaceStatus;
