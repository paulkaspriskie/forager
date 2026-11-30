export interface SearchResult {
  symbol: string;
  name: string;
  currency: string | null;
  exchangeFullName: string | null;
  exchange: string | null;
}