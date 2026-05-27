import React, { useEffect, useState } from 'react';
import { validate as uuidValidate } from 'uuid';
import { CourseWithControls } from 'interfaces/Database';
import { List, Typography } from '@mui/material';
import CourseLiveStatus from './CourseLiveStatus';
import axios from 'config/AxiosConfig';

interface RaceOnCourseProps {
  raceId: string;
}

function RaceOnCourse({ raceId }: RaceOnCourseProps): React.JSX.Element {
  const [courseList, setCourseList] = useState<Array<CourseWithControls>>(
    [],
  );
  const [hasTelemetry, setHasTelemetry] = useState<boolean>(false);

  useEffect(() => {
    const getCourseList = () => {
      axios
        .get(`/courses?raceId=${raceId}`)
        .then((res) => {
          setCourseList(res.data);
          return res;
        })
        .catch((err) => {
          throw err;
        });
      
      axios
        .get(`/races/telemetry?raceId=${raceId}`)
        .then((res) => {
          setHasTelemetry(res.data);

          return res;
        })
        .catch((err) => {
          throw err;
        });
    };

    if (uuidValidate(raceId)) {
      getCourseList();
    }
  }, [raceId]);

  return (
    <div>
      {courseList.length !== 0 && hasTelemetry && (
        <List>
          {courseList.map((course) => (
            <div key={course.id}>
              <CourseLiveStatus
                raceId={raceId}
                course={course}
              />
            </div>
          ))}
        </List>
      )}
      {!hasTelemetry &&
        <Typography>No telemetry device found for this race!</Typography>
      }
    </div>
  );
}

export default RaceOnCourse;