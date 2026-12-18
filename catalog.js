// 공개 데모용 합성 데이터. 카탈로그 레코드는 PRC별로 구성합니다.
const processModels = {
  ETCH: { Kiyo: ['ETC-101','ETC-102','ETC-103'], Flex: ['ETC-201','ETC-202'], Tactras: ['ETC-301','ETC-302'] },
  CVD: { Vector: ['CVD-101','CVD-102'], Producer: ['CVD-201','CVD-202'] },
  PVD: { Endura: ['PVD-101','PVD-102'], Sigma: ['PVD-201','PVD-202'] },
  ALD: { Pulsar: ['ALD-101','ALD-102'], Synergy: ['ALD-201','ALD-202'] },
  CLEAN: { Spin: ['CLN-101','CLN-102'] }
};
const catalog = Object.entries(processModels).map(([PRC, models]) => ({
  PRC, models,
  chambers: Object.values(models).flat().flatMap((eqp,i) =>
    ['PM1_A','PM1_B','PM2_A','PM2_B','PM3_A','PM3_B'].slice(0, i%2 ? 4 : 6).map((ch,j) => ({
      eqp, ch, sample: (i+1)*36+9*j+48,
      sensors: ['Chamber Pressure','RF Forward Power','RF Reflected Power','ESC Temperature',
        'Gas Flow Rate','Throttle Position','He Backside Pressure','DC Bias','Source Current',
        PRC === 'ETCH' ? 'Etch Rate' : 'Process Time'],
      erdsensors: ['Endpoint Intensity','Peak Wavelength','Signal Ratio','Baseline','Peak Height','Endpoint Time']
    })))
}));

