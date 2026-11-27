import type { ExtractedBusInfo, TargetLanguage } from './types';

// Normalize only documented spellings, never fuzzy-match fleet numbers or places.
export function normalizeMessage(input: string): string {
  return input
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[૦-૯]/g, (n) => String(n.charCodeAt(0) - 0x0ae6))
    .replace(/[०-९]/g, (n) => String(n.charCodeAt(0) - 0x0966))
    .replace(/[‘’]/g, "'")
    .replace(/[*_~]/g, '')
    // Convert slash separators adjacent to non-digits (preserve 6/40, 16/1, 0001/7460, 31/10/2026)
    .replace(/(?<=[^\d])\/|\/(?=[^\d])|^\/|\/$/g, ' ')
    // Separate 4-digit bus fleet numbers directly glued to HH/MM times (e.g. 0444/6/40 -> 0444 6/40, excluding years 19xx/20xx)
    .replace(/\b((?!19\d\d|20\d\d)\d{4})\/((?:[01]?\d|2[0-3])\/[0-5]\d)\b/g, '$1 $2')
    .replace(/\b([AP])\.?M\.?\b/g, '$1M')
    .replace(/\bB\.?\s*NO\.?\s*/g, 'BUS NO ')
    .replace(/\bNO\.?\s*/g, 'NO ')
    .replace(/\b(AND|ANE|&)\.[\s]*/g, '$1 ')
    .replace(/\b(\d{1,2})BUS\b/g, '$1 BUS')
    .replace(/\bNEWSTUDENT\b/g, 'NEW STUDENT')
    .replace(/\bKALTHI\b/g, 'KAL THI')
    .replace(/\bAAJTHI\b/g, 'AAJ THI')
    .replace(/\bMAKTAMPORNA\b/g, 'MAKTAMPOR NA')
    .replace(/\bSODHINA\b/g, 'SUDHI NA')
    .replace(/\bSODHI\b/g, 'SUDHI')
    .replace(/\bBY[\s-]*PASS\b/g, 'BYPASS')
    .replace(/\bBYPASS\s+THE\s+(?=\d{3,4}\b)/g, 'BYPASS THI ')
    .replace(/\bTAVRATHI\b/g, 'TAVRA THI')
    .replace(/\bTAWARA\b/g, 'TAVRA')
    // Space-separated time right before a known departure/arrival keyword (e.g. "6 40 OPADSE")
    .replace(/\b([1-9]|1[0-2])\s+([0-5]\d)\b(?=\s+(?:OPADSE|OPAADSE|AAVSE|AAVSEE|VAGE|PAR|[AP]M)\b)/g, '$1:$2')
    // Canonical Bharuch route locations from real chat logs (allow double-space "." inside names)
    .replace(/\bZ\.?\s*CHOWKDI\b/g, 'ZADESHWAR CHOWKDI')
    .replace(/\b(?:ZADHESWER|ZADESHWER|ZADESHWAR)\b/g, 'ZADESHWAR')
    .replace(/\b(?:SHARAWAN|SHARWAN|SHRAVAN)\b/g, 'SHRAVAN')
    .replace(/\b(?:MADHORAM|MADHORA)[\s.]+P\.?[\s.]*PLOT\b/g, 'MADHORAM P PLOT')
    .replace(/\bSAIEN[\s.]+(?:TEMPLE|MANDIR)\b/g, 'SAI MANDIR')
    .replace(/\bCHAMUNDA[\s.]+(?:TEMPLE|MANDIR)\b/g, 'CHAMUNDA MANDIR')
    .replace(/\bSHUBHAM[\s.]+K\.?[\s.]*(?:MARET|MART)\b/g, 'SHUBHAM K MART')
    .replace(/\bD[\s.-]*MARET\b|\bD[\s.-]*MART\b/g, 'D MART')
    .replace(/\bAANAND[\s.]+(?:HOTELS?|RESTURANT|RESTAURANT)\b/g, 'AANAND RESTAURANT')
    .replace(/\bHOTEL\.?[\s.]*AASHISH\b/g, 'HOTEL ASHISH')
    .replace(/\bHOTEL\.?[\s.]*HAYAT\b/g, 'HOTEL HYATT')
    .replace(/\bRAJ[\s.]*PIPLA[\s.]+CHOWKDI\b/g, 'RAJPIPLA CHOWKDI')
    .replace(/\bMANDWA[\s.]+HIGHWEY\b|\bMANDWA[\s.]+HIGHWAY\b/g, 'MANDWA HIGHWAY')
    .replace(/\bMAKTAMPOR\.?[\s.]*PATIYA\b/g, 'MAKTAMPUR PATIYA')
    .replace(/\b(?:MAKTAMPOR|MAKTAMPUR)\b/g, 'MAKTAMPUR')
    .replace(/\bNARMADA[\s.]+COLLEGE\b/g, 'NARMADA COLLEGE')
    .replace(/\bCOLLEGE[\s.]+ROAD\b/g, 'COLLEGE ROAD')
    .replace(/\bTAVRA[\s.]+ROAD[\s.]+SIDE\b/g, 'TAVRA ROAD')
    .replace(/\bTAVRA[\s.]+ROAD\b/g, 'TAVRA ROAD')
    .replace(/\bGOLDEN[\s.]+RECEDENCY\b/g, 'GOLDEN RESIDENCY')
    .replace(/\bSLD[\s.]+NIRWAN\b/g, 'SLD NIRVAN')
    .replace(/\bOTHER[\s.]+SOCIATY\b/g, 'OTHER SOCIETY')
    .replace(/\bRK\.?[\s.]*COUNTY\b/g, 'RK COUNTY')
    .replace(/(?<!\bTAVRA[\s.]+)PARKING(?:[\s.]+MA)?[\s.]+THI\b/g, 'TAVRA PARKING THI')
    // Temporal & operational Imranisms
    .replace(/\b(?:KAALE|KAL|TOMORROW)\b/g, 'KALE')
    .replace(/\b(?:AAJ|AJE|TODAY)\b/g, 'AAJE')
    .replace(/\b(\d{3,4})[\s.]+VADAYE\b/g, '$1 NA STUDENT')
    .replace(/\bWALA\b/g, 'NA')
    .replace(/\b(?:OPDECHE|UPDECHE)\b/g, 'OPDECHE')
    .replace(/\bNIKDI[\s.]+GAI+\b/g, 'NIKDI_GAII')
    .replace(/\bAAVI[\s.]+JASE\b/g, 'AAVSE')
    .replace(/\bAAVI[\s.]+(?:JAWANO|JAWANU|JAY|REHWANO)\b/g, 'AAVI_JAWANO')
    .replace(/\b(?:AAVVANO|AAVVA[\s.]+NO|AVANO)(?:[\s.]+REHSE)?\b/g, 'AAVVANO')
    .replace(/\b(?:OPAADSE|OPADE|UPAADSE|UPADSE|UPADSHE|NIKADSE|NIKALSE|JASE|DEPART|LEAVE)\b/g, 'OPADSE')
    .replace(/\b(?:AAVSEE+|AAVSHE|AAVE|AAAVI|AVSE|ARRIVE|COME)\b/g, 'AAVSE')
    .replace(/\b(?:BESWANO|BESWANU|BESVANU|BESVANO|BESVO|BESVU|BESO|BESE[\s.]+JAY|BESE|JAVANU|JAWANO|BOARD)\b/g, 'BESWANU')
    .replace(/\bBESVUPADSE\b/g, 'BESWANU PADSE')
    .replace(/BESWANU-PADSE/g, 'BESWANU PADSE')
    .replace(/\bBESWANU[\s.]+CHE\b/g, 'BESWANU')
    .replace(/\bBESWANU[\s.]+REHSE\b/g, 'BESWANU PADSE')
    .replace(/\b(?:OBHA|UBHA)[\s.]+(?:REHWANO|REHWANU)\b/g, 'OBHA_REHWANO')
    .replace(/\bRAH[\s.]+JOWA[\s.]+MA[\s.]+(?:AAVSE[\s.]+NAHI|NAHI[\s.]+AAVSE)\b/g, 'RAH_JOWA_NAHI')
    .replace(/\b(?:CHALO|CHALU)[\s.]+CHE\b/g, 'CHALU_CHE')
    .replace(/\b(?:EXCHANG|EXCHANGE)[\s.]+MA\b/g, 'EXCHANGE_MA')
    .replace(/\b(?:LET|LATE)[\s.]+THASE\b/g, 'LATE_THASE')
    .replace(/\bTRAFIC\b/g, 'TRAFFIC')
    .replace(/\bTRAFFIC[\s.]+JAM(?:[\s.]+CHE)?\b/g, 'TRAFFIC_JAM')
    .replace(/\bEXTRA[\s.]+BUS[\s.]+RAKHELE[\s.]+CHE\b/g, 'EXTRA_BUS')
    .replace(/\bSATH[\s.]+SAHKAR[\s.]+AAPVA[\s.]+VINANTI\b/g, 'SAHKAR_VINANTI')
    .replace(/\bSADO[\s.]+CALL[\s.]+KARJO\b/g, 'SADO_CALL')
    .replace(/\bJAGAH[\s.]+NAHI[\s.]+HAI\b/g, 'JAGAH_NAHI')
    .replace(/\b1ST[\s.]+SHIFT\b/g, 'FIRST SHIFT')
    .replace(/\b2ND[\s.]+SHIFT\b/g, 'SECOND SHIFT')
    .replace(/\bSTUDNETS?\b/g, 'STUDENT')
    .replace(/\bSTUDENTS\b/g, 'STUDENT')
    .replace(/\b(?:GAADI|GADII|GADI)\b/g, 'BUS')
    .replace(/\bREGYULAR\b/g, 'REGULAR')
    .replace(/\bTIMINGS\b/g, 'TIMING')
    .replace(/\b(?:NAI|NAHIN|NATHI|NOT)\b/g, 'NAHI')
    .replace(/\b(?:ETLE|ATLE|ESLEYE|ISLIYE|THEREFORE)\b/g, 'AETLE')
    .replace(/\bMAA\b/g, 'MA')
    .replace(/\b(?:RITAN|RITERN|RITEREN|RETURNS)\b/g, 'RETURN')
    .replace(/\bTI\b/g, 'THI')
    .replace(/\bBE-BUS\b/g, 'BE BUS')
    .replace(/\bBANNE\b/g, 'BANNEV')
    .replace(/\bDIVAS\b/g, 'DAYS')
    .replace(/\bMUNDAY\b/g, 'MONDAY')
    .replace(/\b(?:VAGYE|VAAGE)\b/g, 'VAGE')
    .replace(/\bMINIT\b/g, 'MINITE')
    .replace(/\bVEHLE\b|\bVEHLU\b/g, 'VEHLE')
    .replace(/[\t ]+/g, ' ')
    .trim();
}

