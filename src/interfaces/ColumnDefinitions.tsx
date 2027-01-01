import { Box } from '@mui/material';
import {
  GridColDef,
  GridRenderCellParams,
  GridValueGetterParams,
} from '@mui/x-data-grid';
import DNF_TIMER_VALUE from 'util/Constants';
import getFormattedTime from 'util/ResultsUtil';
import { getDownloadStatusDisplay } from 'util/StatusUtil';

function renderDownloadStatus(params: GridRenderCellParams) {
  const { label, color } = getDownloadStatusDisplay(params.row.downloadStatus);

  return (
    <>
      <Box
        style={{
          height: '20px',
          width: '20px',
          borderRadius: '25%',
          marginRight: '8px',
          backgroundColor: color,
        }}
      />
      {label}
    </>
  );
}

export const CategoryStatusColumns: GridColDef[] = [
  {
    field: 'bibNumber',
    headerName: 'Bib #',
    width: 110,
    hideable: false,
    valueGetter: (params: GridValueGetterParams) =>
      params.row.racerInfo.bibNumber,
  },
  {
    field: 'racerName',
    headerName: 'Name',
    width: 200,
    hideable: false,
    valueGetter: (params: GridValueGetterParams) =>
      params.row.racerInfo.racerName,
  },
  {
    field: 'cardNumber',
    headerName: 'Si Card #',
    width: 125,
    hideable: false,
    valueGetter: (params: GridValueGetterParams) =>
      params.row.racerInfo.cardNumber,
  },
  {
    field: 'teamName',
    headerName: 'Team Name',
    width: 400,
    hideable: false,
    valueGetter: (params: GridValueGetterParams) =>
      params.row.racerInfo.teamName,
  },
  {
    field: 'checkedIn',
    headerName: 'Checked In',
    width: 150,
    hideable: false,
    renderCell: renderDownloadStatus,
    valueGetter: (params: GridValueGetterParams) => {
      return getDownloadStatusDisplay(params.row.downloadStatus).label;
    },
  },
];

export const RaceStatusColumns: GridColDef[] = [
  ...CategoryStatusColumns,
  {
    field: 'categoryName',
    headerName: 'Category',
    width: 300,
    hideable: false,
    valueGetter: (params: GridValueGetterParams) => {
      return params.row.racerInfo.categoryName;
    },
  },
];

export const LeaderboardColumns: GridColDef[] = [
  {
    field: 'place',
    headerName: 'Place',
    width: 75,
    hideable: false,
    sortable: false,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (index) => index.api.getAllRowIds().indexOf(index.id) + 1,
  },
  { field: 'bibNumber', headerName: 'Bib #', minWidth: 110 },
  { field: 'racerName', headerName: 'Name', minWidth: 200, hideable: false },
  { field: 'teamName', headerName: 'Team Name', minWidth: 200 },
  {
    field: 'totalTime',
    headerName: 'Total',
    minWidth: 100,
    hideable: false,
    valueGetter: (params: GridValueGetterParams) => {
      const { resultsMap } = params.row;

      if (resultsMap.total_time === DNF_TIMER_VALUE) return 'DNF';

      return getFormattedTime(resultsMap.total_time);
    },
  },
];
