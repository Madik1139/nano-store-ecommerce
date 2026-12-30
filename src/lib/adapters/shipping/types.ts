export interface ShippingArea {
  id: string;
  label: string;
  subdistrictName: string;
  districtName: string;
  cityName: string;
  provinceName: string;
  postalCode: string;
}

export interface ShippingRate {
  courierCode: string;
  courierName: string;
  service: string;
  description: string;
  cost: number;
  etd: string;
}

export interface GetShippingRatesInput {
  originSubdistrictId: string;
  destinationSubdistrictId: string;
  weightGram: number;
  couriers: string[];
}

export interface ShippingProvider {
  searchAreas(query: string): Promise<ShippingArea[]>;
  getRates(input: GetShippingRatesInput): Promise<ShippingRate[]>;
}
