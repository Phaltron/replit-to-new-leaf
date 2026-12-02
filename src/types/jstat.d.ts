declare module 'jstat' {
  const statistics: { jStat: { studentt: { cdf: (x: number, df: number) => number } } };
  export default statistics;
}