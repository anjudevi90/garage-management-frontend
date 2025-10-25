export const vehicleData = {
  '2-Wheeler': {
    'Honda': ['Activa', 'Shine', 'Unicorn', 'Dio', 'CB Shine', 'Grazia'],
    'Bajaj': ['Pulsar', 'Discover', 'Platina', 'CT100', 'Avenger', 'Dominar'],
    'TVS': ['Apache', 'Jupiter', 'Scooty', 'Star City', 'Sport', 'NTorq'],
    'Hero': ['Splendor', 'Passion', 'Glamour', 'Xtreme', 'Maestro', 'Duet'],
    'Yamaha': ['FZ', 'R15', 'RayZR', 'Fascino', 'Saluto', 'MT-15'],
    'Royal Enfield': ['Classic', 'Bullet', 'Thunderbird', 'Himalayan', 'Interceptor', 'Continental']
  },
  '4-Wheeler': {
    'Honda': ['City', 'Civic', 'Accord', 'CR-V', 'Amaze', 'WR-V'],
    'Toyota': ['Innova', 'Fortuner', 'Camry', 'Corolla', 'Etios', 'Glanza'],
    'Maruti Suzuki': ['Swift', 'Baleno', 'Dzire', 'Ertiga', 'Vitara Brezza', 'Celerio'],
    'Hyundai': ['i20', 'i10', 'Verna', 'Creta', 'Elantra', 'Tucson'],
    'Tata': ['Nexon', 'Harrier', 'Safari', 'Tiago', 'Tigor', 'Punch'],
    'Mahindra': ['XUV700', 'Scorpio', 'Bolero', 'Thar', 'XUV300', 'Marazzo'],
    'Ford': ['EcoSport', 'Endeavour', 'Figo', 'Aspire', 'Freestyle'],
    'Volkswagen': ['Polo', 'Vento', 'Tiguan', 'Passat', 'Jetta'],
    'Skoda': ['Rapid', 'Octavia', 'Superb', 'Kodiaq', 'Kushaq'],
    'Nissan': ['Micra', 'Sunny', 'Terrano', 'Kicks', 'Magnite']
  }
};

export const initialFormData = {
  clientName: '',
  clientPhone: '',
  clientAddress: '',
  vehicleType: '',
  vehicleTypeOther: '',
  vehicleMake: '',
  vehicleMakeOther: '',
  vehicleModel: '',
  vehicleModelOther: '',
  vehicleYear: '',
  licensePlate: '',
  jobDescription: '',
  priority: 'Medium',
  generalService: {
    washing: {
      selected: false,
      type: '' // top wash, full wash, polish
    },
    twoWheelerServices: {
      forkRepair: false,
      welding: false,
      showCupRepair: false,
      tyreChange: {
        selected: false,
        type: '' // front, rear
      },
      batteryChange: {
        selected: false,
        company: ''
      },
      nutBolt: false,
      customParts: []
    },
    engineService: {
      halfEngine: false,
      fullEngine: false,
      engineOil: {
        selected: false,
        brand: '' // Castrol, Shell, Mobil, etc.
      }
    }
  }
};
