const STATUS_COLORS = {
  none: 'rgb(200, 0, 0)',
  interim: 'rgb(255, 140, 0)',
  intermediate: 'rgb(0, 0, 200)',
  final: 'rgb(0, 200, 0)',
};

export const getDownloadStatusDisplay = (downloadStatus: string) => {
  switch (downloadStatus) {
    case 'FINAL':
      return { label: 'Final', color: STATUS_COLORS.final };
    case 'INTERMEDIATE':
      return { label: 'Intermediate', color: STATUS_COLORS.intermediate };
    case 'INTERIM':
      return { label: 'Interim', color: STATUS_COLORS.interim };
    default:
      return { label: 'None', color: STATUS_COLORS.none };
  }
};

export const getCategoryStatusIcon = (
  totalRacers: number,
  interimDownloads: number,
  intermediateDownloads: number,
  finalDownloads: number
) => {
  const baseStyle = {
    height: '25px',
    width: '25px',
    borderRadius: '25%',
    marginRight: '10px',
  };

  if (totalRacers === 0) {
    return { ...baseStyle, backgroundColor: 'rgb(150, 150, 150)' };
  }

  if (finalDownloads === totalRacers) {
    return { ...baseStyle, backgroundColor: STATUS_COLORS.final };
  }

  if (intermediateDownloads === totalRacers) {
    return { ...baseStyle, backgroundColor: STATUS_COLORS.intermediate };
  }

  if (interimDownloads === totalRacers) {
    return { ...baseStyle, backgroundColor: STATUS_COLORS.interim };
  }

  if (intermediateDownloads === 0 && interimDownloads === 0 && finalDownloads === 0) {
    return { ...baseStyle, backgroundColor: STATUS_COLORS.none };
  }

  return { ...baseStyle, backgroundColor: 'rgb(220, 220, 0)' };
};

export const getCategoryStatusString = (
  totalRacers: number,
  interimDownloads: number,
  intermediateDownloads: number,
  finalDownloads: number
) => {
  if (totalRacers === 0) {
    return 'N/A';
  }

  let statusString = `${finalDownloads}/${totalRacers}`;
  let addParen = false;

  if (totalRacers - finalDownloads > 0) {
    statusString += ` (${totalRacers - finalDownloads} outstanding`;
    addParen = true;
  }
  if (interimDownloads > 0) {
    statusString += `, ${interimDownloads} interim`;
    addParen = true;
  }
  if (intermediateDownloads > 0) {
    statusString += `, ${intermediateDownloads} intermediate`;
    addParen = true;
  }

  if (addParen) statusString += ')';

  return statusString;
};
