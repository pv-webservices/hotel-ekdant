// Single source of truth for the hotel's details. Everything here comes from the
// client's business card and photographs. Change it here and rebuild.
export const site = {
  name: 'Hotel Ekdant',
  phones: [
    { display: '+91 72500 13502', dial: '+917250013502' },
    { display: '+91 73040 22253', dial: '+917304022253' },
  ],
  whatsapp: '917250013502',
  // Spelling is exactly as printed on the client's card
  email: 'hotelekdantoffical@gmail.com',
  address: {
    street: '2nd Floor, Plot no 9, Sector 13, Khanda Colony',
    landmark: 'Opp. Indian Oil Petrol Pump',
    locality: 'New Panvel East',
    region: 'Maharashtra',
    postcode: '410206',
  },
}

/** Travel times as given by the client */
export const travel = [
  { minutes: 10, place: 'Navi Mumbai Airport', icon: 'plane' },
  { minutes: 10, place: 'Panvel railway station', icon: 'train' },
  { minutes: 5, place: 'Khandeshwar railway station', icon: 'train' },
]

export const rooms = [
  {
    id: '1',
    name: 'Window-side room',
    text: 'A double bed beside a full wall of windows, with blinds for a proper lie-in.',
    facts: ['Double bed', 'AC', 'Wall TV', 'Sofa', 'High table and chair'],
    photos: [
      ['room-1-3', 'Double bed with white linen beside a wall of windows with brown blinds'],
      ['room-1-1', 'Bed with padded headboard, with a sofa and table along the windows'],
      ['room-1-5', 'Bed, bedside drawers, wall TV and air conditioner'],
      ['room-1-4', 'Sofa and long table in front of the windows'],
      ['room-1-2', 'White linen and patterned cushions, close up'],
    ],
  },
  {
    id: '2',
    name: 'Sofa room',
    text: 'A double bed with a corner sofa, so there is somewhere to sit that isn’t the bed.',
    facts: ['Double bed', 'AC', 'Wall TV', 'Sofa', 'Marble-look bathroom'],
    photos: [
      ['room-2-2', 'Double bed with padded headboard and a dark sofa behind'],
      ['room-2-1', 'Whole room view with bed, sofa, wall TV and air conditioner'],
      ['room-2-3', 'View from the pillows towards the TV and door'],
      ['room-2-6', 'Bathroom with shower, water heater, western toilet and washbasin'],
    ],
  },
  {
    id: '3',
    name: 'High-table room',
    text: 'A double bed and a high table with two chairs, for eating or working at.',
    facts: ['Double bed', 'AC', 'Wall TV', 'High table for two', 'Mirror'],
    photos: [
      ['room-3-1', 'Double bed with a high table and two chairs beside it'],
      ['room-3-2', 'View from the bed to the high table and wall TV'],
      ['room-3-4', 'Bed with padded headboard and patterned cushions'],
      ['room-3-3', 'Wall TV facing the bed'],
    ],
  },
  {
    id: '4',
    name: 'Family room',
    text: 'Two double beds in one room, so the whole family stays together.',
    facts: ['Two double beds', 'AC', 'Wall TV', 'High table and chairs', 'Marble-look bathroom'],
    photos: [
      ['room-4-6', 'Family room with two double beds, ceiling fan and air conditioner'],
      ['room-4-5', 'High table with two chairs between the beds and the wall'],
      ['room-4-3', 'Both beds with the wall TV and a high table'],
      ['room-4-4', 'View across the first bed to the second bed under the window'],
      ['room-4-2', 'Two beds with matching padded headboards'],
      ['room-4-1', 'Bed facing the wall TV'],
      ['room-4-7', 'Bathroom with shower, water heater, western toilet and washbasin'],
    ],
  },
]

export const arrival = [
  {
    label: 'Street',
    title: 'Look for the golden façade',
    text: 'You’ll see carved columns, scalloped arches and the Bellezza Banquet Hall sign. Our entrance is under the black Hotel Ekdant board.',
    photo: 'street', alt: 'Golden carved façade with the Hotel Ekdant signboard above the gate', focus: '16% 50%',
  },
  {
    label: 'Stairs',
    title: 'Come up to the 2nd floor',
    text: 'Follow the wide granite stairs, past the framed paintings.',
    photo: 'stairs', alt: 'Granite staircase leading up to the hotel corridor', focus: '58% 50%',
  },
  {
    label: 'Reception',
    title: 'Check in at reception',
    text: 'Rooms are available 24/7, whatever time you reach us.',
    photo: 'reception', alt: 'Hotel Ekdant reception desk with a Ganesha figure on the counter', focus: '46% 50%',
  },
  {
    label: 'Corridor',
    title: 'Find your door',
    text: 'Every door on the corridor is numbered, and the lights are warm and bright.',
    photo: 'corridor', alt: 'Bright corridor with numbered wooden doors, looking back to reception', focus: '50% 50%',
  },
  {
    label: 'Room',
    title: 'Put your bags down',
    text: 'White linen, AC and free Wi-Fi. That’s the whole journey.',
    photo: 'arrive-room', alt: 'Made-up double bed with white linen in a Hotel Ekdant room', focus: '66% 50%',
  },
]

/** size is the pixel size of the crop made in scripts/optimise-images.mjs */
export const details = [
  { photo: 'bath', text: 'Marble-look bathrooms', alt: 'Washbasin and mirror against marble-look tiles', size: [980, 1310] },
  { photo: 'table', text: 'High tables to eat or work at', alt: 'High table with two quilted chairs beside a bed', size: [900, 640] },
  { photo: 'ganesha', text: 'Ganesha at reception', alt: 'Ganesha figure and a plant on the reception counter', size: [530, 530] },
  { photo: 'art', text: 'Art above the bed', alt: 'Gold metal wall art with a deer and blue flowers', size: [740, 900] },
  { photo: 'lamps', text: 'Lamps along the corridor', alt: 'Woven pendant lamps along the corridor ceiling', size: [960, 700] },
]
