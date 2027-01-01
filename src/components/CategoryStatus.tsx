import React, { useEffect, useState } from 'react';
import { CategoryWithStatus, RacerStatus } from 'interfaces/Database';
import { DataGrid } from '@mui/x-data-grid';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  CircularProgress,
  Divider,
  Typography,
} from '@mui/material';
import { ExpandMoreSharp } from '@mui/icons-material';
import { CategoryStatusColumns } from 'interfaces/ColumnDefinitions';
import { getCategoryStatusIcon, getCategoryStatusString } from 'util/StatusUtil';
import axios from 'config/AxiosConfig';

interface CategoryDetailProps {
  raceId: string;
  category: CategoryWithStatus;
}

function CategoryStatus({
  raceId,
  category,
}: CategoryDetailProps): React.JSX.Element {
  const [categoryStatus, setCategoryStatus] = useState<CategoryWithStatus>({
    id: '',
    name: '',
    totalRacers: 0,
    interimDownloads: 0,
    intermediateDownloads: 0,
    finalDownloads: 0
  });
  const [racerList, setRacerList] = useState<Array<RacerStatus>>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    let isStale = false;
    const query = `raceId=${raceId}&categoryId=${category.id}`;

    Promise.all([
      axios.get(`/racers/status?${query}`),
      axios.get(`/categories/status?${query}`),
    ])
      .then(([racers, status]) => {
        if (isStale) return null;
        setRacerList(racers.data);
        setCategoryStatus(status.data);
        setIsLoaded(true);
        setHasError(false);
        return null;
      })
      .catch(() => {
        if (!isStale) setHasError(true);
      });

    return () => {
      isStale = true;
    };
  }, [raceId, category]);

  return (
    <div>
      {/* TODO: accordion stays open when clicked before being disabled */}
      <Accordion
        disableGutters
        square
        slotProps={{ transition: { unmountOnExit: true } }}
        disabled={isLoaded && racerList.length === 0}
      >
        <AccordionSummary
          expandIcon={
            isLoaded || hasError ? (
              <ExpandMoreSharp />
            ) : (
              <CircularProgress size="1.5rem" />
            )
          }
        >
          <Box
            style={getCategoryStatusIcon(
              categoryStatus.totalRacers,
              categoryStatus.interimDownloads,
              categoryStatus.intermediateDownloads,
              categoryStatus.finalDownloads
            )}
          />
          <Typography>{category.name}</Typography>
          {isLoaded && (
            <Chip
              variant="outlined"
              label={getCategoryStatusString(
                categoryStatus.totalRacers,
                categoryStatus.interimDownloads,
                categoryStatus.intermediateDownloads,
                categoryStatus.finalDownloads
              )}
              style={{
                height: '25px',
                marginLeft: '10px',
              }}
            />
          )}
          {hasError && (
            <Chip
              color="error"
              label={isLoaded ? "Couldn't refresh" : "Couldn't load"}
              style={{
                height: '25px',
                marginLeft: '10px',
              }}
            />
          )}
        </AccordionSummary>
        <AccordionDetails>
          {!isLoaded && !hasError && <CircularProgress size="2rem" />}
          {!isLoaded && hasError && (
            <Typography>
              This category couldn&apos;t be loaded. Press Refresh to try again.
            </Typography>
          )}
          {isLoaded && (
            <DataGrid
              density="compact"
              disableRowSelectionOnClick
              autoHeight
              initialState={{
                pagination: { paginationModel: { pageSize: 15 } },
              }}
              pageSizeOptions={[15, 25, 50]}
              rows={racerList}
              columns={CategoryStatusColumns}
            />
          )}
        </AccordionDetails>
      </Accordion>
      <Divider />
    </div>
  );
}

export default CategoryStatus;
