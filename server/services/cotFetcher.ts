/**
 * COT Data Fetcher - Pulls CFTC Commitments of Traders data
 * Uses the free CFTC Socrata Open Data API (no key required)
 * Endpoint: https://publicreporting.cftc.gov/resource/gpe5-46if.json
 * This is the Traders in Financial Futures (TFF) report which includes Leveraged Funds
 */

import axios from "axios";

const CFTC_TFF_URL = "https://publicreporting.cftc.gov/resource/gpe5-46if.json";

// CFTC contract codes for currencies and commodities
const CURRENCY_CONTRACTS: Record<string, { code: string; name: string }> = {
  EUR: { code: "099741", name: "EURO FX" },
  GBP: { code: "096742", name: "BRITISH POUND" },
  JPY: { code: "097741", name: "JAPANESE YEN" },
  AUD: { code: "232741", name: "AUSTRALIAN DOLLAR" },
  CAD: { code: "090741", name: "CANADIAN DOLLAR" },
  CHF: { code: "092741", name: "SWISS FRANC" },
  NZD: { code: "112741", name: "NEW ZEALAND DOLLAR" },
  MXN: { code: "095741", name: "MEXICAN PESO" },
  ZAR: { code: "122741", name: "SO AFRICAN RAND" },
  USD: { code: "098662", name: "USD INDEX" },
};

const OTHER_CONTRACTS: Record<string, { code: string; name: string }> = {
  BTC: { code: "133741", name: "BITCOIN" },
  GOLD: { code: "088691", name: "GOLD" },
  SILVER: { code: "084691", name: "SILVER" },
  WTI: { code: "067651", name: "CRUDE OIL, LIGHT SWEET" },
  SP500: { code: "13874A", name: "E-MINI S&P 500" },
  NASDAQ: { code: "209742", name: "NASDAQ MINI" },
  VIX: { code: "1170E1", name: "VIX FUTURES" },
};

export interface CotRecord {
  report_date_as_yyyy_mm_dd: string;
  cftc_contract_market_code: string;
  market_and_exchange_names: string;
  lev_money_positions_long: string;
  lev_money_positions_short: string;
  lev_money_positions_spread: string;
  change_in_lev_money_long: string;
  change_in_lev_money_short: string;
  change_in_lev_money_spread: string;
  open_interest_all: string;
  change_in_open_interest_all: string;
  asset_mgr_positions_long: string;
  asset_mgr_positions_short: string;
  change_in_asset_mgr_long: string;
  change_in_asset_mgr_short: string;
  dealer_positions_long_all: string;
  dealer_positions_short_all: string;
  [key: string]: string | undefined;
}

export interface ParsedCotData {
  symbol: string;
  name: string;
  reportDate: string;
  longs: number;
  shorts: number;
  netPositions: number;
  changeLongs: number;
  changeShorts: number;
  netChange: number;
  openInterest: number;
  oiChange: number;
  assetMgrLong: number;
  assetMgrShort: number;
  assetMgrNetChange: number;
}

function parseNum(val: string | undefined): number {
  if (!val) return 0;
  return parseInt(val.replace(/,/g, ""), 10) || 0;
}

export async function fetchLatestCotData(): Promise<{ currencies: ParsedCotData[]; others: ParsedCotData[]; reportDate: string }> {
  // Fetch the latest data from the TFF report
  const allCodes = [...Object.values(CURRENCY_CONTRACTS), ...Object.values(OTHER_CONTRACTS)].map(c => `'${c.code}'`);
  
  const whereClause = `cftc_contract_market_code in(${allCodes.join(",")})`;

  const response = await axios.get<CotRecord[]>(CFTC_TFF_URL, {
    params: {
      "$order": "report_date_as_yyyy_mm_dd DESC",
      "$limit": "200",
      "$where": `${whereClause} AND report_date_as_yyyy_mm_dd >= '${getDateWeeksAgo(4)}'`,
    },
    timeout: 30000,
  });
  if (response.status !== 200) {
    throw new Error(`CFTC API error: ${response.status} ${response.statusText}`);
  }

  const data: CotRecord[] = response.data;
  if (data.length === 0) {
    throw new Error("No COT data returned from CFTC API");
  }

  // Get the latest report date
  const latestDate = data[0].report_date_as_yyyy_mm_dd;

  const currencies: ParsedCotData[] = [];
  const others: ParsedCotData[] = [];

  // Process currency contracts
  for (const [symbol, contract] of Object.entries(CURRENCY_CONTRACTS)) {
    const record = data.find(d =>
      d.report_date_as_yyyy_mm_dd === latestDate &&
      d.cftc_contract_market_code?.trim() === contract.code
    );
    if (record) {
      currencies.push(parseCotRecord(symbol, contract.name, record));
    }
  }

  // Process other contracts
  for (const [symbol, contract] of Object.entries(OTHER_CONTRACTS)) {
    const record = data.find(d =>
      d.report_date_as_yyyy_mm_dd === latestDate &&
      d.cftc_contract_market_code?.trim() === contract.code
    );
    if (record) {
      others.push(parseCotRecord(symbol, contract.name, record));
    }
  }

  return { currencies, others, reportDate: latestDate.split("T")[0] };
}

function parseCotRecord(symbol: string, name: string, record: CotRecord): ParsedCotData {
  const longs = parseNum(record.lev_money_positions_long);
  const shorts = parseNum(record.lev_money_positions_short);
  const changeLongs = parseNum(record.change_in_lev_money_long);
  const changeShorts = parseNum(record.change_in_lev_money_short);
  const assetMgrLong = parseNum(record.asset_mgr_positions_long);
  const assetMgrShort = parseNum(record.asset_mgr_positions_short);
  const assetMgrChangeLong = parseNum(record.change_in_asset_mgr_long);
  const assetMgrChangeShort = parseNum(record.change_in_asset_mgr_short);

  return {
    symbol,
    name,
    reportDate: record.report_date_as_yyyy_mm_dd,
    longs,
    shorts,
    netPositions: longs - shorts,
    changeLongs,
    changeShorts,
    netChange: changeLongs - changeShorts,
    openInterest: parseNum(record.open_interest_all),
    oiChange: parseNum(record.change_in_open_interest_all),
    assetMgrLong,
    assetMgrShort,
    assetMgrNetChange: assetMgrChangeLong - assetMgrChangeShort,
  };
}

function getDateWeeksAgo(weeks: number): string {
  const d = new Date();
  d.setDate(d.getDate() - weeks * 7);
  return d.toISOString().split("T")[0];
}

export function getWeekLabel(reportDate: string): string {
  const d = new Date(reportDate);
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  const day = d.getDate();
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();
  
  return `WEEK ${day} ${month.toUpperCase()} ${year}`;
}
