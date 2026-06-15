/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/data/worldCupCountries.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
const COUNTRY_CODES = "AX,AL,DZ,AS,AD,AO,AI,AQ,AG,AR,AM,AW,AU,AT,AZ,BS,BH,BD,BB,BY,BE,BZ,BJ,BM,BT,BO,BQ,BA,BW,BV,BR,IO,BN,BG,BF,BI,CV,KH,CM,CA,KY,CF,TD,CL,CN,CX,CC,CO,KM,CD,CG,CK,CR,CI,HR,CU,CW,CY,CZ,DK,DJ,DM,DO,EC,EG,SV,GQ,ER,EE,SZ,ET,FK,FO,FJ,FI,FR,GF,PF,TF,GA,GM,GE,DE,GH,GI,GR,GL,GD,GP,GU,GT,GG,GN,GW,GY,HT,HM,VA,HN,HK,HU,IS,IN,ID,IR,IQ,IE,IM,IL,IT,JM,JP,JE,JO,KZ,KE,KI,KP,KR,KW,KG,LA,LV,LB,LS,LR,LY,LI,LT,LU,MO,MG,MW,MY,MV,ML,MT,MH,MQ,MR,MU,YT,MX,FM,MD,MC,MN,ME,MS,MA,MZ,MM,NA,NR,NP,NL,NC,NZ,NI,NE,NG,NU,NF,MK,MP,NO,OM,PK,PW,PS,PA,PG,PY,PE,PH,PN,PL,PT,PR,QA,RE,RO,RU,RW,BL,SH,KN,LC,MF,PM,VC,WS,SM,ST,SA,SN,RS,SC,SL,SG,SX,SK,SI,SB,SO,ZA,GS,SS,ES,LK,SD,SR,SJ,SE,CH,SY,TW,TJ,TZ,TH,TL,TG,TK,TO,TT,TN,TR,TM,TC,TV,UG,UA,AE,GB,UM,US,UY,UZ,VU,VE,VN,VG,VI,WF,EH,YE,ZM,ZW".split(",");

const COUNTRY_CODE_ALIASES = {
  AFG: "AF",
  ARG: "AR",
  BRA: "BR",
  DEU: "DE",
  ENG: "GB",
  ESP: "ES",
  FRA: "FR",
  JPN: "JP",
  MAR: "MA",
  PRT: "PT",
  USA: "US"
};

