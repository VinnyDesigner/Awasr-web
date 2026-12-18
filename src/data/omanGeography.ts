import { GovernorateSummary, WilayatLocation } from '../types/gis';

export const OMAN_CENTER: [number, number] = [21.95, 57.15];
export const OMAN_DEFAULT_ZOOM = 6;
export const MUSCAT_METRO_CENTER: [number, number] = [23.615, 58.37];

export const GOVERNORATES: GovernorateSummary[] = [
  {
    id: 'GOV-MCT',
    name: 'Muscat',
    arabicName: 'مسقط',
    capital: 'Muscat',
    center: [23.595, 58.385],
    zoom: 11,
    wilayats: ['Muscat', 'Muttrah', 'Bawshar', 'Seeb', 'Al Amerat', 'Qurayyat'],
    boundsPolygon: [
      [23.72, 58.08],
      [23.68, 58.62],
      [23.22, 58.97],
      [23.16, 58.65],
      [23.42, 58.12],
    ],
    backboneKm: 210,
    accessFiberKm: 1240,
    totalFiberKm: 1450,
    pops: 14,
    olts: 42,
    fdhs: 235,
    naps: 1740,
    premisesPassed: 68400,
    serviceablePremises: 54600,
    connectedPremises: 43200,
    activeProjects: 6,
    openFieldAssignments: 12,
    completedFieldAssignments: 98,
    dataQualityScore: 98.9,
  },
  {
    id: 'GOV-ABN',
    name: 'Al Batinah North',
    arabicName: 'شمال الباطنة',
    capital: 'Sohar',
    center: [24.342, 56.7299],
    zoom: 10,
    wilayats: ['Sohar', 'Suwayq', 'Saham', 'Al Khaburah', 'Shinas', 'Liwa'],
    boundsPolygon: [
      [24.95, 56.38],
      [24.78, 56.62],
      [23.82, 57.42],
      [23.72, 57.05],
      [24.35, 56.25],
    ],
    backboneKm: 165,
    accessFiberKm: 540,
    totalFiberKm: 705,
    pops: 8,
    olts: 22,
    fdhs: 124,
    naps: 890,
    premisesPassed: 34200,
    serviceablePremises: 26400,
    connectedPremises: 19800,
    activeProjects: 4,
    openFieldAssignments: 8,
    completedFieldAssignments: 56,
    dataQualityScore: 98.4,
  },
  {
    id: 'GOV-ABS',
    name: 'Al Batinah South',
    arabicName: 'جنوب الباطنة',
    capital: 'Rustaq',
    center: [23.56, 57.64],
    zoom: 10,
    wilayats: ['Rustaq', 'Barka', 'Al Musanaah', 'Nakhal', 'Wadi Al Maawil', 'Al Awabi'],
    boundsPolygon: [
      [23.82, 57.42],
      [23.72, 58.08],
      [23.18, 57.86],
      [23.15, 57.15],
      [23.58, 57.12],
    ],
    backboneKm: 115,
    accessFiberKm: 360,
    totalFiberKm: 475,
    pops: 5,
    olts: 14,
    fdhs: 78,
    naps: 560,
    premisesPassed: 21600,
    serviceablePremises: 16400,
    connectedPremises: 12300,
    activeProjects: 3,
    openFieldAssignments: 6,
    completedFieldAssignments: 42,
    dataQualityScore: 98.1,
  },
  {
    id: 'GOV-DHO',
    name: 'Dhofar',
    arabicName: 'ظفار',
    capital: 'Salalah',
    center: [17.04, 54.12],
    zoom: 10,
    wilayats: ['Salalah', 'Taqah', 'Mirbat', 'Thumrait', 'Rakhyut', 'Dhalkut', 'Al Mazyunah', 'Sadah', 'Shaleem'],
    boundsPolygon: [
      [17.65, 53.35],
      [17.52, 55.12],
      [16.82, 54.85],
      [16.72, 53.55],
    ],
    backboneKm: 180,
    accessFiberKm: 340,
    totalFiberKm: 520,
    pops: 6,
    olts: 16,
    fdhs: 82,
    naps: 580,
    premisesPassed: 22400,
    serviceablePremises: 17100,
    connectedPremises: 13100,
    activeProjects: 3,
    openFieldAssignments: 6,
    completedFieldAssignments: 38,
    dataQualityScore: 98.0,
  },
  {
    id: 'GOV-DAK',
    name: 'Ad Dakhiliyah',
    arabicName: 'الداخلية',
    capital: 'Nizwa',
    center: [22.9333, 57.5333],
    zoom: 10,
    wilayats: ['Nizwa', 'Bahla', 'Samail', 'Izki', 'Bidbid', 'Adam', 'Al Hamra', 'Manah', 'Jebel Akhdar'],
    boundsPolygon: [
      [23.38, 57.15],
      [23.42, 58.05],
      [22.35, 57.88],
      [22.28, 56.95],
    ],
    backboneKm: 135,
    accessFiberKm: 240,
    totalFiberKm: 375,
    pops: 5,
    olts: 11,
    fdhs: 56,
    naps: 390,
    premisesPassed: 14800,
    serviceablePremises: 11100,
    connectedPremises: 8200,
    activeProjects: 2,
    openFieldAssignments: 5,
    completedFieldAssignments: 26,
    dataQualityScore: 97.9,
  },
  {
    id: 'GOV-SHS',
    name: 'Ash Sharqiyah South',
    arabicName: 'جنوب الشرقية',
    capital: 'Sur',
    center: [22.5667, 59.5289],
    zoom: 10,
    wilayats: ['Sur', 'Jalan Bani Bu Ali', 'Jalan Bani Bu Hasan', 'Al Kamil Wal Wafi', 'Masirah'],
    boundsPolygon: [
      [22.95, 59.05],
      [22.62, 59.82],
      [21.65, 59.45],
      [21.85, 58.85],
    ],
    backboneKm: 85,
    accessFiberKm: 140,
    totalFiberKm: 225,
    pops: 3,
    olts: 6,
    fdhs: 32,
    naps: 220,
    premisesPassed: 8400,
    serviceablePremises: 6200,
    connectedPremises: 4550,
    activeProjects: 2,
    openFieldAssignments: 3,
    completedFieldAssignments: 16,
    dataQualityScore: 97.7,
  },
  {
    id: 'GOV-SHN',
    name: 'Ash Sharqiyah North',
    arabicName: 'شمال الشرقية',
    capital: 'Ibra',
    center: [22.6905, 58.5306],
    zoom: 10,
    wilayats: ['Ibra', 'Al-Mudhaibi', 'Bidiya', 'Sinaw', 'Dema Wa Thaieen', 'Al-Qabil', 'Wadi Bani Khaled'],
    boundsPolygon: [
      [23.22, 58.15],
      [23.15, 59.02],
      [22.15, 58.92],
      [22.25, 58.05],
    ],
    backboneKm: 75,
    accessFiberKm: 110,
    totalFiberKm: 185,
    pops: 2,
    olts: 5,
    fdhs: 24,
    naps: 165,
    premisesPassed: 6200,
    serviceablePremises: 4500,
    connectedPremises: 3200,
    activeProjects: 1,
    openFieldAssignments: 2,
    completedFieldAssignments: 12,
    dataQualityScore: 97.6,
  },
  {
    id: 'GOV-DHA',
    name: 'Ad Dhahirah',
    arabicName: 'الظاهرة',
    capital: 'Ibri',
    center: [23.2257, 56.5157],
    zoom: 10,
    wilayats: ['Ibri', 'Yanqul', 'Dhank'],
    boundsPolygon: [
      [23.82, 55.95],
      [23.75, 56.92],
      [22.68, 56.85],
      [22.75, 55.85],
    ],
    backboneKm: 65,
    accessFiberKm: 80,
    totalFiberKm: 145,
    pops: 2,
    olts: 4,
    fdhs: 20,
    naps: 130,
    premisesPassed: 4600,
    serviceablePremises: 3100,
    connectedPremises: 2100,
    activeProjects: 1,
    openFieldAssignments: 2,
    completedFieldAssignments: 9,
    dataQualityScore: 97.5,
  },
  {
    id: 'GOV-BUR',
    name: 'Al Buraimi',
    arabicName: 'البريمي',
    capital: 'Al Buraimi',
    center: [24.2558, 55.8025],
    zoom: 10,
    wilayats: ['Al Buraimi', 'Mahdah', 'Sunaynah'],
    boundsPolygon: [
      [24.68, 55.65],
      [24.65, 56.25],
      [23.85, 56.15],
      [23.88, 55.55],
    ],
    backboneKm: 35,
    accessFiberKm: 55,
    totalFiberKm: 90,
    pops: 1,
    olts: 3,
    fdhs: 14,
    naps: 95,
    premisesPassed: 3100,
    serviceablePremises: 1900,
    connectedPremises: 1250,
    activeProjects: 1,
    openFieldAssignments: 2,
    completedFieldAssignments: 7,
    dataQualityScore: 97.8,
  },
  {
    id: 'GOV-WUS',
    name: 'Al Wusta',
    arabicName: 'الوسطى',
    capital: 'Haima',
    center: [19.75, 56.95],
    zoom: 8,
    wilayats: ['Haima', 'Duqm', 'Mahout', 'Al Jazer'],
    boundsPolygon: [
      [21.15, 56.15],
      [20.45, 57.95],
      [18.65, 57.55],
      [19.15, 55.65],
    ],
    backboneKm: 35,
    accessFiberKm: 30,
    totalFiberKm: 65,
    pops: 1,
    olts: 2,
    fdhs: 9,
    naps: 50,
    premisesPassed: 1600,
    serviceablePremises: 900,
    connectedPremises: 550,
    activeProjects: 1,
    openFieldAssignments: 1,
    completedFieldAssignments: 4,
    dataQualityScore: 97.1,
  },
  {
    id: 'GOV-MUS',
    name: 'Musandam',
    arabicName: 'مسندم',
    capital: 'Khasab',
    center: [26.1784, 56.2494],
    zoom: 11,
    wilayats: ['Khasab', 'Bukha', 'Dibba Al Bayah', 'Madha'],
    boundsPolygon: [
      [26.38, 56.08],
      [26.35, 56.48],
      [25.62, 56.38],
      [25.72, 56.05],
    ],
    backboneKm: 20,
    accessFiberKm: 25,
    totalFiberKm: 45,
    pops: 1,
    olts: 1,
    fdhs: 6,
    naps: 40,
    premisesPassed: 1100,
    serviceablePremises: 600,
    connectedPremises: 400,
    activeProjects: 0,
    openFieldAssignments: 1,
    completedFieldAssignments: 4,
    dataQualityScore: 97.4,
  },
];

