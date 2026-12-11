// Demo-Daten: fiktive Stadt "Pinecrest". Alle Namen, Adressen und Nummern sind erfunden.

export const TOWN = {
  name: 'Pinecrest',
  incident: 'Ice storm · power grid down',
  outside: -8, // °C draußen
  // Straßen als Linien auf einer 1000×640-Karte
  streets: [
    { name: 'Main Street', pts: [[0, 330], [1000, 300]], major: true },
    { name: 'Lake Road', pts: [[180, 0], [220, 330], [260, 640]], major: true },
    { name: 'Birch Lane', pts: [[220, 170], [560, 150], [760, 90]] },
    { name: 'Hillside Ave', pts: [[560, 0], [600, 310], [640, 640]], major: true },
    { name: 'Mill Street', pts: [[260, 480], [620, 470], [980, 500]] },
    { name: 'Cedar Way', pts: [[600, 220], [860, 210], [1000, 180]] },
    { name: 'School Road', pts: [[380, 320], [400, 640]] },
    { name: 'Orchard Rd', pts: [[820, 300], [860, 640]] },
  ],
  river: [[0, 600], [150, 560], [320, 590], [520, 560], [760, 600], [1000, 570]],
  places: [
    { kind: 'station', name: 'Fire Station 2', x: 300, y: 300 },
    { kind: 'warm', name: 'Warming center · Pinecrest School', x: 420, y: 395 },
    { kind: 'hospital', name: 'St. Clare Clinic', x: 905, y: 265 },
  ],
}

const H = (o) => ({
  pets: [], devices: [], shutoffs: {}, contact: {}, notes: '', checkRequested: false, visited: false, safe: false, buddy: {}, prep: {}, city: '',
  heating: 'gas', building: { type: 'house', insulation: 'average', floor: '' },
  blackout: { startTemp: 21 }, ...o,
})

// Der eigene Demo-Haushalt (Haushalts-Ansicht)
export const MY_HOUSEHOLD = H({
  id: 'h-weber', code: 'FP-7Q2K', address: '14 Birch Lane', x: 470, y: 158,
  people: [
    { name: 'Anna Weber', age: 'adult', needs: [] },
    { name: 'Tom Weber', age: 'teen', needs: [] },
    { name: 'Georg Weber', age: 'senior', needs: ['oxygen', 'mobility'] },
  ],
  pets: [{ type: 'Dog', count: 1, where: 'Basement, crate by the stairs' }],
  devices: [{ name: 'Oxygen concentrator', batteryHours: 3 }],
  shutoffs: { gas: 'Basement, left of the boiler (yellow handle)', water: 'Basement, under the stairs', power: 'Hallway cupboard, top shelf' },
  keyLocation: 'Key safe left of the door, code given to dispatch',
  contact: { name: 'Lena Weber (daughter)', phone: '555-0142' },
  notes: 'Georg is on the ground floor, back bedroom. Hard of hearing on the left side – speak loudly.',
  heating: 'gas', building: { type: 'house', insulation: 'poor', floor: 'Ground + 1st' },
  buddy: { name: 'Mrs. Kaya', phone: '555-0168', address: '16 Birch Lane' },
  prep: { water: true, light: true, blankets: true, meds: true, power: false, food: false, radio: false, co: false },
  city: '',
})

export const SEED = [
  MY_HOUSEHOLD,
  H({ id: 'h-2', code: 'FP-3KD8', address: '3 Mill Street', x: 330, y: 476,
    people: [{ name: 'Rita Okafor', age: 'senior', needs: ['bedbound', 'cognitive'] }],
    contact: { name: 'Home care service', phone: '555-0177' }, keyLocation: 'Neighbour at no. 5 has a key',
    shutoffs: { gas: 'Kitchen, behind the cooker' }, building: { type: 'house', insulation: 'poor' },
    notes: 'Lives alone. May not open the door – calls out but cannot get up.' }),
  H({ id: 'h-3', code: 'FP-9TZ1', address: '22 Hillside Ave', x: 592, y: 250,
    people: [{ name: 'Mara Lindqvist', age: 'adult', needs: [] }, { name: 'Ella Lindqvist', age: 'infant', needs: [] }],
    building: { type: 'apartment', insulation: 'average', floor: '3rd floor' }, heating: 'district', checkRequested: true,
    notes: 'Baby is 4 months old.' }),
  H({ id: 'h-4', code: 'FP-2MX4', address: '8 Cedar Way', x: 760, y: 214,
    people: [{ name: 'Jonas Berger', age: 'adult', needs: ['fridgeMeds'] }],
    heating: 'heatpump', building: { type: 'house', insulation: 'good' }, notes: 'Insulin in the fridge door.' }),
  H({ id: 'h-5', code: 'FP-8LQ6', safe: true, address: '41 Main Street', x: 700, y: 307,
    people: [{ name: 'Familie Demir', age: 'adult', needs: [] }, { name: 'Kids (2)', age: 'child', needs: [] }],
    pets: [{ type: 'Cat', count: 2, where: 'Anywhere' }], heating: 'wood', building: { type: 'house', insulation: 'average' } }),
  H({ id: 'h-6', code: 'FP-5RW3', address: '7 Orchard Rd', x: 846, y: 520,
    people: [{ name: 'Walter Brandt', age: 'senior', needs: ['mobility'] }, { name: 'Ilse Brandt', age: 'senior', needs: ['hearing'] }],
    building: { type: 'house', insulation: 'average' }, heating: 'oil',
    contact: { name: 'Son, Mark', phone: '555-0119' } }),
  H({ id: 'h-7', code: 'FP-4HN7', address: '19 Lake Road', x: 205, y: 120,
    people: [{ name: 'Sam Ortiz', age: 'adult', needs: ['oxygen'] }],
    devices: [{ name: 'Home ventilator', batteryHours: 8 }], building: { type: 'house', insulation: 'good' }, heating: 'gas' }),
  H({ id: 'h-8', code: 'FP-6PB2', address: '12 School Road', x: 392, y: 560,
    people: [{ name: 'Student flat (3)', age: 'adult', needs: [] }], building: { type: 'apartment', insulation: 'average', floor: '1st floor' }, heating: 'gas' }),
  H({ id: 'h-9', code: 'FP-1VC9', address: '60 Mill Street', x: 690, y: 474,
    people: [{ name: 'Hana Sato', age: 'adult', needs: [] }, { name: 'Kenji Sato', age: 'infant', needs: [] }, { name: 'Aiko Sato', age: 'senior', needs: [] }],
    building: { type: 'house', insulation: 'poor' }, heating: 'electric' }),
  H({ id: 'h-10', code: 'FP-0GS5', address: '2 Birch Lane', x: 300, y: 166,
    people: [{ name: 'Peter Nowak', age: 'adult', needs: [] }], building: { type: 'house', insulation: 'good' }, heating: 'gas', visited: false }),
]