const COUNTRY_FLAG_COLORS = {
  AF: { primary: "#CE1126", secondary: "#000000", accent: "#007A5E", text: "#FFFFFF" },
  AX: { primary: "#003580", secondary: "#FFCC00", accent: "#CE1126", text: "#FFFFFF" },
  AL: { primary: "#CE1126", secondary: "#000000", accent: "#FFD700", text: "#FFFFFF" },
  DZ: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  AS: { primary: "#003580", secondary: "#CE1126", accent: "#FFFFFF", text: "#FFFFFF" },
  AD: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#FFC400", text: "#FFFFFF" },
  AO: { primary: "#000000", secondary: "#FCD116", accent: "#CE1126", text: "#FFFFFF" },
  AI: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  AG: { primary: "#CE1126", secondary: "#000000", accent: "#0072CE", text: "#FFFFFF" },
  AR: { primary: "#3C9ADA", secondary: "#FFFFFF", accent: "#F6B500", text: "#333333" },
  AM: { primary: "#D90429", secondary: "#0033A0", accent: "#FFA500", text: "#FFFFFF" },
  AW: { primary: "#003580", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  AU: { primary: "#00008B", secondary: "#FFFFFF", accent: "#FF0000", text: "#FFFFFF" },
  AT: { primary: "#ED2939", secondary: "#FFFFFF", accent: "#ED2939", text: "#FFFFFF" },
  AZ: { primary: "#3F9B0B", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  BS: { primary: "#003580", secondary: "#FFD100", accent: "#000000", text: "#FFFFFF" },
  BH: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#000000", text: "#FFFFFF" },
  BD: { primary: "#006241", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  BB: { primary: "#00008B", secondary: "#FFD100", accent: "#000000", text: "#FFFFFF" },
  BY: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#0033A0", text: "#333333" },
  BE: { primary: "#000000", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  BZ: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  BJ: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  BM: { primary: "#003580", secondary: "#CE1126", accent: "#FFFFFF", text: "#FFFFFF" },
  BT: { primary: "#FFD100", secondary: "#000000", accent: "#CE1126", text: "#FFFFFF" },
  BO: { primary: "#CE1126", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  BQ: { primary: "#003580", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  BA: { primary: "#003580", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  BW: { primary: "#003580", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  BR: { primary: "#009739", secondary: "#FFCD00", accent: "#002776", text: "#FFFFFF" },
  IO: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  BN: { primary: "#FFD100", secondary: "#000000", accent: "#CE1126", text: "#FFFFFF" },
  BG: { primary: "#FFFFFF", secondary: "#007A5E", accent: "#CE1126", text: "#333333" },
  BF: { primary: "#CE1126", secondary: "#007A5E", accent: "#FFD100", text: "#FFFFFF" },
  BI: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  CV: { primary: "#003580", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  KH: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#003580", text: "#FFFFFF" },
  CM: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  CA: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  KY: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  CF: { primary: "#003580", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  TD: { primary: "#003580", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  CL: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  CN: { primary: "#CE1126", secondary: "#FFD700", accent: "#000000", text: "#FFFFFF" },
  CX: { primary: "#003580", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  CC: { primary: "#003580", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  CO: { primary: "#FFD100", secondary: "#003580", accent: "#CE1126", text: "#FFFFFF" },
  KM: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  CD: { primary: "#003580", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  CG: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  CK: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  CR: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  CI: { primary: "#FF6B35", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  HR: { primary: "#FFFFFF", secondary: "#003580", accent: "#CE1126", text: "#333333" },
  CU: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#003580", text: "#FFFFFF" },
  CW: { primary: "#003580", secondary: "#FFFFFF", accent: "#FFD100", text: "#FFFFFF" },
  CY: { primary: "#FFFFFF", secondary: "#007A5E", accent: "#FFD100", text: "#FFFFFF" },
  CZ: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#003580", text: "#333333" },
  DK: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  DJ: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  DM: { primary: "#007A5E", secondary: "#FFD100", accent: "#003580", text: "#FFFFFF" },
  DO: { primary: "#003580", secondary: "#CE1126", accent: "#FFFFFF", text: "#FFFFFF" },
  EC: { primary: "#FFD100", secondary: "#003580", accent: "#CE1126", text: "#FFFFFF" },
  EG: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  SV: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  GQ: { primary: "#003580", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  ER: { primary: "#CE1126", secondary: "#007A5E", accent: "#FFD100", text: "#FFFFFF" },
  EE: { primary: "#003580", secondary: "#000000", accent: "#FFFFFF", text: "#FFFFFF" },
  SZ: { primary: "#003580", secondary: "#FFFFFF", accent: "#FFD100", text: "#FFFFFF" },
  ET: { primary: "#CE1126", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  FK: { primary: "#003580", secondary: "#FFFFFF", accent: "#FFD100", text: "#FFFFFF" },
  FO: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  FJ: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  FI: { primary: "#FFFFFF", secondary: "#003580", accent: "#000000", text: "#333333" },
  FR: { primary: "#002395", secondary: "#FFFFFF", accent: "#ED2939", text: "#FFFFFF" },
  GF: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#EF3B2D", text: "#FFFFFF" },
  PF: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#007A5E", text: "#333333" },
  TF: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#EF3B2D", text: "#FFFFFF" },
  GA: { primary: "#007A5E", secondary: "#FFD100", accent: "#003580", text: "#FFFFFF" },
  GM: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  GE: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  DE: { primary: "#000000", secondary: "#D00000", accent: "#FFCE00", text: "#FFFFFF" },
  GH: { primary: "#CE1126", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  GI: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  GR: { primary: "#0066B2", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  GL: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  GD: { primary: "#CE1126", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  GP: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#EF3B2D", text: "#FFFFFF" },
  GU: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#B22234", text: "#FFFFFF" },
  GT: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  GG: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  GN: { primary: "#CE1126", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  GW: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  GY: { primary: "#007A5E", secondary: "#FFD100", accent: "#FFFFFF", text: "#FFFFFF" },
  HT: { primary: "#003580", secondary: "#CE1126", accent: "#FFFFFF", text: "#FFFFFF" },
  VA: { primary: "#FFD100", secondary: "#FFFFFF", accent: "#CE1126", text: "#333333" },
  HN: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  HK: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  HU: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  IS: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  IN: { primary: "#FF9933", secondary: "#FFFFFF", accent: "#128807", text: "#333333" },
  ID: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  IR: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  IQ: { primary: "#000000", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  IE: { primary: "#169B62", secondary: "#FFFFFF", accent: "#FF8C00", text: "#FFFFFF" },
  IL: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  IT: { primary: "#009246", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  JM: { primary: "#007A5E", secondary: "#FFD100", accent: "#000000", text: "#FFFFFF" },
  JP: { primary: "#FFFFFF", secondary: "#BC002D", accent: "#1B2A4A", text: "#333333" },
  JO: { primary: "#000000", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  KZ: { primary: "#00AFCA", secondary: "#FDD835", accent: "#007A5E", text: "#FFFFFF" },
  KE: { primary: "#000000", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  KI: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  KP: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#003580", text: "#FFFFFF" },
  KR: { primary: "#FFFFFF", secondary: "#000000", accent: "#C60C30", text: "#333333" },
  KW: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  KG: { primary: "#FFD100", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  LA: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  LV: { primary: "#A1191B", secondary: "#FFFFFF", accent: "#A1191B", text: "#FFFFFF" },
  LB: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  LS: { primary: "#FFFFFF", secondary: "#007A5E", accent: "#000000", text: "#333333" },
  LR: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  LY: { primary: "#CE1126", secondary: "#000000", accent: "#007A5E", text: "#FFFFFF" },
  LI: { primary: "#003DA5", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  LT: { primary: "#FFD700", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  LU: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  MG: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  MW: { primary: "#000000", secondary: "#CE1126", accent: "#007A5E", text: "#FFFFFF" },
  MY: { primary: "#003580", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  MV: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  ML: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  MT: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  MH: { primary: "#003580", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  MQ: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#EF3B2D", text: "#FFFFFF" },
  MR: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  MU: { primary: "#CE1126", secondary: "#FFD700", accent: "#007A5E", text: "#FFFFFF" },
  MX: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  FM: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  MD: { primary: "#003DA5", secondary: "#FFD700", accent: "#CE1126", text: "#FFFFFF" },
  MC: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  MN: { primary: "#CE1126", secondary: "#003DA5", accent: "#FFD700", text: "#FFFFFF" },
  ME: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  MA: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  MZ: { primary: "#007A5E", secondary: "#FFD100", accent: "#FFFFFF", text: "#FFFFFF" },
  MM: { primary: "#FFBE00", secondary: "#CE1126", accent: "#FFFFFF", text: "#333333" },
  NA: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  NR: { primary: "#003DA5", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  NP: { primary: "#003DA5", secondary: "#CE1126", accent: "#FFFFFF", text: "#FFFFFF" },
  NL: { primary: "#AE1C28", secondary: "#FFFFFF", accent: "#21468B", text: "#FFFFFF" },
  NC: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  NZ: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  NI: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  NE: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  NG: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  NO: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  OM: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  PK: { primary: "#FFFFFF", secondary: "#007A5E", accent: "#FFFFFF", text: "#333333" },
  PW: { primary: "#003DA5", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  PS: { primary: "#000000", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  PA: { primary: "#003580", secondary: "#CE1126", accent: "#FFFFFF", text: "#FFFFFF" },
  PG: { primary: "#CE1126", secondary: "#FFD700", accent: "#000000", text: "#FFFFFF" },
  PY: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  PE: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  PH: { primary: "#003DA5", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  PL: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  PT: { primary: "#007A5E", secondary: "#CE1126", accent: "#FFD700", text: "#FFFFFF" },
  PR: { primary: "#003580", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  QA: { primary: "#8B4513", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  RE: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#EF3B2D", text: "#FFFFFF" },
  RO: { primary: "#002395", secondary: "#FFD700", accent: "#CE1126", text: "#FFFFFF" },
  RU: { primary: "#FFFFFF", secondary: "#003DA5", accent: "#CE1126", text: "#333333" },
  RW: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  SH: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  KN: { primary: "#007A5E", secondary: "#FFD100", accent: "#FFFFFF", text: "#FFFFFF" },
  LC: { primary: "#003DA5", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  VC: { primary: "#003DA5", secondary: "#FFD100", accent: "#007A5E", text: "#FFFFFF" },
  WS: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  SM: { primary: "#FFFFFF", secondary: "#003DA5", accent: "#CE1126", text: "#333333" },
  ST: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  SA: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  SN: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  RS: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#003DA5", text: "#FFFFFF" },
  SC: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  SL: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  SG: { primary: "#FFFFFF", secondary: "#CE1126", accent: "#000000", text: "#333333" },
  SK: { primary: "#FFFFFF", secondary: "#003DA5", accent: "#CE1126", text: "#333333" },
  SI: { primary: "#FFFFFF", secondary: "#003DA5", accent: "#CE1126", text: "#333333" },
  SB: { primary: "#003DA5", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  SO: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  ZA: { primary: "#000000", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  SS: { primary: "#000000", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  ES: { primary: "#CE1126", secondary: "#FFD700", accent: "#CE1126", text: "#FFFFFF" },
  LK: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  SD: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  SR: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  SE: { primary: "#003DA5", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  CH: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  SY: { primary: "#000000", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  TW: { primary: "#003DA5", secondary: "#CE1126", accent: "#FFFFFF", text: "#FFFFFF" },
  TJ: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  TZ: { primary: "#007A5E", secondary: "#FFD100", accent: "#000000", text: "#FFFFFF" },
  TH: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#003DA5", text: "#FFFFFF" },
  TL: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  TG: { primary: "#007A5E", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  TO: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  TT: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  TN: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  TR: { primary: "#CE1126", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  TM: { primary: "#007A5E", secondary: "#CE1126", accent: "#FFD700", text: "#FFFFFF" },
  TV: { primary: "#003DA5", secondary: "#FFD700", accent: "#FFFFFF", text: "#FFFFFF" },
  UG: { primary: "#000000", secondary: "#FFD100", accent: "#CE1126", text: "#FFFFFF" },
  UA: { primary: "#003DA5", secondary: "#FFD100", accent: "#000000", text: "#FFFFFF" },
  AE: { primary: "#007A5E", secondary: "#FFFFFF", accent: "#000000", text: "#FFFFFF" },
  GB: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  US: { primary: "#002868", secondary: "#BF0A30", accent: "#FFFFFF", text: "#FFFFFF" },
  UY: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  UZ: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  VU: { primary: "#007A5E", secondary: "#FFD700", accent: "#000000", text: "#FFFFFF" },
  VE: { primary: "#FFD700", secondary: "#003DA5", accent: "#CE1126", text: "#333333" },
  VN: { primary: "#CE1126", secondary: "#FFD700", accent: "#000000", text: "#FFFFFF" },
  VG: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#007A5E", text: "#FFFFFF" },
  VI: { primary: "#003DA5", secondary: "#FFFFFF", accent: "#FFD700", text: "#FFFFFF" },
  YE: { primary: "#000000", secondary: "#FFFFFF", accent: "#CE1126", text: "#FFFFFF" },
  ZM: { primary: "#007A5E", secondary: "#FFD100", accent: "#000000", text: "#FFFFFF" },
  ZW: { primary: "#007A5E", secondary: "#FFD100", accent: "#000000", text: "#FFFFFF" }
};

const countryNames = typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames(["fr"], { type: "region" })
  : null;

const JERSEY_STYLES = [
  { home: "Maillot domicile 1", away: "Maillot exterieur 1", accent: "Accent 1" },
  { home: "Maillot domicile 2", away: "Maillot exterieur 2", accent: "Accent 2" },
  { home: "Maillot domicile 3", away: "Maillot exterieur 3", accent: "Accent 3" }
];


function buildFlagEmoji(code) {
  return String(code)
    .toUpperCase()
    .replace(/[A-Z]/g, (letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)));
}

function normalizeCountryCode(code) {
  if (!code) {
    return "";
  }

  const normalized = String(code).toUpperCase();
  return COUNTRY_CODE_ALIASES[normalized] || normalized;
}

function buildCountryEntry(code) {
  const normalized = normalizeCountryCode(code);
  const lower = normalized.toLowerCase();
  const name = countryNames?.of(normalized) || normalized;
  const flagColors = COUNTRY_FLAG_COLORS[normalized] || { primary: "#808080", secondary: "#FFFFFF", accent: "#CCCCCC", text: "#FFFFFF" };
  const jerseyIndex = Array.from(normalized).reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % JERSEY_STYLES.length;
  const jersey = JERSEY_STYLES[jerseyIndex];

  return {
    code: normalized,
    name,
    flag: buildFlagEmoji(normalized),
    flagUrlSvg: `https://flagcdn.com/${lower}.svg`,
    flagUrlPng: `https://flagcdn.com/w40/${lower}.png`,
    flagUrl2x: `https://flagcdn.com/w80/${lower}.png`,
    slogan: `Les vraies couleurs du ${name} : representees avec fierté sur chaque partie.`,
    jersey,
    colors: flagColors,
    theme: {
      name: `Couleurs du ${name}`,
      description: "Joue avec les vraies couleurs nationales du drapeau"
    }
  };
}


export const WORLD_CUP_COUNTRIES = COUNTRY_CODES.map(buildCountryEntry);

export function findCountryByCode(code) {
  const normalized = normalizeCountryCode(code);
  if (!normalized) {
    return null;
  }

  return WORLD_CUP_COUNTRIES.find((country) => country.code === normalized) || null;
}

export { normalizeCountryCode };
