import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { type IProduct, Product } from './models/Product.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const sampleProducts: Omit<IProduct, 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'AMD Ryzen 5 7600',
    slug: 'amd-ryzen-5-7600',
    category: 'CPU',
    brand: 'AMD',
    price: 18499,
    stock: 18,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Ryzen+5+7600',
    description:
      '6-core, 12-thread Zen 4 desktop processor for AM5 platforms with included Wraith Stealth cooler.',
    specs: {
      socket: 'AM5',
      cores: 6,
      threads: 12,
      baseClock: '3.8 GHz',
      boostClock: '5.1 GHz',
      tdpWatts: 65,
      integratedGraphics: true,
    },
    isActive: true,
  },
  {
    name: 'AMD Ryzen 7 7800X3D',
    slug: 'amd-ryzen-7-7800x3d',
    category: 'CPU',
    brand: 'AMD',
    price: 38999,
    stock: 9,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Ryzen+7+7800X3D',
    description:
      '8-core gaming flagship featuring AMD 3D V-Cache technology for high-FPS 1080p and 1440p rigs.',
    specs: {
      socket: 'AM5',
      cores: 8,
      threads: 16,
      baseClock: '4.2 GHz',
      boostClock: '5.0 GHz',
      l3CacheMB: 96,
      tdpWatts: 120,
      integratedGraphics: true,
    },
    isActive: true,
  },
  {
    name: 'Intel Core i5-14400F',
    slug: 'intel-core-i5-14400f',
    category: 'CPU',
    brand: 'Intel',
    price: 17299,
    stock: 22,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Core+i5-14400F',
    description:
      '10-core (6P + 4E) LGA1700 processor delivering strong mid-range gaming and productivity value.',
    specs: {
      socket: 'LGA1700',
      cores: 10,
      threads: 16,
      baseClock: '2.5 GHz',
      boostClock: '4.7 GHz',
      tdpWatts: 65,
      integratedGraphics: false,
    },
    isActive: true,
  },
  {
    name: 'ASUS Dual GeForce RTX 4060 OC 8GB',
    slug: 'asus-dual-rtx-4060-oc-8gb',
    category: 'GPU',
    brand: 'ASUS',
    price: 28999,
    stock: 14,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=RTX+4060+OC+8GB',
    description:
      'Compact dual-fan Ada Lovelace graphics card with DLSS 3 support and quiet axial-tech cooling.',
    specs: {
      chipset: 'GeForce RTX 4060',
      vramGB: 8,
      memoryType: 'GDDR6',
      lengthMm: 227,
      tdpWatts: 115,
      recommendedPsuWatts: 550,
    },
    isActive: true,
  },
  {
    name: 'Sapphire Pulse Radeon RX 7700 XT 12GB',
    slug: 'sapphire-pulse-rx-7700-xt-12gb',
    category: 'GPU',
    brand: 'Sapphire',
    price: 41999,
    stock: 7,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=RX+7700+XT+12GB',
    description:
      '1440p rasterization powerhouse with 12GB GDDR6 memory and dual-X cooling.',
    specs: {
      chipset: 'Radeon RX 7700 XT',
      vramGB: 12,
      memoryType: 'GDDR6',
      lengthMm: 280,
      tdpWatts: 245,
      recommendedPsuWatts: 700,
    },
    isActive: true,
  },
  {
    name: 'Zotac Gaming GeForce RTX 4070 Super Twin Edge 12GB',
    slug: 'zotac-rtx-4070-super-twin-edge-12gb',
    category: 'GPU',
    brand: 'Zotac',
    price: 58999,
    stock: 5,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=RTX+4070+Super+12GB',
    description:
      'High-refresh 1440p and entry 4K NVIDIA GPU with IceStorm 2.0 cooling and 12GB GDDR6X VRAM.',
    specs: {
      chipset: 'GeForce RTX 4070 Super',
      vramGB: 12,
      memoryType: 'GDDR6X',
      lengthMm: 234,
      tdpWatts: 220,
      recommendedPsuWatts: 650,
    },
    isActive: true,
  },
  {
    name: 'MSI B650M Gaming Plus WiFi',
    slug: 'msi-b650m-gaming-plus-wifi',
    category: 'Motherboard',
    brand: 'MSI',
    price: 14999,
    stock: 12,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=MSI+B650M+WiFi',
    description:
      'Micro-ATX AM5 motherboard with DDR5 support, dual M.2 Gen4 slots, 2.5G LAN, and Wi-Fi 6E.',
    specs: {
      socket: 'AM5',
      chipset: 'B650',
      formFactor: 'mATX',
      memoryType: 'DDR5',
      memorySlots: 4,
      maxMemoryGB: 192,
      wifi: true,
    },
    isActive: true,
  },
  {
    name: 'Gigabyte B760M DS3H AX DDR5',
    slug: 'gigabyte-b760m-ds3h-ax-ddr5',
    category: 'Motherboard',
    brand: 'Gigabyte',
    price: 13499,
    stock: 15,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Gigabyte+B760M+AX',
    description:
      'Reliable LGA1700 Micro-ATX motherboard supporting Intel 12th/13th/14th Gen CPUs and DDR5 RAM.',
    specs: {
      socket: 'LGA1700',
      chipset: 'B760',
      formFactor: 'mATX',
      memoryType: 'DDR5',
      memorySlots: 4,
      maxMemoryGB: 192,
      wifi: true,
    },
    isActive: true,
  },
  {
    name: 'Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz CL30',
    slug: 'corsair-vengeance-32gb-ddr5-6000',
    category: 'RAM',
    brand: 'Corsair',
    price: 10499,
    stock: 20,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Vengeance+32GB+DDR5',
    description:
      'Low-profile 32GB dual-channel DDR5 kit tuned for AMD EXPO and Intel XMP 3.0 profiles.',
    specs: {
      type: 'DDR5',
      capacityGB: 32,
      modules: '2x16GB',
      speedMHz: 6000,
      casLatency: 30,
    },
    isActive: true,
  },
  {
    name: 'Kingston Fury Beast 16GB (1x16GB) DDR5 5600MHz',
    slug: 'kingston-fury-beast-16gb-ddr5-5600',
    category: 'RAM',
    brand: 'Kingston',
    price: 4799,
    stock: 26,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Fury+Beast+16GB+DDR5',
    description:
      'Single 16GB DDR5 memory stick ideal for budget DDR5 builds with future 32GB upgrade headroom.',
    specs: {
      type: 'DDR5',
      capacityGB: 16,
      modules: '1x16GB',
      speedMHz: 5600,
      casLatency: 36,
    },
    isActive: true,
  },
  {
    name: 'WD Black SN770 1TB M.2 NVMe Gen4 SSD',
    slug: 'wd-black-sn770-1tb-nvme',
    category: 'Storage',
    brand: 'Western Digital',
    price: 6499,
    stock: 30,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=WD+Black+SN770+1TB',
    description:
      'High-speed PCIe Gen4 NVMe solid state drive reaching up to 5,150 MB/s sequential read speeds.',
    specs: {
      capacityGB: 1000,
      formFactor: 'M.2 2280',
      interface: 'PCIe Gen4 x4 NVMe',
      readSpeedMBs: 5150,
      writeSpeedMBs: 4900,
    },
    isActive: true,
  },
  {
    name: 'Crucial P3 Plus 2TB M.2 NVMe Gen4 SSD',
    slug: 'crucial-p3-plus-2tb-nvme',
    category: 'Storage',
    brand: 'Crucial',
    price: 10899,
    stock: 16,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Crucial+P3+Plus+2TB',
    description:
      'Spacious 2TB Gen4 NVMe SSD for modern game libraries, video projects, and fast OS boot.',
    specs: {
      capacityGB: 2000,
      formFactor: 'M.2 2280',
      interface: 'PCIe Gen4 x4 NVMe',
      readSpeedMBs: 5000,
      writeSpeedMBs: 4200,
    },
    isActive: true,
  },
  {
    name: 'Corsair RM750e 750W 80+ Gold Fully Modular PSU',
    slug: 'corsair-rm750e-750w-gold-psu',
    category: 'PSU',
    brand: 'Corsair',
    price: 9499,
    stock: 14,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Corsair+RM750e+750W',
    description:
      'ATX 3.0 & PCIe 5.0 compliant 750W 80+ Gold power supply with 12VHPWR cable and Zero RPM mode.',
    specs: {
      wattage: 750,
      efficiency: '80+ Gold',
      modular: 'Fully Modular',
      atxStandard: 'ATX 3.0',
    },
    isActive: true,
  },
  {
    name: 'Lian Li Lancool 216 RGB ATX Mid-Tower Case',
    slug: 'lian-li-lancool-216-rgb-black',
    category: 'Case',
    brand: 'Lian Li',
    price: 8299,
    stock: 11,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=Lian+Li+Lancool+216',
    description:
      'High-airflow mesh mid-tower chassis with dual 160mm front ARGB fans and 360mm radiator support.',
    specs: {
      formFactor: 'Mid-Tower',
      supportedMotherboards: ['ATX', 'mATX', 'Mini-ITX', 'E-ATX'],
      maxGpuLengthMm: 392,
      maxCoolerHeightMm: 180.5,
    },
    isActive: true,
  },
  {
    name: 'DeepCool AK620 Dual Tower CPU Air Cooler',
    slug: 'deepcool-ak620-cpu-air-cooler',
    category: 'Cooler',
    brand: 'DeepCool',
    price: 5299,
    stock: 19,
    image: 'https://placehold.co/600x400/09090b/22d3ee?text=DeepCool+AK620',
    description:
      'Dual-tower, six-heatpipe CPU cooler with two 120mm FDB fans built to handle high-TDP processors.',
    specs: {
      type: 'Air Cooler',
      supportedSockets: ['AM5', 'AM4', 'LGA1700', 'LGA1200'],
      heightMm: 160,
      tdpRatingWatts: 260,
    },
    isActive: true,
  },
];

async function seedProducts(): Promise<void> {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.error('[Seed] Error: MONGO_URI is not set in server/.env.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('[Seed] Connected to MongoDB.');

    const deleted = await Product.deleteMany({});
    console.log(`[Seed] Cleared ${deleted.deletedCount} existing products.`);

    const inserted = await Product.insertMany(sampleProducts);
    console.log(`[Seed] Inserted ${inserted.length} sample products.`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[Seed] Error seeding products: ${message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('[Seed] Disconnected from MongoDB.');
    }
  }
}

void seedProducts();
