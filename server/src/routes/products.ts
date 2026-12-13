import { Router, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import { PRODUCT_CATEGORIES, Product } from '../models/Product.js';

const router = Router();

const SORT_OPTIONS: Record<string, Record<string, 1 | -1>> = {
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
  newest: { createdAt: -1, _id: -1 },
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePriceParam(value: unknown, paramName: string): { value?: number; error?: string } {
  if (typeof value !== 'string' || value.trim() === '') {
    return {};
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: `Invalid ${paramName} parameter` };
  }

  return { value: parsed };
}

router.get('/', async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const filter: Record<string, unknown> = { isActive: true };
  const { category, search, minPrice, maxPrice, sort } = req.query;

  if (typeof category === 'string' && category.trim() !== '') {
    const trimmed = category.trim();
    const matchedCategory = PRODUCT_CATEGORIES.find(
      (item) => item.toLowerCase() === trimmed.toLowerCase(),
    );
    filter.category = matchedCategory ?? trimmed;
  }

  if (typeof search === 'string' && search.trim() !== '') {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: pattern }, { brand: pattern }, { description: pattern }];
  }

  const minParsed = parsePriceParam(minPrice, 'minPrice');
  if (minParsed.error) {
    return res.status(400).json({ error: minParsed.error });
  }

  const maxParsed = parsePriceParam(maxPrice, 'maxPrice');
  if (maxParsed.error) {
    return res.status(400).json({ error: maxParsed.error });
  }

  if (minParsed.value !== undefined || maxParsed.value !== undefined) {
    const priceRange: { $gte?: number; $lte?: number } = {};
    if (minParsed.value !== undefined) {
      priceRange.$gte = minParsed.value;
    }
    if (maxParsed.value !== undefined) {
      priceRange.$lte = maxParsed.value;
    }
    filter.price = priceRange;
  }

  const sortKey = typeof sort === 'string' ? sort.trim() : 'newest';
  const sortOrder = SORT_OPTIONS[sortKey] ?? SORT_OPTIONS.newest;

  const products = await Product.find(filter).sort(sortOrder).lean();
  return res.json(products);
});

router.get('/:slug', async (req: Request, res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected' });
  }

  const slug = String(req.params.slug).trim().toLowerCase();
  const product = await Product.findOne({ slug, isActive: true }).lean();

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json(product);
});

export default router;