export const WILAYATS: WilayatLocation[] = [
  { name: 'Muscat', governorate: 'Muscat', center: [23.6139, 58.5922], populationEstimate: 35200, premisesEstimate: 8400 },
  { name: 'Muttrah', governorate: 'Muscat', center: [23.6195, 58.5632], populationEstimate: 215000, premisesEstimate: 36800 },
  { name: 'Bawshar', governorate: 'Muscat', center: [23.5715, 58.3995], populationEstimate: 412000, premisesEstimate: 74200 },
  { name: 'Seeb', governorate: 'Muscat', center: [23.6485, 58.1845], populationEstimate: 498000, premisesEstimate: 92400 },
  { name: 'Al Amerat', governorate: 'Muscat', center: [23.4855, 58.4812], populationEstimate: 118000, premisesEstimate: 24500 },
  { name: 'Qurayyat', governorate: 'Muscat', center: [23.2615, 58.9125], populationEstimate: 56000, premisesEstimate: 11800 },
  { name: 'Sohar', governorate: 'Al Batinah North', center: [24.342, 56.7299], populationEstimate: 248000, premisesEstimate: 48600 },
  { name: 'Suwayq', governorate: 'Al Batinah North', center: [23.8494, 57.4386], populationEstimate: 175000, premisesEstimate: 31200 },
  { name: 'Saham', governorate: 'Al Batinah North', center: [24.1722, 56.8886], populationEstimate: 146000, premisesEstimate: 27400 },
  { name: 'Barka', governorate: 'Al Batinah South', center: [23.6787, 57.8861], populationEstimate: 184000, premisesEstimate: 35600 },
  { name: 'Rustaq', governorate: 'Al Batinah South', center: [23.3908, 57.4244], populationEstimate: 121000, premisesEstimate: 22900 },
  { name: 'Nizwa', governorate: 'Ad Dakhiliyah', center: [22.9333, 57.5333], populationEstimate: 138000, premisesEstimate: 26800 },
  { name: 'Samail', governorate: 'Ad Dakhiliyah', center: [23.2981, 57.9681], populationEstimate: 82000, premisesEstimate: 15400 },
  { name: 'Sur', governorate: 'Ash Sharqiyah South', center: [22.5667, 59.5289], populationEstimate: 116000, premisesEstimate: 21500 },
  { name: 'Ibra', governorate: 'Ash Sharqiyah North', center: [22.6905, 58.5306], populationEstimate: 64000, premisesEstimate: 12400 },
  { name: 'Ibri', governorate: 'Ad Dhahirah', center: [23.2257, 56.5157], populationEstimate: 162000, premisesEstimate: 28900 },
  { name: 'Al Buraimi', governorate: 'Al Buraimi', center: [24.2558, 55.8025], populationEstimate: 112000, premisesEstimate: 20400 },
  { name: 'Salalah', governorate: 'Dhofar', center: [17.0197, 54.0897], populationEstimate: 342000, premisesEstimate: 61500 },
  { name: 'Duqm', governorate: 'Al Wusta', center: [19.6642, 57.7042], populationEstimate: 31000, premisesEstimate: 6800 },
  { name: 'Haima', governorate: 'Al Wusta', center: [19.9548, 56.2778], populationEstimate: 14000, premisesEstimate: 2900 },
  { name: 'Khasab', governorate: 'Musandam', center: [26.1784, 56.2494], populationEstimate: 29500, premisesEstimate: 5800 },
];