const unique = <T,>(items: T[]): T[] => [...new Set(items)];
const datePattern = /\b\d{1,4}[/-]\d{1,2}[/-]\d{2,4}\b/g;
const routePattern = /\b16\/[123]\b/g;
const clockPattern = /\b(?:[01]?\d|2[0-3])[:/.][0-5]\d(?:\s*[AP]M)?\b|\b(?:0?[1-9]|1[0-2])\s*[AP]M\b/g;

const PLACE_DISPLAY: Record<string, [string, string, string]> = {
  'By-pass': ['By-pass', 'बाय-पास', 'બાય-પાસ'],
  'Tavra Parking': ['Tavra Parking', 'तावरा पार्किंग', 'તાવરા પાર્કિંગ'],
  'Tavra Road': ['Tavra Road', 'तावरा रोड', 'તાવરા રોડ'],
  Tavra: ['Tavra', 'तावरा', 'તાવરા'],
  'Zadeshwar Chowkdi': ['Zadeshwar Chowkdi', 'झदेश्वर चौकड़ी', 'ઝાડેશ્વર ચોકડી'],
  'Zadeshwar Gam': ['Zadeshwar Gam', 'झदेश्वर गाम', 'ઝાડેશ્વર ગામ'],
  'Jyoti Nagar': ['Jyoti Nagar', 'ज्योति नगर', 'જ્યોતિ નગર'],
  'Kasak Circle': ['Kasak Circle', 'कसक सर्कल', 'કસક સર્કલ'],
  'Maktampur Patiya': ['Maktampur Patiya', 'मकतमपुर पाटिया', 'મક્તમપુર પાટિયા'],
  Maktampur: ['Maktampur', 'मकतमपुर', 'મક્તમપુર'],
  'Shital Circle': ['Shital Circle', 'शीतल सर्कल', 'શીતલ સર્કલ'],
  'Shravan Chowkdi': ['Shravan Chowkdi', 'श्रवण चौकड़ी', 'શ્રવણ ચોકડી'],
  'Nandelav Circle': ['Nandelav Circle', 'नांदेलव सर्कल', 'નાંદેલાવ સર્કલ'],
  'ABC Chowkdi': ['ABC Chowkdi', 'एबीसी चौकड़ी', 'ABC ચોકડી'],
  'Mulad Chowkdi': ['Mulad Chowkdi', 'मुलद चौकड़ी', 'મુલદ ચોકડી'],
  'Rajpipla Chowkdi': ['Rajpipla Chowkdi', 'राजपीपला चौकड़ी', 'રાજપીપળા ચોકડી'],
  'Valiya Chowkdi': ['Valiya Chowkdi', 'वालिया चौकड़ी', 'વાલિયા ચોકડી'],
  'Mandwa Highway': ['Mandwa Highway', 'मांडवा हाईवे', 'માંડવા હાઇવે'],
  Mandwa: ['Mandwa', 'मांडवा', 'માંડવા'],
  Sherpura: ['Sherpura', 'शेरपुरा', 'શેરપુરા'],
  Croma: ['Croma', 'क्रोमा', 'ક્રોમા'],
  'D-Mart': ['D-Mart', 'डी-मार्ट', 'ડી-માર્ટ'],
  'College Road': ['College Road', 'कॉलेज रोड', 'કોલેજ રોડ'],
  'Narmada College': ['Narmada College', 'नर्मदा कॉलेज', 'નર્મદા કોલેજ'],
  'College Campus': ['College Campus', 'कॉलेज परिसर', 'કોલેજ કેમ્પસ'],
  'Bharuch Station': ['Bharuch Station', 'भरूच स्टेशन', 'ભરૂચ સ્ટેશન'],
  Bharuch: ['Bharuch', 'भरूच', 'ભરૂચ'],
  Station: ['Station', 'स्टेशन', 'સ્ટેશન'],
  'Hotel Hyatt': ['Hotel Hyatt', 'होटल हयात', 'હોટેલ હયાત'],
  'Hotel Ashish': ['Hotel Ashish', 'होटल आशीष', 'હોટેલ આશિષ'],
  'Aanand Restaurant': ['Aanand Restaurant', 'आनंद रेस्टोरेंट', 'આનંદ રેસ્ટોરન્ટ'],
  'Madhoram P. Plot': ['Madhoram P. Plot', 'माधोराम पी. प्लॉट', 'માધોરામ પી. પ્લોટ'],
  'Sai Mandir': ['Sai Mandir', 'साईं मंदिर', 'સાંઈ મંદિર'],
  'Chamunda Mandir': ['Chamunda Mandir', 'चामुंडा मंदिर', 'ચામુંડા મંદિર'],
  Tulsidham: ['Tulsidham', 'तुलसीधाम', 'તુલસીધામ'],
  INOX: ['INOX', 'आईनॉक्स', 'આઇનોક્સ'],
  'Shubham K. Mart': ['Shubham K. Mart', 'शुभम के. मार्ट', 'શુભમ કે. માર્ટ'],
  'Mahavir Turning': ['Mahavir Turning', 'महावीर टर्निंग', 'મહાવીર ટર્નિંગ'],
  'Pushti Hospital': ['Pushti Hospital', 'पुष्टि हॉस्पिटल', 'પુષ્ટિ હોસ્પિટલ'],
  'SLD Nirvan': ['SLD Nirvan', 'एसएलडी निर्वाण', 'SLD નિર્વાણ'],
  'Agrim Heights': ['Agrim Heights', 'अग्रिम हाइट्स', 'અગ્રિમ હાઇટ્સ'],
  Maharshi: ['Maharshi', 'महर्षि', 'મહર્ષિ'],
  'RK County': ['RK County', 'आरके काउंटी', 'RK કાઉન્ટી'],
  'Rang Township': ['Rang Township', 'रंग टाउनशिप', 'રंग ટાઉનશિપ'],
  'Venezia Sky': ['Venezia Sky', 'वेनेज़िया स्काई', 'વેનેઝિયા સ્કાય'],
  'Golden Residency': ['Golden Residency', 'गोल्डन रेसीडेंसी', 'ગોલ્ડન રેસીડેન્સી'],
  'Maple Skydeck': ['Maple Skydeck', 'मेपल स्काईडेक', 'મેપલ સ્કાયડેક'],
  'Other Society': ['Other Society', 'अन्य सोसाइटी', 'અન્ય સોસાયટી'],
  'Pickup Point': ['the pickup stop', 'पिकअप स्टॉप', 'પિકઅપ સ્ટોપ'],
  'Transport Office': ['Transport Office', 'ट्रांसपोर्ट ऑफिस', 'ટ્રાન્સપોર્ટ ઓફિસ'],
};

