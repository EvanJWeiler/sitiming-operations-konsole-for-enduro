import React, { useEffect, useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, CircularProgress, Divider, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { CourseStationStatus, CourseWithControls, RacerCourseStatus } from 'interfaces/Database';
import axios from 'config/AxiosConfig';
import { ExpandMoreSharp } from '@mui/icons-material';

interface CourseLiveStatusProps {
  raceId: string;
  course: CourseWithControls;
}

function CourseLiveStatus({
  raceId,
  course,
}: CourseLiveStatusProps): React.JSX.Element {
  const [racerPunchList, setRacerPunchList] = useState<Array<RacerCourseStatus>>([]);
  const [totalRacers, setTotalRacers] = useState<number>(-1);
  const [courseStationStatusList, setCourseStationStatusList] = useState<Array<CourseStationStatus>>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    const getCourseData = () => {
      axios
        .get(`/punches/course?raceId=${raceId}&courseId=${course.id}`)
        .then((res) => {
          console.log(res.data);
          setCourseStationStatusList(res.data);
          setIsLoaded(true);
  
          return res;
        })
        .catch((err) => {
          throw err;
        });

      axios
        .get(`/courses/totalracers?raceId=${raceId}&courseId=${course.id}`)
        .then((res) => {
          setTotalRacers(res.data);
          
          return res;
        })
        .catch((err) => {
          throw err;
        });

      // axios
      //   .get(`/punches/racers?raceId=${raceId}&courseId=${course.id}`)
      //   .then((res) => {
      //     setRacerList(res.data)

      //     setIsLoaded(true);
      //     return res;
      //   })
      //   .catch((err) => {
      //     throw err;
      //   });
    };

    getCourseData();
  }, [raceId, course]);

  return (
    <div>
      <Accordion
        disableGutters
        square
        slotProps={{ transition: { unmountOnExit: true } }}
        disabled={!isLoaded || courseStationStatusList.filter(cssl => cssl.racersVisited > 0).length <= 0}
      >
        <AccordionSummary
          expandIcon={
            isLoaded ? <ExpandMoreSharp /> : <CircularProgress size="1.5rem" />
          }
        >
          <Typography>{course.name}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: '10%' }}>Control Code</TableCell>
                  <TableCell sx={{ width: '15%' }}>Name</TableCell>
                  <TableCell sx={{ width: '75%' }}>Racers Visited</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {courseStationStatusList.map((courseStationStatus) => (
                  <TableRow
                    key={courseStationStatus.id}
                  >
                    <TableCell>{courseStationStatus.controlCode}</TableCell>
                    <TableCell>{courseStationStatus.stationName}</TableCell>
                    <TableCell>{courseStationStatus.racersVisited} / {totalRacers}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {courseStationStatusList.length !== 0 && (
            <div>

            </div>
          )}
        </AccordionDetails>
      </Accordion>
      <Divider />
    </div>
  )
}

export default CourseLiveStatus