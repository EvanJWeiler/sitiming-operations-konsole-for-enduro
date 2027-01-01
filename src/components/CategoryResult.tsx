import React, { useEffect, useState } from 'react';
import { CategoryWithStages, RacerResult } from 'interfaces/Database';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Chip,
  CircularProgress,
  Divider,
  Typography,
} from '@mui/material';
import { ExpandMoreSharp } from '@mui/icons-material';
import axios from 'config/AxiosConfig';

interface CategoryDetailProps {
  raceId: string;
  category: CategoryWithStages;
  columns: GridColDef[];
}

function CategoryResult({
  raceId,
  category,
  columns,
}: CategoryDetailProps): React.JSX.Element {
  const [racerList, setRacerList] = useState<Array<RacerResult>>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    let isStale = false;

    axios
      .get(`/racers/results?raceId=${raceId}&categoryId=${category.id}`)
      .then((res) => {
        if (isStale) return null;
        setRacerList(res.data);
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
          <Typography>{category.name}</Typography>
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
              columns={columns}
            />
          )}
        </AccordionDetails>
      </Accordion>
      <Divider />
    </div>
  );
}

export default CategoryResult;