const PLACE_REGEX_MAP: Array<[RegExp, string]> = [
  [/\bBYPASS\b/, 'By-pass'],
  [/\bTAVRA PARKING\b/, 'Tavra Parking'],
  [/\bTAVRA ROAD\b/, 'Tavra Road'],
  [/\bTAVRA\b/, 'Tavra'],
  [/\bZADESHWAR CHOWKDI\b/, 'Zadeshwar Chowkdi'],
  [/\bZADESHWAR GAM\b/, 'Zadeshwar Gam'],
  [/\bJYOTI NAGAR\b/, 'Jyoti Nagar'],
  [/\bKASAK CIRCLE\b|\bKASAK\b/, 'Kasak Circle'],
  [/\bMAKTAMPUR PATIYA\b/, 'Maktampur Patiya'],
  [/\bMAKTAMPUR\b/, 'Maktampur'],
  [/\bSHITAL CIRCLE\b/, 'Shital Circle'],
  [/\bSHRAVAN CHOWKDI\b/, 'Shravan Chowkdi'],
  [/\bNANDELAV CIRCLE\b/, 'Nandelav Circle'],
  [/\bABC CHOWKDI\b/, 'ABC Chowkdi'],
  [/\bMULAD CHOWKDI\b/, 'Mulad Chowkdi'],
  [/\bRAJPIPLA CHOWKDI\b/, 'Rajpipla Chowkdi'],
  [/\bVALIYA CHOWKDI\b/, 'Valiya Chowkdi'],
  [/\bMANDWA HIGHWAY\b/, 'Mandwa Highway'],
  [/\bMANDWA\b/, 'Mandwa'],
  [/\bSHERPURA\b/, 'Sherpura'],
  [/\bCROMA\b/, 'Croma'],
  [/\bD MART\b/, 'D-Mart'],
  [/\bCOLLEGE ROAD\b/, 'College Road'],
  [/\bNARMADA COLLEGE\b/, 'Narmada College'],
  [/\bCOLLEGE CAMPUS\b|\bCOLLEGE\b|\bCAMPUS\b/, 'College Campus'],
  [/\bBHARUCH STATION\b/, 'Bharuch Station'],
  [/\bBHARUCH\b/, 'Bharuch'],
  [/\bSTATION\b/, 'Station'],
  [/\bHOTEL HYATT\b/, 'Hotel Hyatt'],
  [/\bHOTEL ASHISH\b/, 'Hotel Ashish'],
  [/\bAANAND RESTAURANT\b/, 'Aanand Restaurant'],
  [/\bMADHORAM P PLOT\b/, 'Madhoram P. Plot'],
  [/\bSAI MANDIR\b/, 'Sai Mandir'],
  [/\bCHAMUNDA MANDIR\b/, 'Chamunda Mandir'],
  [/\bTULSIDHAM\b/, 'Tulsidham'],
  [/\bINOX\b/, 'INOX'],
  [/\bSHUBHAM K MART\b/, 'Shubham K. Mart'],
  [/\bMAHAVIR TURNING\b/, 'Mahavir Turning'],
  [/\bPUSHTI HOSPITAL\b/, 'Pushti Hospital'],
  [/\bSLD NIRVAN\b/, 'SLD Nirvan'],
  [/\bAGRIM HEIGHTS\b/, 'Agrim Heights'],
  [/\bMAHARSHI\b/, 'Maharshi'],
  [/\bRK COUNTY\b/, 'RK County'],
  [/\bRANG TOWNSHIP\b/, 'Rang Township'],
  [/\bVENEZIA SKY\b/, 'Venezia Sky'],
  [/\bGOLDEN RESIDENCY\b/, 'Golden Residency'],
  [/\bMAPLE SKYDECK\b/, 'Maple Skydeck'],
  [/\bOTHER SOCIETY\b/, 'Other Society'],
  [/\bPICKUP POINT\b/, 'Pickup Point'],
  [/\bTRANSPORT OFFICE\b/, 'Transport Office'],
];

const placePattern = new RegExp(
  PLACE_REGEX_MAP.map(([re]) => re.source.replace(/^\\b/, '')).join('|').replace(/\|/g, '|'),
  'g'
);

// Build clean boundary-safe alternation regex from PLACE_REGEX_MAP
const placeMasterRegex = new RegExp(
  `(?:${PLACE_REGEX_MAP.map(([re]) => re.source).join('|')})`,
  'g'
);

const verbPattern =
  /\b(?:OPADSE|OPDECHE|NIKDI_GAII|AAVSE|AAVI_JAWANO|AAVVANO|BESWANU|CANCEL(?:LED|ED)?|CHALU_CHE|EXCHANGE_MA|LATE_THASE|TRAFFIC_JAM|RAH_JOWA_NAHI|OBHA_REHWANO|EXTRA_BUS|SAHKAR_VINANTI|SADO_CALL|JAGAH_NAHI)\b/g;

const negativePattern = /\bNAHI\b/;

type Action =
  | 'depart'
  | 'departing_now'
  | 'departed'
  | 'arrive'
  | 'student_come'
  | 'board'
  | 'cancel'
  | 'uncancel'
  | 'running'
  | 'replace'
  | 'late'
  | 'traffic'
  | 'no_wait'
  | 'stand_stop'
  | 'no_call'
  | 'sado_call'
  | 'extra_bus'
  | 'cooperate'
  | 'no_space'
  | 'fees_pay';

interface Place {
  name: string;
  relation: 'from' | 'to' | 'at' | 'near';
}

interface Clause {
  source: string;
  buses: string[];
  transfers: { from: string; to: string }[];
  replacement?: { oldBus: string; newBus: string };
  routes: string[];
  places: Place[];
  studentPlaces: string[];
  studentRange: boolean;
  times: string[];
  day?: 'today' | 'tomorrow' | 'from_tomorrow' | 'from_today' | 'daily';
  returning: boolean;
  regular: boolean;
  bothBuses: boolean;
  earlyMinutes?: number;
  earlyGeneral: boolean;
  durationText?: { en: string; hi: string; gu: string };
  shift?: 'first' | 'second';
  studentSide?: string;
  allStudents?: boolean;
  noStudent?: boolean;
  action?: Action;
  negative: boolean;
  count?: number;
  uncertain: boolean;
}

export function busNumbers(input: string): string[] {
  const text = normalizeMessage(input)
    .replace(datePattern, '')
    .replace(routePattern, '')
    .replace(clockPattern, '');
  return unique(
    [...text.matchAll(/\b\d{3,4}\b/g)]
      .filter((m) => {
        const before = text.slice(0, m.index);
        const after = text.slice(m.index! + m[0].length);
        return (
          !/(?:YEAR|DATE|PHONE|MOBILE|RS|INR)\s*$/.test(before) &&
          !/^\s*(?:RS|RUPEES|MINUTES|MIN|KM)\b/.test(after)
        );
      })
      .map((m) => m[0])
  );
}

export function messageTimes(input: string): string[] {
  const text = normalizeMessage(input).replace(datePattern, '').replace(routePattern, '');
  return unique(
    [...text.matchAll(clockPattern)].map((m, index, matches) => {
      const parts = m[0].match(/^(\d{1,2})(?:[:/.](\d{2}))?\s*([AP]M)?$/)!;
      const hours = Number(parts[1]);
      const minutes = parts[2] || '00';
      // Use a nearby period only; explicit AM/PM always wins. Never infer from a return trip.
      const start = index ? matches[index - 1].index! + matches[index - 1][0].length : 0;
      const end = matches[index + 1]?.index ?? text.length;
      const before = text.slice(start, m.index);
      const after = text.slice(m.index! + m[0].length, end);
      const period =
        before.match(/\b(SAVARE|SAVAR|MORNING|SANJE|SANJ|EVENING|BAPORE|AFTERNOON|RATRE|NIGHT)\s*$/)?.[1] ||
        after.match(/^\s*(SAVARE|SAVAR|MORNING|SANJE|SANJ|EVENING|BAPORE|AFTERNOON|RATRE|NIGHT)\b/)?.[1];
      let meridiem = parts[3];
      if (!meridiem && hours > 0 && hours <= 12 && period) {
        meridiem = /SAVAR|MORNING/.test(period)
          ? 'AM'
          : /RATRE|NIGHT/.test(period) && hours < 6
            ? 'AM'
            : 'PM';
      }
      if (hours === 0 || hours > 12) {
        return `${hours === 0 ? 12 : hours - 12}:${minutes} ${hours === 0 ? 'AM' : 'PM'}`;
      }
      return `${hours}:${minutes}${meridiem ? ` ${meridiem}` : ''}`;
    })
  );
}

