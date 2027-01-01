import {
  getCategoryStatusIcon,
  getDownloadStatusDisplay,
} from '../util/StatusUtil';

const STATUSES = ['NONE', 'INTERIM', 'INTERMEDIATE', 'FINAL'];

describe('download status display', () => {
  it('gives every status its own label and color', () => {
    const displays = STATUSES.map(getDownloadStatusDisplay);

    expect(displays.map(({ label }) => label)).toEqual([
      'None',
      'Interim',
      'Intermediate',
      'Final',
    ]);
    expect(new Set(displays.map(({ color }) => color)).size).toBe(4);
  });

  it('matches the category icon when all racers share a status', () => {
    const icons = [
      getCategoryStatusIcon(3, 0, 0, 0),
      getCategoryStatusIcon(3, 3, 0, 0),
      getCategoryStatusIcon(3, 0, 3, 0),
      getCategoryStatusIcon(3, 0, 0, 3),
    ];

    expect(icons.map(({ backgroundColor }) => backgroundColor)).toEqual(
      STATUSES.map((status) => getDownloadStatusDisplay(status).color),
    );
  });
});