// Realistic road-aligned highway corridors across the Sultanate of Oman (never crossing sea)
export const OMAN_HIGHWAY_CORRIDORS = {
  // Route 1: Muscat -> Muttrah -> Bawshar -> Seeb -> Barka -> Suwayq -> Saham -> Sohar
  batinahCoastalHighway: [
    [23.6139, 58.5922], // Old Muscat
    [23.6195, 58.5632], // Muttrah
    [23.5955, 58.4850], // Ruwi / Wattayah
    [23.5880, 58.4125], // Al Khuwair / Bawshar
    [23.5960, 58.3620], // Ghubrah / Azaiba
    [23.6140, 58.2680], // Al Hail South
    [23.6485, 58.1845], // Seeb
    [23.6710, 58.0350], // Al Khoud / Naseem
    [23.6787, 57.8861], // Barka
    [23.7650, 57.6450], // Al Musanaah
    [23.8494, 57.4386], // Suwayq
    [24.0220, 57.0950], // Al Khaburah
    [24.1722, 56.8886], // Saham
    [24.3420, 56.7299], // Sohar
  ] as [number, number][],

  // Sohar -> Buraimi highway (Route 7)
  soharBuraimiHighway: [
    [24.3420, 56.7299],
    [24.3120, 56.4500],
    [24.2850, 56.1100],
    [24.2558, 55.8025],
  ] as [number, number][],

  // Muscat Expressway -> Bidbid -> Samail -> Izki -> Nizwa (Route 15)
  nizwaInteriorHighway: [
    [23.5880, 58.4125], // Bawshar Interchange
    [23.5620, 58.2750], // Al Ansab
    [23.5010, 58.1550], // Rusayl / Fanja
    [23.4050, 58.1200], // Bidbid
    [23.2981, 57.9681], // Samail
    [22.9333, 57.7520], // Izki
    [22.9333, 57.5333], // Nizwa
  ] as [number, number][],

  // Nizwa -> Bahla -> Ibri (Route 21)
  nizwaIbriHighway: [
    [22.9333, 57.5333], // Nizwa
    [22.9640, 57.2990], // Bahla
    [23.1120, 56.8950], // Al Hamra / Tanuf pass
    [23.2257, 56.5157], // Ibri
  ] as [number, number][],

  // Bawshar -> Al Amerat -> Qurayyat -> Sur (Route 17 Coastal Corridor)
  muscatSurCorridor: [
    [23.5715, 58.3995], // Bawshar
    [23.4855, 58.4812], // Al Amerat
    [23.2615, 58.9125], // Qurayyat
    [22.9900, 59.1750], // Tiwi / Fins inland edge
    [22.7520, 59.3620], // Qalhat
    [22.5667, 59.5289], // Sur
  ] as [number, number][],

  // Bidbid -> Ibra -> Al Kamil -> Sur (Route 23 Sharqiyah Expressway)
  sharqiyahExpressway: [
    [23.4050, 58.1200], // Bidbid
    [23.0850, 58.3150], // Al Mudhaibi Junction
    [22.6905, 58.5306], // Ibra
    [22.5150, 58.8850], // Bidiya
    [22.3550, 59.2250], // Al Kamil Wal Wafi
    [22.5667, 59.5289], // Sur
  ] as [number, number][],

  // Nizwa -> Adam -> Haima -> Thumrait -> Salalah (Route 31 North-South Backbone)
  northSouthBackbone: [
    [22.9333, 57.5333], // Nizwa
    [22.3850, 57.5280], // Adam
    [21.1850, 56.8150], // Qarn Alam
    [19.9548, 56.2778], // Haima
    [18.6150, 55.1450], // Muqshin / Qatbit
    [17.6650, 54.0250], // Thumrait
    [17.0197, 54.0897], // Salalah
  ] as [number, number][],

  // Haima -> Duqm spur (Route 32)
  haimaDuqmSpur: [
    [19.9548, 56.2778], // Haima
    [19.8150, 57.0150],
    [19.6642, 57.7042], // Duqm SEZ
  ] as [number, number][],
};

export const NATIONWIDE_TOTALS = {
  totalFiberKm: 4280,
  backboneKm: 1120,
  accessFiberKm: 3160,
  pops: 48,
  olts: 126,
  fdhs: 680,
  naps: 4860,
  premisesPassed: 186400,
  serviceablePremises: 142800,
  connectedPremises: 108650,
  activeProjects: 24,
  openFieldAssignments: 48,
  completedFieldAssignments: 312,
  dataQualityScore: 98.2,
};
