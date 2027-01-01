import React, { useEffect, useState } from 'react';
import { validate as uuidValidate } from 'uuid';
import { CategoryWithStages } from 'interfaces/Database';
import { Alert, CircularProgress, List } from '@mui/material';
import axios from 'config/AxiosConfig';
import { LeaderboardColumns } from 'interfaces/ColumnDefinitions';
import { GridValueGetterParams } from '@mui/x-data-grid';
import getLoadErrorMessage from 'util/ErrorUtil';
import getFormattedTime from 'util/ResultsUtil';
import CategoryResult from './CategoryResult';

interface RaceLeaderboardProps {
  raceId: string;
  refreshKey: number;
}

function RaceLeaderboard({
  raceId,
  refreshKey,
}: RaceLeaderboardProps): React.JSX.Element {
  const [categoryList, setCategoryList] = useState<Array<CategoryWithStages>>(
    [],
  );
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!uuidValidate(raceId)) return undefined;

    let isStale = false;

    axios
      .get(`/categories/stages?raceId=${raceId}`)
      .then((res) => {
        if (isStale) return null;
        setCategoryList(res.data);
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

  const generateLeaderboardColumns = (category: CategoryWithStages) => {
    const columns = [...LeaderboardColumns];

    category.stageList.forEach((stage, i) => {
      columns.push({
        field: `stage${i}`,
        headerName: stage.label,
        flex: 1,
        maxWidth: 200,
        align: 'right',
        headerAlign: 'right',
        hideable: false,
        valueGetter: (params: GridValueGetterParams) => {
          const { resultsMap } = params.row;

          if (!resultsMap[stage.code]) return 'n/a';

          return getFormattedTime(resultsMap[stage.code]);
        },
      });
    });

    return columns;
  };

  return (
    <div>
      {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
      {!isLoaded && !errorMessage && uuidValidate(raceId) && (
        <CircularProgress size="2rem" />
      )}
      {categoryList.length !== 0 && (
        <List>
          {categoryList.map((category) => (
            <div key={category.id}>
              <CategoryResult
                raceId={raceId}
                category={category}
                columns={generateLeaderboardColumns(category)}
              />
            </div>
          ))}
        </List>
      )}
    </div>
  );
}

export default RaceLeaderboard;
