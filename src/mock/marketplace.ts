/* Mock marketplace data, seeded from public listings of the original site. */
export interface Seller {
  id: string
  name: string
  image: string
  rating: number
  sales: string
  story: boolean
}

export interface Product {
  id: string
  title: string
  image: string
  stars: number
  seller: string
  delivery: "instant" | "manual"
  available: number
  price: number
}

export const sellers: Seller[] = [
  {
    "id": "688dcae4-174f-45aa-82db-65947ca94037",
    "name": "LT",
    "image": "/mock/ext/bc35c098a2.jpg",
    "rating": 3.5,
    "sales": "114",
    "story": true
  },
  {
    "id": "0a20635a-82c1-4c7f-81b1-01c5927a70ed",
    "name": "Lion",
    "image": "/mock/ext/eb2451f31d.jpeg",
    "rating": 3.3,
    "sales": "1.9k",
    "story": true
  },
  {
    "id": "696ee884-9d55-49a4-85f1-4225398a7b5a",
    "name": "Top",
    "image": "/mock/ext/a0cde49f90.jpg",
    "rating": 3.5,
    "sales": "118",
    "story": true
  },
  {
    "id": "d17c1830-d114-4598-9b99-9d0db7c0d40c",
    "name": "TRUST",
    "image": "/mock/ext/e4e6e02898.jpg",
    "rating": 3.2,
    "sales": "701",
    "story": true
  },
  {
    "id": "3de78179-fc17-4ae5-b01c-3855bf2e00df",
    "name": "OlaMore",
    "image": "/assets/demo-user.png",
    "rating": 5,
    "sales": "24",
    "story": false
  },
  {
    "id": "22c95f53-8da0-4f02-a4b7-43970c0e71f5",
    "name": "Akan",
    "image": "/mock/ext/99190a42c0.png",
    "rating": 4.8,
    "sales": "266",
    "story": false
  },
  {
    "id": "69185fc1-d72f-4723-b379-cbe4288ce3a9",
    "name": "Behappy",
    "image": "/mock/ext/ee0a4f54e6.jpeg",
    "rating": 4.8,
    "sales": "298",
    "story": false
  },
  {
    "id": "7aa94374-55ac-4ff2-a01b-9f44705b67b1",
    "name": "Account",
    "image": "/mock/ext/66c45f91df.jpeg",
    "rating": 4.8,
    "sales": "122",
    "story": false
  },
  {
    "id": "40ff57a4-f0eb-474c-8ee3-fe976a83356c",
    "name": "olayinkafaruq5",
    "image": "/mock/ext/408cd6039d.jpg",
    "rating": 4.8,
    "sales": "945",
    "story": false
  },
  {
    "id": "9031687a-278d-4a87-b291-74c5c624f736",
    "name": "Charlotte",
    "image": "/assets/demo-user.png",
    "rating": 4.8,
    "sales": "146",
    "story": false
  },
  {
    "id": "1ec1bc53-02c9-4ef4-960f-23a35452f623",
    "name": "Your",
    "image": "/mock/ext/28a5171e73.jpeg",
    "rating": 4.7,
    "sales": "705",
    "story": false
  },
  {
    "id": "72743cbf-bae9-48e2-9242-d0b5789a4c38",
    "name": "HOP",
    "image": "/mock/ext/c92e5b5bf2.jpg",
    "rating": 4.6,
    "sales": "60",
    "story": false
  },
  {
    "id": "7676015e-d97b-4510-8539-1e96cb507ecb",
    "name": "Ac",
    "image": "/mock/ext/cb9406b6ce.jpeg",
    "rating": 4.6,
    "sales": "57",
    "story": false
  },
  {
    "id": "085c3fe8-2d03-416e-b748-035da22f7654",
    "name": "Mimidoo",
    "image": "/assets/demo-user.png",
    "rating": 4.5,
    "sales": "182",
    "story": false
  },
  {
    "id": "bf2e7a8e-5e88-4c81-a22f-5583ce14ae48",
    "name": "Legit",
    "image": "/mock/ext/c0e2e6c33c.jpeg",
    "rating": 4.5,
    "sales": "78",
    "story": false
  },
  {
    "id": "c9a79c13-9261-4cf9-b733-e8502e43ebe7",
    "name": "Eddie",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 4.5,
    "sales": "35",
    "story": false
  },
  {
    "id": "36b4aed1-5e11-4089-a5ed-3ad7f7b7d1cc",
    "name": "Moesargi",
    "image": "/assets/demo-user.png",
    "rating": 4.5,
    "sales": "18",
    "story": false
  },
  {
    "id": "9f88b295-0d0a-4777-afc0-01a6cbe3795a",
    "name": "Prince",
    "image": "/mock/ext/4155e81a9e.jpeg",
    "rating": 4.4,
    "sales": "551",
    "story": false
  },
  {
    "id": "087c09bb-e312-4bb5-a388-f7bf31025b0b",
    "name": "Vical",
    "image": "/mock/ext/9e45b4aa05.jpg",
    "rating": 4.3,
    "sales": "680",
    "story": false
  },
  {
    "id": "0e869ee9-217f-47e1-9fa3-b7a606153801",
    "name": "Nwani",
    "image": "/assets/demo-user.png",
    "rating": 4.3,
    "sales": "327",
    "story": false
  },
  {
    "id": "b457d7c1-6ce2-4292-8f29-c1bb6dd025a1",
    "name": "Fran6ix",
    "image": "/assets/demo-user.png",
    "rating": 4.3,
    "sales": "35",
    "story": false
  },
  {
    "id": "c9d9144e-5f0d-4b32-afb1-e0999cf4ea9d",
    "name": "Jesse",
    "image": "/mock/ext/bb69a7bed2.png",
    "rating": 4.3,
    "sales": "14",
    "story": false
  },
  {
    "id": "32965ac5-ee97-4b5b-a8fb-1cb0860d3b14",
    "name": "Idris",
    "image": "/assets/demo-user.png",
    "rating": 4.2,
    "sales": "94",
    "story": false
  },
  {
    "id": "55ac1112-7f00-4b49-93a1-afbc545f6721",
    "name": "Godswill",
    "image": "/assets/demo-user.png",
    "rating": 4.2,
    "sales": "37",
    "story": false
  },
  {
    "id": "c2755cb4-6613-4816-8182-35d6ad2081a7",
    "name": "L",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 4.2,
    "sales": "1.1k",
    "story": false
  },
  {
    "id": "c6531621-757d-47f9-aeab-81a914f8fbb1",
    "name": "Moji33log",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 4.1,
    "sales": "272",
    "story": false
  },
  {
    "id": "aaeaf099-77dd-4ffb-926a-a10c1e154610",
    "name": "Egosim",
    "image": "/mock/ext/860fcc28c6.jpeg",
    "rating": 4.1,
    "sales": "3.1k",
    "story": false
  },
  {
    "id": "b7a1cc9f-dd6e-41fd-93a1-1d85a0037b58",
    "name": "IC",
    "image": "/assets/demo-user.png",
    "rating": 4.1,
    "sales": "311",
    "story": false
  },
  {
    "id": "2b1f5ba4-ba2d-408e-9298-476646952dbc",
    "name": "Essential",
    "image": "/assets/demo-user.png",
    "rating": 4.1,
    "sales": "33",
    "story": false
  },
  {
    "id": "ed77e830-3dbd-47af-947b-f61b06defa73",
    "name": "CHINAEMEZE",
    "image": "/mock/ext/6354ca4384.png",
    "rating": 4.1,
    "sales": "30",
    "story": false
  },
  {
    "id": "eb5ec60e-4df2-4103-ab8a-7bfe840e4f50",
    "name": "Arilomo",
    "image": "/mock/ext/01a72e01c1.png",
    "rating": 4.1,
    "sales": "939",
    "story": false
  },
  {
    "id": "579d86e7-81a1-4bc2-ae55-15b27dc5b44d",
    "name": "⚡Flash",
    "image": "/assets/demo-user.png",
    "rating": 4.1,
    "sales": "1.0k",
    "story": false
  },
  {
    "id": "316265ad-4318-4c83-9634-d4c25ce8ddf6",
    "name": "KELLY",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 4,
    "sales": "548",
    "story": false
  },
  {
    "id": "acf9f8d7-ee3a-4c84-8569-a1573de90450",
    "name": "bolarinwa",
    "image": "/assets/demo-user.png",
    "rating": 4,
    "sales": "285",
    "story": false
  },
  {
    "id": "005af7d6-0d70-4b3a-ab40-d9d5eff1bdcf",
    "name": "Nwani",
    "image": "/mock/ext/9486e5f34b.jpeg",
    "rating": 4,
    "sales": "170",
    "story": false
  },
  {
    "id": "b3ae63de-69f1-4a08-a4ec-d128800a1d39",
    "name": "Big",
    "image": "/mock/ext/81ba792465.jpeg",
    "rating": 4,
    "sales": "652",
    "story": false
  },
  {
    "id": "b2c8f525-de22-43da-9668-2173ee6b15fe",
    "name": "Innocent",
    "image": "/mock/ext/4b0d9f8480.jpg",
    "rating": 4,
    "sales": "1.1k",
    "story": false
  },
  {
    "id": "d6e6d386-b448-4385-b2dd-cfb1f12de1a6",
    "name": "obasi",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 4,
    "sales": "110",
    "story": false
  },
  {
    "id": "b22f6954-d807-4b8e-b576-71f3bfd09428",
    "name": "Adefisoye",
    "image": "/assets/demo-user.png",
    "rating": 3.9,
    "sales": "47",
    "story": false
  },
  {
    "id": "e891a02f-f38e-4c0b-a798-0b50ac78dec5",
    "name": "Prince",
    "image": "/assets/demo-user.png",
    "rating": 3.9,
    "sales": "22",
    "story": false
  },
  {
    "id": "198811e1-9036-4f64-a7ac-f4bc5ef00e17",
    "name": "OLUWAFEMI",
    "image": "/assets/demo-user.png",
    "rating": 3.9,
    "sales": "476",
    "story": false
  },
  {
    "id": "de3fc61f-f466-43f8-9b78-35742e536c5b",
    "name": "Mykie",
    "image": "/mock/ext/4f8f725ae5.png",
    "rating": 3.9,
    "sales": "1.1k",
    "story": false
  },
  {
    "id": "8f3ebeac-083e-42d0-aab8-65e36140e5af",
    "name": "BITPLUG",
    "image": "/mock/ext/c00d902212.jpeg",
    "rating": 3.8,
    "sales": "316",
    "story": false
  },
  {
    "id": "5ac09aef-8af0-49ba-a2be-c6c3a65a6093",
    "name": "Black",
    "image": "/assets/demo-user.png",
    "rating": 3.8,
    "sales": "188",
    "story": false
  },
  {
    "id": "30dfde4b-f9f1-4532-a052-a7fba95653ff",
    "name": "MrMoney",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.8,
    "sales": "902",
    "story": false
  },
  {
    "id": "b4e43ee2-4612-4cc2-a0a9-03c90bc42320",
    "name": "King",
    "image": "/mock/ext/4c60d81022.jpeg",
    "rating": 3.8,
    "sales": "297",
    "story": false
  },
  {
    "id": "LEOSMART-DIGITALS",
    "name": "Leonard",
    "image": "/mock/ext/29c74c09b3.jpg",
    "rating": 3.7,
    "sales": "6.8k",
    "story": false
  },
  {
    "id": "52f83251-8d92-48f3-9135-566184946e78",
    "name": "Kelvin",
    "image": "/assets/demo-user.png",
    "rating": 3.7,
    "sales": "109",
    "story": false
  },
  {
    "id": "c6ea2fd0-7730-416e-b647-813b2af7e8db",
    "name": "Salvation",
    "image": "/mock/ext/e5e02a95bf.jpg",
    "rating": 3.7,
    "sales": "1.6k",
    "story": false
  },
  {
    "id": "7e19166a-fdc6-4a76-90e8-7689e167ce21",
    "name": "Mr",
    "image": "/mock/ext/388831287b.jpg",
    "rating": 3.7,
    "sales": "71",
    "story": false
  },
  {
    "id": "ba2187ac-aa39-433b-9ae4-4d19ad358ed0",
    "name": "damilola",
    "image": "/assets/demo-user.png",
    "rating": 3.7,
    "sales": "52",
    "story": false
  },
  {
    "id": "b2909e1e-053b-43f4-a063-e2ec5bb8a1fd",
    "name": "RICK",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.7,
    "sales": "17",
    "story": false
  },
  {
    "id": "57eb54c8-1979-43d0-84f9-bca62b1c1616",
    "name": "Vino",
    "image": "/mock/ext/3f77b4fd5d.png",
    "rating": 3.7,
    "sales": "2.3k",
    "story": false
  },
  {
    "id": "604e3046-e7c4-43cf-ba77-5d9035eea67f",
    "name": "Chi",
    "image": "/mock/ext/aba2f947ec.jpg",
    "rating": 3.6,
    "sales": "491",
    "story": false
  },
  {
    "id": "6c3ee300-cc21-405d-bb53-6ab70664d5a1",
    "name": "Master",
    "image": "/mock/ext/9661a56390.jpg",
    "rating": 3.6,
    "sales": "1.9k",
    "story": false
  },
  {
    "id": "a7216e72-53fd-416d-8662-5b496d6a6fe4",
    "name": "ZAMANILOGS420",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.6,
    "sales": "186",
    "story": false
  },
  {
    "id": "af60e4f7-26d7-4f12-856d-d3a03761cfe3",
    "name": "Kudi",
    "image": "/assets/demo-user.png",
    "rating": 3.6,
    "sales": "155",
    "story": false
  },
  {
    "id": "b6f60cc3-2261-427e-85b9-c67ffc367bd5",
    "name": "Lake",
    "image": "/mock/ext/1b12c05b0b.png",
    "rating": 3.6,
    "sales": "75",
    "story": false
  },
  {
    "id": "0b430506-aea7-4e09-b53f-2bd7ed0c7435",
    "name": "Ajigalogo",
    "image": "/assets/demo-user.png",
    "rating": 3.5,
    "sales": "622",
    "story": false
  },
  {
    "id": "4ca552db-0f05-4ed4-af19-43d931315e2b",
    "name": "Sumona",
    "image": "/mock/ext/c1cdc7138f.jpg",
    "rating": 3.5,
    "sales": "845",
    "story": false
  },
  {
    "id": "0a4a1ae3-a0c2-47e6-9e7e-cecd8bc49224",
    "name": "Logs",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.5,
    "sales": "344",
    "story": false
  },
  {
    "id": "45d45029-6c36-4a0c-91cf-e0b2346f0ae0",
    "name": "accdelivery.com",
    "image": "/mock/ext/aac536dc9c.jpeg",
    "rating": 3.5,
    "sales": "314",
    "story": false
  },
  {
    "id": "3dfb08da-6630-4e1a-8692-f27a3ad947e4",
    "name": "Lavidamide",
    "image": "/mock/ext/68242cd803.jpeg",
    "rating": 3.5,
    "sales": "3.3k",
    "story": false
  },
  {
    "id": "54912b92-5b6d-4a9f-a7f5-342cfecd5e18",
    "name": "Himark",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.5,
    "sales": "1.7k",
    "story": false
  },
  {
    "id": "98c7f8da-d458-4fcc-a83d-f41cab1bd3e7",
    "name": "Done",
    "image": "/assets/demo-user.png",
    "rating": 3.5,
    "sales": "464",
    "story": false
  },
  {
    "id": "Jenissi",
    "name": "Jenissi",
    "image": "/assets/demo-user.png",
    "rating": 3.5,
    "sales": "424",
    "story": false
  },
  {
    "id": "4afec310-2ab6-4b4e-8e47-99a14a0c6009",
    "name": "Cool",
    "image": "/mock/ext/f46b3011d6.jpeg",
    "rating": 3.5,
    "sales": "94",
    "story": false
  },
  {
    "id": "3e3e45e2-481b-42c9-8ea3-1b706a08c245",
    "name": "LEOSMART",
    "image": "/mock/ext/0d1d850320.jpg",
    "rating": 3.5,
    "sales": "2.0k",
    "story": false
  },
  {
    "id": "6ea29f2d-3519-41a1-bfb7-37d6725866d1",
    "name": "Tauhidul",
    "image": "/mock/ext/c9e932bbdf.jpg",
    "rating": 3.4,
    "sales": "1.2k",
    "story": false
  },
  {
    "id": "b94bf765-9db3-41e8-bbe2-10b733912ca8",
    "name": "Divine",
    "image": "/assets/demo-user.png",
    "rating": 3.4,
    "sales": "786",
    "story": false
  },
  {
    "id": "48090536-36eb-4dd8-bc61-ea51bc44ca01",
    "name": "FUZE",
    "image": "/mock/ext/4d744f2ac0.jpeg",
    "rating": 3.4,
    "sales": "1.1k",
    "story": false
  },
  {
    "id": "9209c2b5-6870-4497-912c-449b6fd0a038",
    "name": "Log",
    "image": "/assets/demo-user.png",
    "rating": 3.4,
    "sales": "528",
    "story": false
  },
  {
    "id": "0f3c8f3a-44b1-40c3-9bcb-c6113be13831",
    "name": "DAVETECH001",
    "image": "/mock/ext/d0eeb2a50e.png",
    "rating": 3.4,
    "sales": "289",
    "story": false
  },
  {
    "id": "520971c2-2c75-444c-a82d-e23690ca844f",
    "name": "BLAQ",
    "image": "/assets/demo-user.png",
    "rating": 3.4,
    "sales": "113",
    "story": false
  },
  {
    "id": "3a6acdc7-728a-4046-8150-aa00010c06b6",
    "name": "Ibrahim",
    "image": "/assets/demo-user.png",
    "rating": 3.4,
    "sales": "85",
    "story": false
  },
  {
    "id": "49d205fa-9757-4547-8041-77b40b310b17",
    "name": "ABDULHADI",
    "image": "/mock/ext/4bb0c4ab6a.jpeg",
    "rating": 3.4,
    "sales": "66",
    "story": false
  },
  {
    "id": "482f9a92-2463-4c41-9a02-047b05296f2b",
    "name": "Wisdom",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.4,
    "sales": "56",
    "story": false
  },
  {
    "id": "603dbee2-ba85-4a59-8e13-8be129d2d413",
    "name": "Logs",
    "image": "/mock/ext/29a45bbd7c.jpeg",
    "rating": 3.4,
    "sales": "45",
    "story": false
  },
  {
    "id": "36f24e00-e1d7-49f7-8311-ab59e2d4774e",
    "name": "Ridwan",
    "image": "/mock/ext/7eb00841ae.jpeg",
    "rating": 3.4,
    "sales": "31",
    "story": false
  },
  {
    "id": "e9eafa9b-814b-4fda-901e-ceaae3442ab3",
    "name": "King",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.4,
    "sales": "20",
    "story": false
  },
  {
    "id": "c8f1e437-e68f-4977-8b0a-688d5ff436ab",
    "name": "LeoTech🥷🏻",
    "image": "/mock/ext/1706f128b5.jpg",
    "rating": 3.4,
    "sales": "443",
    "story": false
  },
  {
    "id": "f1ef82f5-736c-4bd6-a9dc-b6576bc35177",
    "name": "CHIJACK",
    "image": "/mock/ext/21e6a39661.jpg",
    "rating": 3.4,
    "sales": "1.8k",
    "story": false
  },
  {
    "id": "1e5032d1-731f-483d-bf85-9973bdc69040",
    "name": "Sir",
    "image": "/mock/ext/89483578a9.jpeg",
    "rating": 3.4,
    "sales": "1.2k",
    "story": false
  },
  {
    "id": "cebdfa5a-1e18-4503-b5c7-3a98720f6623",
    "name": "Mayor",
    "image": "/assets/demo-user.png",
    "rating": 3.4,
    "sales": "126",
    "story": false
  },
  {
    "id": "d47ac9b8-81d8-4645-b11f-b852f8a3746f",
    "name": "Edema",
    "image": "/assets/demo-user.png",
    "rating": 3.3,
    "sales": "70",
    "story": false
  },
  {
    "id": "f0f52990-4686-4bb8-ae63-5716102ee50e",
    "name": "Agbaniyon",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.3,
    "sales": "1.4k",
    "story": false
  },
  {
    "id": "6accab41-640c-49eb-952a-8d86784da88f",
    "name": "Danny",
    "image": "/assets/demo-user.png",
    "rating": 3.3,
    "sales": "1.1k",
    "story": false
  },
  {
    "id": "baa7934c-d15f-47c5-970e-22d18df97a41",
    "name": "Dave",
    "image": "/mock/ext/1629dfbc18.jpg",
    "rating": 3.3,
    "sales": "417",
    "story": false
  },
  {
    "id": "1e7d2cd0-dd87-4161-bd4f-1b4f56a6dbc2",
    "name": "Gregory-kwewe",
    "image": "/mock/ext/468ed67f01.jpg",
    "rating": 3.3,
    "sales": "147",
    "story": false
  },
  {
    "id": "2a6c4eb3-70f5-48ba-ba5b-a4f749bff34c",
    "name": "Mcdad",
    "image": "/mock/ext/e61cca826b.jpeg",
    "rating": 3.3,
    "sales": "428",
    "story": false
  },
  {
    "id": "52fe2fda-ff58-4fec-941b-25f643ea9af2",
    "name": "Yrn",
    "image": "/assets/demo-user.png",
    "rating": 3.3,
    "sales": "113",
    "story": false
  },
  {
    "id": "253373d2-0505-44fd-8917-2764f97002c4",
    "name": "Goodnews",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.3,
    "sales": "83",
    "story": false
  },
  {
    "id": "e95e158b-39b1-4d41-bc88-f724276a0d5e",
    "name": "Best",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.3,
    "sales": "13",
    "story": false
  },
  {
    "id": "aaa9719a-ed2f-4db3-ba42-aa09a5091dac",
    "name": "Olaide",
    "image": "/mock/ext/ad4a0c53e0.png",
    "rating": 3.3,
    "sales": "161",
    "story": false
  },
  {
    "id": "7fb98507-8438-4f2f-94c8-6e26a9dd3cbe",
    "name": "Olaide",
    "image": "/mock/ext/332463fc74.png",
    "rating": 3.3,
    "sales": "233",
    "story": false
  },
  {
    "id": "9a3a1af9-12ee-4f99-a8f1-812400dd81f9",
    "name": "Jerry",
    "image": "/assets/demo-user.png",
    "rating": 3.2,
    "sales": "1.9k",
    "story": false
  },
  {
    "id": "0596806d-f92c-415a-b27a-cf4ada23d6f3",
    "name": "Jay",
    "image": "/assets/demo-user.png",
    "rating": 3.2,
    "sales": "777",
    "story": false
  },
  {
    "id": "013b4290-aa1c-44a5-96fd-c487ebdfb116",
    "name": "island",
    "image": "/mock/ext/f676fe8b4e.png",
    "rating": 3.2,
    "sales": "353",
    "story": false
  },
  {
    "id": "b1249456-310c-456c-a475-a48456870631",
    "name": "Oladipupo",
    "image": "/mock/ext/873c3d6892.jpg",
    "rating": 3.2,
    "sales": "635",
    "story": false
  },
  {
    "id": "08bbbf77-d95c-4edb-8252-59060cd6da49",
    "name": "C&C",
    "image": "/mock/ext/e9e70ee89e.jpg",
    "rating": 3.2,
    "sales": "2.0k",
    "story": false
  }
]