function resolvePlaceName(matched: string): string {
  for (const [re, label] of PLACE_REGEX_MAP) {
    if (re.test(matched)) return label;
  }
  return matched;
}

function placesIn(text: string): Place[] {
  return [...text.matchAll(placeMasterRegex)].map((m) => {
    const tail = text.slice(m.index! + m[0].length);
    const head = text.slice(0, m.index);
    const relation: Place['relation'] =
      /^\s*THI\b/.test(tail) || /\bFROM\s*$/.test(head)
        ? 'from'
        : /^\s*(?:SUDHI|TARAF)\b/.test(tail) || /\bTO\s*$/.test(head)
          ? 'to'
          : /^\s*PASE\b/.test(tail)
            ? 'near'
            : 'at';
    return { name: resolvePlaceName(m[0]), relation };
  });
}

export function messageLocations(input: string): string[] {
  return unique(placesIn(normalizeMessage(input)).map((p) => p.name));
}

function transferPairs(text: string): { from: string; to: string }[] {
  if (!/\bBESWANU\b/.test(text) || negativePattern.test(text)) return [];
  const pairs: { from: string; to: string }[] = [];
  const re =
    /\b(\d{3,4}(?:\s*(?:\/|,|AND|ANE|&)\s*\d{3,4})*)\s+NA\s+STUDENT(?:\s+NE)?\b(?:(?!\bSTUDENT\b|[;.!?]).)*?\b(\d{3,4}(?:\s*(?:\/|,|AND|ANE|OR|&)\s*\d{3,4})*)\s+MA\b/g;
  for (const m of text.matchAll(re)) {
    const fromList = busNumbers(m[1]);
    const toList = busNumbers(m[2]);
    for (const from of fromList) {
      for (const to of toList) {
        if (from !== to) pairs.push({ from, to });
      }
    }
  }
  return pairs;
}

function hasPredicate(text: string): boolean {
  // EXCHANGE_MA needs the following replacement bus/verb, so don't split immediately after EXCHANGE_MA.
  const withoutIncompleteExchange = text.replace(/\bEXCHANGE_MA\s*$/, '');
  return (
    new RegExp(verbPattern.source).test(withoutIncompleteExchange) ||
    /\b(?:CALL\s+KARWO|FEES\s+PAY\s+KAREDE)\b/.test(withoutIncompleteExchange)
  );
}

