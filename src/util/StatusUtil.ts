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
    return { ...baseStyle, backgroundColor: 'rgb(0, 200, 0)' };
  }

  if (intermediateDownloads === totalRacers || interimDownloads === totalRacers) {
    return { ...baseStyle, backgroundColor: 'rgb(0, 0, 200)' };
  }

  if (intermediateDownloads === 0 && interimDownloads === 0 && finalDownloads === 0) {
    return { ...baseStyle, backgroundColor: 'rgb(200, 0, 0)' };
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