export const products: Product[] = [
  {
    "id": "p001",
    "title": "U.S   🇺🇸  +1 WhatsApp number",
    "image": "/assets/product/whatsapp.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 3,
    "price": 3.8
  },
  {
    "id": "p002",
    "title": "1 YEAR ACTIVE PIA VPN",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 4,
    "price": 2.98
  },
  {
    "id": "p003",
    "title": "1 WEEK premium PIA vpn",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 5,
    "price": 1
  },
  {
    "id": "p004",
    "title": "1 Month Premium Express VPN FOR LAPTOPS AND PHONES",
    "image": "/assets/product/express.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "instant",
    "available": 9,
    "price": 2.5
  },
  {
    "id": "p005",
    "title": "Strong USA  🇺🇸 WhatsApp number",
    "image": "/assets/product/whatsapp.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 4,
    "price": 3.8
  },
  {
    "id": "p006",
    "title": "CHATGPT+ Premium Account",
    "image": "/assets/product/chatgpt.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 3,
    "price": 2
  },
  {
    "id": "p007",
    "title": "1 year pia vpn",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 5,
    "price": 2.4
  },
  {
    "id": "p008",
    "title": "1 year nord vpn",
    "image": "/assets/product/nord.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "instant",
    "available": 5,
    "price": 2.5
  },
  {
    "id": "p009",
    "title": "1 month premium PIA vpn",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 4,
    "price": 1.5
  },
  {
    "id": "p010",
    "title": "1Month Nord vpn for either android,iOS&pc",
    "image": "/assets/product/nord.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "instant",
    "available": 5,
    "price": 2
  },
  {
    "id": "p011",
    "title": "CHATGPT+ Premium Account",
    "image": "/assets/product/chatgpt.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 4,
    "price": 2
  },
  {
    "id": "p012",
    "title": "1 WEEK premium PROTON vpn",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 2,
    "price": 1
  },
  {
    "id": "p013",
    "title": "Strong CANADA WhatsApp number",
    "image": "/assets/product/whatsapp.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 3,
    "price": 3.5
  },
  {
    "id": "p014",
    "title": "1 month premium HMA vpn",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 2,
    "price": 2
  },
  {
    "id": "p015",
    "title": "1 month premium CYBERGHOST vpn",
    "image": "/assets/product/cyberghost.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 2,
    "price": 2
  },
  {
    "id": "p016",
    "title": "25IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 1,
    "price": 7.99
  },
  {
    "id": "p017",
    "title": "50IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 1,
    "price": 15
  },
  {
    "id": "p018",
    "title": "10IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 2,
    "price": 4
  },
  {
    "id": "p019",
    "title": "5IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 2,
    "price": 2.5
  },
  {
    "id": "p020",
    "title": "1 Month    Premium Express VPN FOR LAPTOPS AND PHONES",
    "image": "/assets/product/express.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "instant",
    "available": 8,
    "price": 2
  },
  {
    "id": "p021",
    "title": "1 month Active IPVANISH vpn For Phones And Laptops",
    "image": "/assets/product/ipvanish.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "instant",
    "available": 5,
    "price": 2
  },
  {
    "id": "p022",
    "title": "1 month Active IPVANISH vpn For Phones And Laptops",
    "image": "/assets/product/ipvanish.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "instant",
    "available": 4,
    "price": 2
  },
  {
    "id": "p023",
    "title": "1 MONTH NETFLIX ACCOUNT",
    "image": "/assets/product/netflix.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "instant",
    "available": 3,
    "price": 2
  },
  {
    "id": "p024",
    "title": "Strong USA   🇺🇸  SIGNAL number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p025",
    "title": "Strong USA   🇺🇸  OKCUPID number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p026",
    "title": "Strong USA   🇺🇸  BUMBLE number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p027",
    "title": "Strong USA   🇺🇸  SNAPCHAT number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p028",
    "title": "Strong USA   🇺🇸  VIBER number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p029",
    "title": "Strong USA   🇺🇸  APPLEID//ICLOUD number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p030",
    "title": "Strong USA   🇺🇸  TINDER number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p031",
    "title": "Strong USA   🇺🇸  OURTIME number",
    "image": "/assets/product/other.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "manual",
    "available": 1,
    "price": 1.2
  },
  {
    "id": "p032",
    "title": "3MONTH NETFLIX ACCOUNT",
    "image": "/assets/product/netflix.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "instant",
    "available": 2,
    "price": 4
  },
  {
    "id": "p033",
    "title": "2month premium Amazon prime video account",
    "image": "/assets/product/prime.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "instant",
    "available": 1,
    "price": 4.5
  },
  {
    "id": "p034",
    "title": "1month premium Amazon prime video account",
    "image": "/assets/product/prime.png",
    "stars": 3,
    "seller": "Himark",
    "delivery": "instant",
    "available": 1,
    "price": 3
  },
  {
    "id": "p035",
    "title": "U.S   🇺🇸  +1 BUMBLE number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p036",
    "title": "U.S   🇺🇸  +1 TINDER number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p037",
    "title": "U.S   🇺🇸  +1 HINGE number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p038",
    "title": "U.S   🇺🇸  +1 APPLEID/ICLOUD number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 2,
    "price": 1.5
  },
  {
    "id": "p039",
    "title": "U.S   🇺🇸  +1 POF number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p040",
    "title": "U.S   🇺🇸  +1 TIKTOK number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p041",
    "title": "U.S   🇺🇸  +1 OURTIME number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p042",
    "title": "U.S   🇺🇸  +1 SIGNAL number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 2,
    "price": 1.5
  },
  {
    "id": "p043",
    "title": "U.S   🇺🇸  +1 OKCUPID number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p044",
    "title": "U.S   🇺🇸  +1 STIR number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p045",
    "title": "U.S   🇺🇸  +1 MATCH number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p046",
    "title": "U.S   🇺🇸  +1 VIBER number",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "manual",
    "available": 1,
    "price": 1.5
  },
  {
    "id": "p047",
    "title": "STRONG USA 🇺🇸 us WHATSAPP NUMBER.",
    "image": "/assets/product/whatsapp.png",
    "stars": 3,
    "seller": "Amos",
    "delivery": "manual",
    "available": 3,
    "price": 3.8
  },
  {
    "id": "p048",
    "title": "1month premium Amazon prime video account",
    "image": "/assets/product/prime.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "instant",
    "available": 2,
    "price": 3
  },
  {
    "id": "p049",
    "title": "2month premium Amazon prime video account",
    "image": "/assets/product/prime.png",
    "stars": 4,
    "seller": "Vino",
    "delivery": "instant",
    "available": 2,
    "price": 4.5
  },
  {
    "id": "p050",
    "title": "50IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 1,
    "price": 15
  },
  {
    "id": "p051",
    "title": "10IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 2,
    "price": 4
  },
  {
    "id": "p052",
    "title": "5IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 2,
    "price": 2.99
  },
  {
    "id": "p053",
    "title": "100IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 1,
    "price": 30
  },
  {
    "id": "p054",
    "title": "25IP 9SOCK proxy CODE",
    "image": "/assets/product/vpn_911.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 1,
    "price": 8
  },
  {
    "id": "p055",
    "title": "1 YEAR STRONG  ACTIVE PIA VPN",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 6,
    "price": 2
  },
  {
    "id": "p056",
    "title": "1 month premium PIA vpn",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 4,
    "price": 1.2
  },
  {
    "id": "p057",
    "title": "1 YEAR ACTIVE PIA   VPN",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "Lavidamide",
    "delivery": "instant",
    "available": 7,
    "price": 1.9
  },
  {
    "id": "p058",
    "title": "1 month premium CYBERGHOST vpn",
    "image": "/assets/product/cyberghost.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 2,
    "price": 2
  },
  {
    "id": "p059",
    "title": "1 month premium HMA vpn",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 2,
    "price": 2
  },
  {
    "id": "p060",
    "title": "1 WEEK Active PROTON  vpn For Phones And Laptops",
    "image": "/assets/product/other.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 2,
    "price": 1
  },
  {
    "id": "p061",
    "title": "1 year strong pia vpn",
    "image": "/assets/product/pia.png",
    "stars": 4,
    "seller": "L",
    "delivery": "instant",
    "available": 1,
    "price": 2
  }
]