// Split only at sentence/conjunction boundaries after a completed predicate; handle Imran's mid-clause dots & multi-bus timing tables.
function splitClauses(text: string): string[] {
  const normalizedDots = text.replace(/(?<=\d)\.(?=\d)/g, ':');
  const majorSegments = normalizedDots
    .split(/(?:[!;\n]+|(?<=\?)\s+|\s+\bAETLE\b\s+)/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Within each major segment, split on "." only when the left side already has a predicate.
  const dotResolved: string[] = [];
  for (const seg of majorSegments) {
    const dotParts = seg.split(/\.+/).map((p) => p.trim()).filter(Boolean);
    let buffer = '';
    for (const part of dotParts) {
      if (!buffer) {
        buffer = part;
      } else if (hasPredicate(buffer.split(/\b(?:AND|ANE|BUT|PAN)\b/).at(-1) || '')) {
        // Check if `part` is a pure trailing time addendum (e.g. "TIMING 6/35") for the previous verb clause
        const partHasVerb = hasPredicate(part);
        const partBuses = busNumbers(part);
        const partPlaces = placesIn(part);
        const partTimes = messageTimes(part);
        if (
          !partHasVerb &&
          partBuses.length === 0 &&
          partPlaces.length === 0 &&
          partTimes.length === 1 &&
          messageTimes(buffer).length === 0 &&
          /^(?:TIME|TIMING)?\s*(?:[01]?\d|2[0-3])[:/.][0-5]\d(?:\s*[AP]M)?(?:\s+VAGE)?$/.test(part)
        ) {
          buffer = `${buffer} ${part}`;
        } else if (
          !partHasVerb &&
          partBuses.length >= 1 &&
          partPlaces.length === 0 &&
          partTimes.length === 0 &&
          busNumbers(buffer).length === 0 &&
          /^(?:BUS\s+)?(?:NO\s+)?\d{3,4}(?:\s+(?:AND|ANE|&)\s+\d{3,4})*$/.test(part)
        ) {
          buffer = `${buffer} ${part}`;
        } else {
          dotResolved.push(buffer);
          buffer = part;
        }
      } else {
        buffer = `${buffer} ${part}`;
      }
    }
    if (buffer) dotResolved.push(buffer);
  }

  // Merge standalone cross-newline "TIME 6/35" or "BUS NO 0444" addendum with previous predicate clause
  const mergedLines: string[] = [];
  for (const seg of dotResolved) {
    const prev = mergedLines[mergedLines.length - 1];
    if (
      prev &&
      hasPredicate(prev) &&
      !hasPredicate(seg) &&
      busNumbers(seg).length === 0 &&
      placesIn(seg).length === 0 &&
      messageTimes(seg).length === 1 &&
      messageTimes(prev).length === 0 &&
      /^(?:TIME|TIMING)\s+/.test(seg)
    ) {
      mergedLines[mergedLines.length - 1] = `${prev} ${seg}`;
      continue;
    }
    mergedLines.push(seg);
  }

  // Split conjunctions after completed predicates, plus count+verb followed immediately by per-bus schedule items
  const conjoined: string[] = [];
  for (const sentence of mergedLines) {
    // e.g. "TAVRA THI KALE 3 BUS AAVSE 4411 TAVRA THI 6/55 ..." or "... OPADSE TAVRA SIDE NA STUDENT ..."
    const splitImplicit = sentence
      .replace(
        /\b((?:\d{1,2}|EK|BE)\s+BUS\s+(?:AAVSE|OPADSE))\s+(?=(?:(?:[A-Z]+\s+){1,3}THI\s+)?\d{3,4}\b)/g,
        '$1\n'
      )
      .replace(
        /\b(OPADSE|AAVSE|AAVVANO)\s+(?=(?:(?:[A-Z]+\s+){1,3}(?:SIDE\s+)?NA\s+STUDENT|DAREK\s+STUDENT|KOI(?:\s+BHI)?\s+STUDENT|16\/[123]\s+(?:NA\s+)?STUDENT|(?:FIRST|SECOND)\s+SHIFT)\b)/g,
        '$1\n'
      );
    for (const sub of splitImplicit.split('\n')) {
      let start = 0;
      for (const m of sub.matchAll(/\s+(?:AND|ANE|BUT|PAN|&)\s+|,\s*/g)) {
        if (hasPredicate(sub.slice(start, m.index))) {
          conjoined.push(sub.slice(start, m.index).trim());
          start = m.index! + m[0].length;
        }
      }
      conjoined.push(sub.slice(start).trim());
    }
  }

  // Expand per-bus schedule tables ("0088 TIMING 6/55 7460 TIMING 7/00") and repeated origin lists
  let lastActionVerb: 'AAVSE' | 'OPADSE' | undefined;
  let lastDefaultOrigin: string | undefined;

  return conjoined.filter(Boolean).flatMap((piece) => {
    const pieceBuses = busNumbers(piece);
    const pieceTimes = messageTimes(piece);
    const pieceVerbs = [...piece.matchAll(verbPattern)];

    if (
      pieceVerbs.length === 1 &&
      pieceBuses.length <= 1 &&
      (pieceVerbs[0][0] === 'AAVSE' || pieceVerbs[0][0] === 'OPADSE')
    ) {
      lastActionVerb = pieceVerbs[0][0];
      const fromPlaces = placesIn(piece).filter((p) => p.relation === 'from');
      if (fromPlaces.length === 1) lastDefaultOrigin = fromPlaces[0].name;
    }

    // Trailing bus numbers after a count+verb (e.g. "AAJE 2 BUS AAVSE. 0088 AND 7431")
    if (
      pieceVerbs.length === 0 &&
      pieceTimes.length === 0 &&
      pieceBuses.length >= 1 &&
      placesIn(piece).length === 0 &&
      lastActionVerb &&
      /^(?:BUS\s+)?(?:NO\s+)?\d{3,4}(?:\s+(?:AND|ANE|&)\s+\d{3,4})*$/.test(piece)
    ) {
      return [`${piece} ${lastActionVerb}`];
    }

    // 1) Multi-bus 1-to-1 timing list (no STUDENT transfer, N buses == N raw times, N >= 2)
    const rawTimeCount = piece.replace(datePattern, '').replace(routePattern, '').match(clockPattern)?.length ?? 0;
    if (
      pieceBuses.length >= 2 &&
      pieceBuses.length === rawTimeCount &&
      !/\bSTUDENT\b/.test(piece) &&
      !negativePattern.test(piece) &&
      (pieceVerbs.length === 0 || (pieceVerbs.length === 1 && (pieceVerbs[0][0] === 'AAVSE' || pieceVerbs[0][0] === 'OPADSE')))
    ) {
      const strippedVerb = pieceVerbs.length === 1 ? piece.slice(0, pieceVerbs[0].index).trim() : piece;
      const fallbackVerb = pieceVerbs.length === 1 ? pieceVerbs[0][0] : lastActionVerb;
      if (fallbackVerb) {
        const itemRe =
          /(?:^|\s+(?:AND|ANE|&)\s+|\s+)(?:(?:[A-Z]+\s+){1,3}THI\s+)?(?:BUS\s+(?:NO\s+)?)?\d{3,4}(?:(?!(?:\b\d{3,4}\b)).)*?(?:[01]?\d|2[0-3])[:/.][0-5]\d(?:\s*[AP]M)?(?:\s+VAGE)?/g;
        const items = [...strippedVerb.matchAll(itemRe)].map((m) =>
          m[0].replace(/^\s*(?:AND|ANE|&)\s+/i, '').trim()
        );
        if (items.length === pieceBuses.length) {
          return items.map((item) => {
            const itemPlaces = placesIn(item);
            const originPrefix =
              itemPlaces.length === 0 && lastDefaultOrigin
                ? `${lastDefaultOrigin.toUpperCase().replace('-', '')} THI `
                : '';
            return `${originPrefix}${item} ${fallbackVerb}`.trim();
          });
        }
      }
    }

    // 2) Repeated origin-before-fleet lists sharing a single final predicate
    const origins = [...piece.matchAll(/\b(?:BYPASS|TAVRA|COLLEGE|CAMPUS|BHARUCH|STATION)\s+THI\b/g)];
    if (
      origins.length > 1 &&
      pieceVerbs.length === 1 &&
      !negativePattern.test(piece) &&
      pieceTimes.length === 0 &&
      pieceVerbs[0].index! > origins.at(-1)!.index! &&
      !/\bSTUDENT\b/.test(piece) &&
      busNumbers(piece.slice(0, origins[0].index)).length === 0
    ) {
      const ending = piece.slice(pieceVerbs[0].index);
      return origins.map(
        (origin, i) =>
          `${i === 0 ? piece.slice(0, origin.index) : ''}${piece.slice(origin.index, origins[i + 1]?.index)}${
            i < origins.length - 1 ? ` ${ending}` : ''
          }`
      );
    }

    return [piece];
  });
}

// Strict whitelist of understood vocabulary; unknown words intentionally force "Please verify".
const knownWords = new Set(
  (
    'KALE AAJE DAILY BUS NO NUMBER NA NI NE MA THI PAR PASE SUDHI TARAF SIDE ROAD ' +
    'STUDENT ROUTE ALL BADHA AA DAREK KOI BHI NEW FORM LAY JAY AAVINE OFFICE TRANSPORT ' +
    'OPADSE OPDECHE NIKDI_GAII AAVSE AAVI_JAWANO AAVVANO BESWANU PADSE NAHI ' +
    'CANCEL CANCELLED CANCELED CHALU_CHE EXCHANGE_MA LATE_THASE TRAFFIC_JAM FULL ' +
    'RAH_JOWA_NAHI OBHA_REHWANO EXTRA_BUS SAHKAR_VINANTI SADO_CALL JAGAH_NAHI ' +
    'RETURN REGULAR TIME TIMING VAGE VEHLE MINITE DAYS WEEK MATE BANNEV ' +
    'FIRST SECOND SHIFT EXAM HOWATHI STOP PICKUP POINT ' +
    'CALL WHATSAPP KARWO KARJO GROUP REMOVE KARI DEWA ' +
    'FEES BAKI PAY KAREDE JE AE HOY CHE HAI ONLY MONDAY TUESDAY ' +
    'AT FROM TO AND ANE OR BUT PAN AETLE WILL THE IS ARE IN FOR PLEASE ' +
    'BYPASS TAVRA PARKING ZADESHWAR CHOWKDI GAM JYOTI NAGAR KASAK CIRCLE MAKTAMPUR PATIYA ' +
    'SHITAL SHRAVAN NANDELAV ABC MULAD RAJPIPLA VALIYA MANDWA HIGHWAY SHERPURA CROMA ' +
    'D MART COLLEGE NARMADA CAMPUS BHARUCH STATION HOTEL HYATT ASHISH AANAND RESTAURANT ' +
    'MADHORAM P PLOT SAI MANDIR CHAMUNDA TULSIDHAM INOX SHUBHAM K MART MAHAVIR TURNING ' +
    'PUSHTI HOSPITAL SLD NIRVAN AGRIM HEIGHTS MAHARSHI RK COUNTY RANG TOWNSHIP ' +
    'VENEZIA SKY GOLDEN RESIDENCY MAPLE SKYDECK OTHER SOCIETY ' +
    'SAVARE SAVAR MORNING SANJE SANJ EVENING BAPORE AFTERNOON RATRE NIGHT AM PM EK BE'
  ).split(' ')
);

function clausesFor(input: string): Clause[] {
  const text = normalizeMessage(input);
  let day: Clause['day'];
  return splitClauses(text).map((source) => {
    if (/\bKALE\s+THI\b/.test(source)) day = 'from_tomorrow';
    else if (/\bAAJE\s+THI\b/.test(source)) day = 'from_today';
    else if (/\bDAILY\b/.test(source)) day = 'daily';
    else if (/\bKALE\b/.test(source)) day = 'tomorrow';
    else if (/\bAAJE\b/.test(source)) day = 'today';

    const verbs = [...source.matchAll(verbPattern)].map((m) => m[0]);
    const negative = negativePattern.test(source);
    const cancel = verbs.some((v) => v.startsWith('CANCEL'));

    let replacement: Clause['replacement'];
    const exMatch = source.match(/\b(\d{3,4})\s+NA\s+EXCHANGE_MA\s+(\d{3,4})\b/);
    if (exMatch) {
      replacement = { oldBus: exMatch[1], newBus: exMatch[2] };
    }

    let action: Action | undefined;
    if (cancel) action = negative ? 'uncancel' : 'cancel';
    else if (replacement || verbs.includes('EXCHANGE_MA')) action = 'replace';
    else if (verbs.includes('RAH_JOWA_NAHI')) action = 'no_wait';
    else if (verbs.includes('OBHA_REHWANO')) action = 'stand_stop';
    else if (verbs.includes('LATE_THASE')) action = 'late';
    else if (verbs.includes('TRAFFIC_JAM')) action = 'traffic';
    else if (verbs.includes('CHALU_CHE')) action = 'running';
    else if (verbs.includes('OPDECHE')) action = 'departing_now';
    else if (verbs.includes('NIKDI_GAII')) action = 'departed';
    else if (verbs.includes('EXTRA_BUS')) action = 'extra_bus';
    else if (verbs.includes('SAHKAR_VINANTI')) action = 'cooperate';
    else if (verbs.includes('SADO_CALL')) action = 'sado_call';
    else if (verbs.includes('JAGAH_NAHI')) action = 'no_space';
    else if (/\bCALL\s+KARWO\s+NAHI\b/.test(source)) action = 'no_call';
    else if (/\bFEES\b/.test(source) && /\bPAY\s+KAREDE\b/.test(source)) action = 'fees_pay';
    else if (verbs.includes('BESWANU')) action = 'board';
    else if (verbs.includes('AAVI_JAWANO')) action = 'student_come';
    else if (verbs.includes('AAVVANO')) action = 'student_come';
    else if (verbs.includes('OPADSE')) action = 'depart';
    else if (verbs.includes('AAVSE')) action = 'arrive';

    const countMatch = source
      .replace(clockPattern, '')
      .match(/\b(EK|BE|\d{1,2})\s+BUS\b|\bBUS\s+(EK|BE|\d{1,2})\b/);
    const countToken = countMatch?.[1] || countMatch?.[2];
    const count = countToken
      ? countToken === 'EK'
        ? 1
        : countToken === 'BE'
          ? 2
          : Number(countToken)
      : undefined;

    const earlyMinMatch = source.match(/\b(\d{1,2})\s+MINITE\s+VEHLE\b/);
    const earlyMinutes = earlyMinMatch ? Number(earlyMinMatch[1]) : undefined;
    const earlyGeneral = !earlyMinutes && /\bVEHLE\b/.test(source);

    let durationText: Clause['durationText'];
    const durDays = source.match(/\b(\d{1,2})\s+DAYS\s+MATE\b/);
    const durWeeks = source.match(/\b(\d{1,2})\s+WEEK\s+MATE\b/);
    if (durDays) {
      const n = Number(durDays[1]);
      durationText = {
        en: `for ${n} day${n > 1 ? 's' : ''}`,
        hi: `${n} दिन के लिए`,
        gu: `${n} દિવસ માટે`,
      };
    } else if (durWeeks) {
      const n = Number(durWeeks[1]);
      durationText = {
        en: `for ${n} week${n > 1 ? 's' : ''}`,
        hi: `${n} सप्ताह के लिए`,
        gu: `${n} અઠવાડિયા માટે`,
      };
    }

    const routes = unique([...source.matchAll(routePattern)].map((m) => m[0]));
    const times = messageTimes(source);
    const buses = busNumbers(source);
    const transfers = transferPairs(source);
    const places = placesIn(source);

    // Detect place-based student origin (e.g., "KASAK NA AND MAKTAMPOR NA STUDENT 7276 MA BESWANU")
    const studentPlaces: string[] = [];
    let studentRange = false;
    const studentQualifierMatch = source.match(/^(.+?)\bNA\s+STUDENT\b/);
    if (studentQualifierMatch && transfers.length === 0) {
      const qPlaces = placesIn(studentQualifierMatch[1]);
      studentRange =
        qPlaces.length === 2 &&
        qPlaces[0].relation === 'from' &&
        (qPlaces[1].relation === 'to' || /\bSUDHI\b/.test(studentQualifierMatch[1]));
      for (const p of qPlaces) {
        if (!studentPlaces.includes(p.name)) studentPlaces.push(p.name);
      }
    }

    const shift: Clause['shift'] = /\bFIRST\s+SHIFT\b/.test(source)
      ? 'first'
      : /\bSECOND\s+SHIFT\b/.test(source)
        ? 'second'
        : undefined;
    const allStudents = /\bDAREK\s+STUDENT\b/.test(source);
    const noStudent = /\bKOI(?:\s+BHI)?\s+STUDENT\b/.test(source);
    const studentSide = source.match(/\b(TAVRA)\s+SIDE\b/)?.[1];

    // Check unknown words (strip underscore-joined known tokens first)
    const tokenWords = source
      .replace(clockPattern, '')
      .replace(routePattern, '')
      .match(/[\p{L}_]+/gu);
    const unknown = tokenWords?.filter((word) => !knownWords.has(word)) || [];

    const invalidTime = [...source.replace(routePattern, '').matchAll(/\b(\d{1,2})[:/.](\d{1,2})(?:\s*([AP]M))?\b/g)].some(
      (m) =>
        Number(m[1]) > 23 ||
        Number(m[2]) > 59 ||
        m[2].length !== 2 ||
        (m[3] && (Number(m[1]) < 1 || Number(m[1]) > 12))
    );

    const unassignedNumbers = source
      .replace(clockPattern, '')
      .replace(routePattern, '')
      .replace(/\b\d{3,4}\b/g, '')
      .replace(/\b(?:\d{1,2}\s+BUS|BUS\s+\d{1,2})\b/g, '')
      .replace(/\b\d{1,2}\s+MINITE\s+VEHLE\b/g, '')
      .replace(/\b\d{1,2}\s+(?:DAYS|WEEK)\s+MATE\b/g, '');

    const hasStudentSubject =
      transfers.length > 0 ||
      routes.length > 0 ||
      studentPlaces.length > 0 ||
      Boolean(shift) ||
      allStudents ||
      noStudent ||
      Boolean(studentSide);

    // Distinct verb conflict check (allow late + traffic together, or exchange + arrive together)
    const nonMetaVerbs = new Set(
      verbs.filter((v) => v !== 'AAVSE' || !replacement)
    );
    const conflictingVerbs =
      nonMetaVerbs.size > 1 &&
      !(nonMetaVerbs.has('LATE_THASE') && nonMetaVerbs.has('TRAFFIC_JAM') && nonMetaVerbs.size === 2);

    const uncertain =
      unknown.length > 0 ||
      !action ||
      (action === 'replace' && !replacement) ||
      times.length > 1 ||
      datePattern.test(source) ||
      invalidTime ||
      source.includes('?') ||
      /\d/.test(unassignedNumbers) ||
      (places.filter((p) => p.relation === 'from').length > 1 && studentPlaces.length === 0) ||
      conflictingVerbs ||
      (action === 'board' && /\bSTUDENT\b/.test(source) && !hasStudentSubject) ||
      (/\bKALE\b/.test(source) && /\bAAJE\b/.test(source));

    datePattern.lastIndex = 0;

    return {
      source,
      buses,
      transfers,
      replacement,
      routes,
      places,
      studentPlaces,
      studentRange,
      times,
      day,
      returning: /\bRETURN\b/.test(source),
      regular: /\bREGULAR\b/.test(source),
      bothBuses: /\bBANNEV\b/.test(source),
      earlyMinutes,
      earlyGeneral,
      durationText,
      shift,
      studentSide,
      allStudents,
      noStudent,
      action,
      negative,
      count,
      uncertain,
    };
  });
}

export function messageTransfers(input: string): { from: string; to: string }[] {
  return clausesFor(input).flatMap((c) => (c.uncertain ? [] : c.transfers));
}

export function analyzeMessage(input: string): ExtractedBusInfo {
  const clauses = clausesFor(input);
  const safe = clauses.filter((c) => !c.uncertain);
  const transfers = safe.flatMap((c) => c.transfers);
  const actions: string[] = [];

  if (safe.some((c) => (c.action === 'depart' || c.action === 'departing_now') && !c.negative))
    actions.push('Departure (ઉપડશે)');
  if (safe.some((c) => c.action === 'departed')) actions.push('Already Departed (નીકળી ગઈ)');
  if (safe.some((c) => c.action === 'arrive' && !c.negative)) actions.push('Arrival (આવશે)');
  if (safe.some((c) => c.action === 'board' && !c.negative)) actions.push('Boarding (બેસવાનું)');
  if (safe.some((c) => c.action === 'replace')) actions.push('Bus Replacement (એક્સચેન્જ)');
  if (safe.some((c) => c.action === 'late' || c.action === 'traffic'))
    actions.push('Traffic / Delay (ટ્રાફિક / લેટ)');
  if (safe.some((c) => c.action === 'running')) actions.push('Bus Running (ચાલુ છે)');

  const busWillNotCome = safe.some(
    (c) => c.action === 'cancel' || (c.action === 'arrive' && c.negative)
  );
  if (busWillNotCome) actions.push('Bus Cancelled / Not Coming (બસ નહીં આવે)');

  const times = unique(clauses.flatMap((c) => c.times));
  const days = unique(clauses.map((c) => c.day).filter(Boolean));
  const notes = transfers.map((t) => `Students from bus ${t.from} must board bus ${t.to}.`);
  for (const c of safe) {
    if (c.replacement) {
      notes.push(`Bus ${c.replacement.newBus} is replacing bus ${c.replacement.oldBus}.`);
    }
    if (c.routes.length > 0 && c.buses.length > 0) {
      notes.push(`Route ${c.routes.join(', ')} assigned to bus ${c.buses.join(', ')}.`);
    }
  }
  if (times.some((t) => !/[AP]M$/.test(t))) {
    notes.push('AM/PM is not specified; times are preserved without guessing.');
  }
  if (clauses.some((c) => c.uncertain)) {
    notes.push('Some clauses could not be reliably interpreted. Check the original wording shown in the translation.');
  }
  if (days.length > 1) notes.push('Different clauses refer to different days.');

  const dayLabel =
    days.length === 1
      ? days[0] === 'tomorrow'
        ? 'Tomorrow (કાલે)'
        : days[0] === 'from_tomorrow'
          ? 'From Tomorrow (કાલથી)'
          : days[0] === 'daily'
            ? 'Daily (રોજ)'
            : days[0] === 'from_today'
              ? 'From Today (આજથી)'
              : 'Today (આજે)'
      : null;

  return {
    busNumbers: busNumbers(input),
    transfers,
    locations: messageLocations(input),
    times,
    date: dayLabel,
    actions,
    isReturnJourney: safe.some((c) => c.returning),
    busWillNotCome,
    isRegularTime: safe.some((c) => c.regular),
    // Parsing coverage is a heuristic, not a measured probability of correctness.
    confidenceScore: clauses.length ? Math.round((95 * safe.length) / clauses.length) : 0,
    notes,
  };
}

function renderClause(c: Clause, lang: TargetLanguage): string {
  const i = lang === 'en' ? 0 : lang === 'hi' ? 1 : 2;
  const pick = (en: string, hi: string, gu: string) => [en, hi, gu][i];

  if (c.uncertain) {
    return (
      pick(
        'Please verify this part of the original message',
        'मूल संदेश के इस हिस्से की पुष्टि करें',
        'મૂળ સંદેશના આ ભાગની પુષ્ટિ કરો'
      ) + `: “${c.source}”`
    );
  }

  const day =
    c.day === 'tomorrow'
      ? pick('Tomorrow, ', 'कल, ', 'કાલે, ')
      : c.day === 'from_tomorrow'
        ? pick('From tomorrow, ', 'कल से, ', 'કાલથી, ')
        : c.day === 'today'
          ? pick('Today, ', 'आज, ', 'આજે, ')
          : c.day === 'from_today'
            ? pick('From today, ', 'आज से, ', 'આજથી, ')
            : c.day === 'daily'
              ? pick('Daily, ', 'रोज़ाना, ', 'રોજ, ')
              : '';

  const durationPrefix = c.durationText ? `${c.durationText[lang]}, ` : '';
  const returning = c.returning
    ? pick('during the return journey, ', 'वापसी के सफर में, ', 'પરત મુસાફરીમાં, ')
    : '';
  const joiner = pick(' and ', ' और ', ' અને ');
  const plural = c.buses.length > 1 || (c.count ?? 1) > 1 || c.bothBuses;

  const subject = c.buses.length
    ? (c.bothBuses ? pick('both ', 'दोनों ', 'બંને ') : '') +
      pick(plural ? 'buses ' : 'bus ', 'बस ', 'બસ ') +
      c.buses.join(joiner)
    : c.count
      ? `${c.count} ${pick(plural ? 'buses' : 'bus', plural ? 'बसें' : 'बस', plural ? 'બસો' : 'બસ')}`
      : pick('the bus', 'बस', 'બસ');

  const formatPlaces = (placeList: Place[], forceAt = false) =>
    placeList
      .map((p) => {
        const name = (PLACE_DISPLAY[p.name] || [p.name, p.name, p.name])[i];
        const relation = forceAt ? 'at' : p.relation;
        if (i === 0) {
          if (relation === 'near') return ` near ${name}`;
          if (relation === 'to') return ` up to ${name}`;
          return ` ${relation} ${name}`;
        }
        if (relation === 'from') return ` ${name} ${pick('', 'से', 'થી')}`;
        if (relation === 'to') return ` ${name} ${pick('', 'तक', 'સુધી')}`;
        if (relation === 'near') return ` ${name} ${pick('', 'के पास', 'પાસે')}`;
        return ` ${name} ${pick('', 'पर', 'પર')}`;
      })
      .join('');

  // Exclude student-origin places from boarding destination places when already rendered as student origin
  const boardingPlaces = c.studentPlaces.length
    ? c.places.filter((p) => !c.studentPlaces.includes(p.name))
    : c.places;

  const places = formatPlaces(
    c.action === 'board' ? boardingPlaces : c.places,
    c.action === 'board' && c.studentPlaces.length === 0
  );

  const time = c.times.length
    ? pick(` at ${c.times[0]}`, ` ${c.times[0]} बजे`, ` ${c.times[0]} વાગ્યે`)
    : c.regular
      ? pick(' at the regular scheduled time', ' नियमित समय पर', ' નિયમિત સમયે')
      : '';

  const earlySuffix = c.earlyMinutes
    ? pick(` ${c.earlyMinutes} minutes early`, ` ${c.earlyMinutes} मिनट पहले`, ` ${c.earlyMinutes} મિનિટ વહેલી`)
    : c.earlyGeneral
      ? pick(' early', ' जल्दी', ' વહેલી')
      : '';

  let body: string;

  if (c.action === 'replace' && c.replacement) {
    body = pick(
      `bus ${c.replacement.newBus} will arrive in replacement of bus ${c.replacement.oldBus}${places}${time}`,
      `बस ${c.replacement.oldBus} के बदले${places}${time} बस ${c.replacement.newBus} आएगी`,
      `બસ ${c.replacement.oldBus} ના બદલે${places}${time} બસ ${c.replacement.newBus} આવશે`
    );
  } else if (c.action === 'no_wait') {
    body = pick(
      'the bus will not wait for any student',
      'बस किसी भी छात्र का इंतज़ार नहीं करेगी',
      'બસ કોઈપણ વિદ્યાર્થીની રાહ જોશે નહીં'
    );
  } else if (c.action === 'stand_stop') {
    const loc = c.places.length
      ? formatPlaces(c.places, false)
      : pick(' at the stop', ' स्टॉप पर', ' સ્ટોપ પર');
    body = pick(
      `students must wait${loc}`,
      `छात्रों को${loc} खड़ा रहना होगा`,
      `વિદ્યાર્થીઓએ${loc} ઊભા રહેવાનું રહેશે`
    );
  } else if (c.action === 'no_call') {
    const isWa = /\bWHATSAPP\b/.test(c.source);
    body = isWa
      ? pick(
          'no student should make a WhatsApp call',
          'कोई भी छात्र व्हाट्सएप कॉल न करें',
          'કોઈપણ વિદ્યાર્થીએ વોટ્સએપ કોલ કરવો નહીં'
        )
      : pick(
          'no student should call',
          'कोई भी छात्र कॉल न करें',
          'કોઈપણ વિદ્યાર્થીએ કોલ કરવો નહીં'
        );
  } else if (c.action === 'sado_call') {
    body = pick(
      'please make a regular phone call',
      'कृपया साधारण फोन कॉल करें',
      'કૃપા કરીને સાદો કોલ કરજો'
    );
  } else if (c.action === 'fees_pay') {
    body = pick(
      'students whose fees are pending must pay their fees',
      'जिन छात्रों की फीस बाकी है, वे अपनी फीस भर दें',
      'જે વિદ્યાર્થીઓની ફી બાકી છે તેઓ ફી ભરી દે'
    );
  } else if (c.action === 'extra_bus') {
    body = pick(
      'an extra bus has been arranged',
      'एक अतिरिक्त बस की व्यवस्था की गई है',
      'એક્સ્ટ્રા બસની વ્યવસ્થા કરવામાં આવી છે'
    );
  } else if (c.action === 'cooperate') {
    body = pick(
      'your cooperation is requested',
      'आपसे सहयोग की विनती है',
      'સહકાર આપવા વિનંતી છે'
    );
  } else if (c.action === 'no_space') {
    body = pick(
      `there is no space in the ${c.shift === 'second' ? 'second-shift ' : c.shift === 'first' ? 'first-shift ' : ''}bus`,
      `${c.shift === 'second' ? 'दूसरी शिफ्ट की ' : c.shift === 'first' ? 'पहली शिफ्ट की ' : ''}बस में जगह नहीं है`,
      `${c.shift === 'second' ? 'બીજી શિફ્ટની ' : c.shift === 'first' ? 'પ્રથમ શિફ્ટની ' : ''}બસમાં જગ્યા નથી`
    );
  } else if (c.action === 'late' || c.action === 'traffic') {
    const loc = c.places.length ? formatPlaces(c.places, false) : '';
    const busPrefix = c.buses.length ? `${subject} ` : '';
    if (c.action === 'late' && verbsInSourceHasTraffic(c.source)) {
      body = pick(
        `${busPrefix}will be late due to a traffic jam${loc}`,
        `${busPrefix}${loc} ट्रैफिक जाम के कारण लेट होगी`,
        `${busPrefix}${loc} ટ્રાફિક જામના કારણે મોડી થશે`
      );
    } else if (c.action === 'late') {
      body = pick(
        `${busPrefix || 'the bus '}will be late${loc}`,
        `${busPrefix || 'बस '}${loc} लेट होगी`,
        `${busPrefix || 'બસ '}${loc} મોડી થશે`
      );
    } else {
      body = pick(
        `there is a traffic jam${loc}`,
        `${loc} भारी ट्रैफिक जाम है`,
        `${loc} ટ્રાફિક જામ છે`
      );
    }
  } else if (c.action === 'running') {
    body = pick(
      `${subject} is running`,
      `${subject} चालू है`,
      `${subject} ચાલુ છે`
    );
  } else if (c.action === 'departing_now') {
    body = pick(
      `${subject} is departing now${places}${time}`,
      `${subject}${places}${time} अभी रवाना हो रही है`,
      `${subject}${places}${time} અત્યારે ઉપડે છે`
    );
  } else if (c.action === 'departed') {
    body = pick(
      `${subject} has already departed${places}${time}`,
      `${subject}${places}${time} निकल चुकी है`,
      `${subject}${places}${time} નીકળી ગઈ છે`
    );
  } else if (c.action === 'student_come') {
    const destPlaces = c.studentSide
      ? c.places.filter((p) => p.name.toUpperCase() !== c.studentSide)
      : c.places;
    const loc = formatPlaces(destPlaces, false).replace(/^ at /, ' to ');
    let sideLabel: string;
    if (c.studentSide) {
      sideLabel = pick(
        `students from ${c.studentSide.charAt(0) + c.studentSide.slice(1).toLowerCase()} side`,
        `${c.studentSide} साइड के छात्रों को`,
        `${c.studentSide} સાઇડના વિદ્યાર્થીઓને`
      );
    } else if (c.routes.length) {
      const busSuffix = c.buses.length
        ? pick(` (bus ${c.buses.join(joiner)})`, ` (बस ${c.buses.join(joiner)})`, ` (બસ ${c.buses.join(joiner)})`)
        : '';
      sideLabel = pick(
        `route ${c.routes.join(joiner)} students${busSuffix}`,
        `रूट ${c.routes.join(joiner)} के छात्रों को${busSuffix}`,
        `રૂટ ${c.routes.join(joiner)} ના વિદ્યાર્થીઓએ${busSuffix}`
      );
    } else if (c.shift) {
      const sh =
        c.shift === 'first'
          ? pick('first-shift', 'पहली शिफ्ट', 'પ્રથમ શિફ્ટ')
          : pick('second-shift', 'दूसरी शिफ्ट', 'બીજી શિફ્ટ');
      sideLabel = pick(`${sh} students`, `${sh} के छात्रों को`, `${sh} ના વિદ્યાર્થીઓએ`);
    } else {
      sideLabel = pick('students', 'छात्रों को', 'વિદ્યાર્થીઓએ');
    }
    const shiftPlace =
      !destPlaces.length && c.shift
        ? pick(
            ` in the ${c.shift === 'first' ? 'first' : 'second'} shift`,
            ` ${c.shift === 'first' ? 'पहली' : 'दूसरी'} शिफ्ट में`,
            ` ${c.shift === 'first' ? 'પ્રથમ' : 'બીજી'} શિફ્ટમાં`
          )
        : '';
    body = pick(
      `${sideLabel} must come${loc}${shiftPlace}${time}`,
      `${sideLabel}${loc}${shiftPlace}${time} आना होगा`,
      `${sideLabel}${loc}${shiftPlace}${time} આવી જવું`
    );
  } else if (c.action === 'board') {
    const destination = c.transfers.length ? unique(c.transfers.map((t) => t.to)) : c.buses;
    const sourceBuses = unique(c.transfers.map((t) => t.from));
    let students: string;

    if (sourceBuses.length) {
      students = pick(
        `students assigned to bus ${sourceBuses.join(joiner)}`,
        `बस ${sourceBuses.join(joiner)} के छात्रों को`,
        `બસ ${sourceBuses.join(joiner)} ના વિદ્યાર્થીઓએ`
      );
    } else if (c.routes.length) {
      students = pick(
        `route ${c.routes.join(joiner)} students`,
        `रूट ${c.routes.join(joiner)} के छात्रों को`,
        `રૂટ ${c.routes.join(joiner)} ના વિદ્યાર્થીઓએ`
      );
    } else if (c.studentPlaces.length) {
      if (c.studentRange && c.studentPlaces.length === 2) {
        const fromName = (PLACE_DISPLAY[c.studentPlaces[0]] || [c.studentPlaces[0], c.studentPlaces[0], c.studentPlaces[0]])[i];
        const toName = (PLACE_DISPLAY[c.studentPlaces[1]] || [c.studentPlaces[1], c.studentPlaces[1], c.studentPlaces[1]])[i];
        students = pick(
          `students from ${fromName} up to ${toName}`,
          `${fromName} से ${toName} तक के छात्रों को`,
          `${fromName} થી ${toName} સુધી ના વિદ્યાર્થીઓએ`
        );
      } else {
        const originNames = c.studentPlaces
          .map((n) => (PLACE_DISPLAY[n] || [n, n, n])[i])
          .join(joiner);
        students = pick(
          `students from ${originNames}`,
          `${originNames} के छात्रों को`,
          `${originNames} ના વિદ્યાર્થીઓએ`
        );
      }
    } else if (c.shift) {
      const sh =
        c.shift === 'first'
          ? pick('first-shift', 'पहली शिफ्ट', 'પ્રથમ શિફ્ટ')
          : pick('second-shift', 'दूसरी शिफ्ट', 'બીજી શિફ્ટ');
      students = pick(`${sh} students`, `${sh} के छात्रों को`, `${sh} ના વિદ્યાર્થીઓએ`);
    } else {
      students = pick('passengers', 'यात्रियों को', 'મુસાફરોએ');
    }

    const targetPlural = destination.length > 1;
    const target = destination.length
      ? pick(targetPlural ? 'buses ' : 'bus ', 'बस ', 'બસ ') + destination.join(joiner)
      : pick('the bus', 'बस', 'બસ');

    body = pick(
      `${students} must ${c.negative ? 'not ' : ''}board ${target}${places}${time}`,
      `${students}${places}${time} ${target} में ${c.negative ? 'नहीं बैठना है' : 'बैठना होगा'}`,
      `${students}${places}${time} ${target} માં ${c.negative ? 'બેસવાનું નથી' : 'બેસવાનું રહેશે'}`
    );
  } else {
    const verbs: Record<'depart' | 'arrive' | 'cancel' | 'uncancel', [string, string, string]> = {
      depart: [
        c.negative ? 'will not depart' : 'will depart',
        c.negative ? 'रवाना नहीं होगी' : 'रवाना होगी',
        c.negative ? 'નહીં ઉપડે' : 'ઉપડશે',
      ],
      arrive: [
        c.negative ? 'will not arrive' : 'will arrive',
        c.negative ? 'नहीं आएगी' : 'आएगी',
        c.negative ? 'નહીં આવે' : 'આવશે',
      ],
      cancel: ['is cancelled', 'रद्द है', 'રદ છે'],
      uncancel: ['is not cancelled', 'रद्द नहीं है', 'રદ નથી'],
    };
    let verb = verbs[c.action as 'depart' | 'arrive' | 'cancel' | 'uncancel'][i];
    if (plural) {
      verb =
        i === 0
          ? verb.replace(/^is /, 'are ')
          : i === 1
            ? verb.replace(/होगी/g, 'होंगी').replace(/आएगी/g, 'आएंगी').replace(/है/g, 'हैं')
            : verb;
    }
    body =
      i === 0
        ? `${subject} ${verb}${earlySuffix}${places}${time}`
        : `${subject}${places}${time}${earlySuffix} ${verb}`;
  }

  const result = day + durationPrefix + returning + body;
  return result.charAt(0).toUpperCase() + result.slice(1) + pick('.', '।', '.');
}

function verbsInSourceHasTraffic(source: string): boolean {
  return /\bTRAFFIC_JAM\b/.test(source);
}

export function translateAccurately(input: string): Record<TargetLanguage, string> {
  const clauses = clausesFor(input);
  const render = (lang: TargetLanguage) =>
    clauses.length
      ? clauses.map((c) => renderClause(c, lang)).join(' ')
      : {
          en: 'Please enter a bus announcement.',
          hi: 'कृपया बस का संदेश दर्ज करें।',
          gu: 'કૃપા કરીને બસનો સંદેશ લખો.',
        }[lang];
  return { en: render('en'), hi: render('hi'), gu: render('gu') };
}
