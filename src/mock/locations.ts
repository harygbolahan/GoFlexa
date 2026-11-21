export interface LocationState {
  name: string
  cities: string[]
}
export interface LocationCountry {
  country: string
  states: LocationState[]
}

/** Small offline country → state → city list for the settings form. */
export const LOCATIONS: LocationCountry[] = [
  {
    country: "Nigeria",
    states: [
      { name: "Lagos", cities: ["Ikeja", "Lekki", "Surulere", "Yaba", "Ikorodu", "Epe"] },
      { name: "Abuja (FCT)", cities: ["Garki", "Wuse", "Maitama", "Gwarinpa", "Kubwa"] },
      { name: "Rivers", cities: ["Port Harcourt", "Obio-Akpor", "Bonny"] },
      { name: "Oyo", cities: ["Ibadan", "Ogbomosho", "Oyo"] },
      { name: "Kano", cities: ["Kano", "Nasarawa", "Fagge"] },
      { name: "Ogun", cities: ["Abeokuta", "Ijebu-Ode", "Sagamu"] },
    ],
  },
  {
    country: "Ghana",
    states: [
      { name: "Greater Accra", cities: ["Accra", "Tema", "Madina"] },
      { name: "Ashanti", cities: ["Kumasi", "Obuasi"] },
    ],
  },
  {
    country: "Kenya",
    states: [
      { name: "Nairobi", cities: ["Nairobi", "Westlands", "Karen"] },
      { name: "Mombasa", cities: ["Mombasa", "Nyali"] },
    ],
  },
  {
    country: "South Africa",
    states: [
      { name: "Gauteng", cities: ["Johannesburg", "Pretoria", "Soweto"] },
      { name: "Western Cape", cities: ["Cape Town", "Stellenbosch"] },
    ],
  },
  {
    country: "United States",
    states: [
      { name: "California", cities: ["Los Angeles", "San Francisco", "San Diego"] },
      { name: "New York", cities: ["New York City", "Buffalo"] },
      { name: "Texas", cities: ["Houston", "Austin", "Dallas"] },
    ],
  },
  {
    country: "United Kingdom",
    states: [
      { name: "England", cities: ["London", "Manchester", "Birmingham"] },
      { name: "Scotland", cities: ["Edinburgh", "Glasgow"] },
    ],
  },
]
