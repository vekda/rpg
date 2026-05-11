import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const root = process.cwd();

const statBlockSchema = z.object({
  hp: z.number().positive(),
  mp: z.number().nonnegative(),
  strength: z.number().nonnegative(),
  magic: z.number().nonnegative(),
  defense: z.number().nonnegative(),
  speed: z.number().nonnegative(),
});

const jobSchema = z.object({
  id: z.string().startsWith('job_'),
  name: z.string().min(1),
  description: z.string().min(1),
  baseStats: statBlockSchema,
  skills: z.array(z.string().startsWith('skill_')).min(1),
});

const skillSchema = z.object({
  id: z.string().startsWith('skill_'),
  name: z.string().min(1),
  kind: z.enum(['physical', 'magic', 'healing', 'defense']),
  element: z.string().optional(),
  power: z.number().nonnegative(),
  cost: z.number().nonnegative(),
  target: z.enum(['enemy', 'ally', 'self']),
});

const enemySchema = z.object({
  id: z.string().startsWith('enemy_'),
  name: z.string().min(1),
  description: z.string().min(1),
  stats: statBlockSchema,
  rewards: z.object({
    exp: z.number().nonnegative(),
    jobExp: z.number().nonnegative(),
    gold: z.number().nonnegative(),
  }),
});

const itemSchema = z.object({
  id: z.string().startsWith('item_'),
  name: z.string().min(1),
  description: z.string().min(1),
  kind: z.enum(['consumable', 'weapon', 'armor', 'key']),
  price: z.number().nonnegative(),
  effect: z.record(z.string(), z.unknown()).optional(),
});

function readJson(relativePath: string): unknown {
  const fullPath = path.join(root, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function validateCollection(name: string, relativePath: string, schema: z.ZodType): void {
  const data = readJson(relativePath);
  z.array(schema).parse(data);
  console.log(`✓ ${name}: ${relativePath}`);
}

validateCollection('jobs', 'src/data/jobs/jobs.json', jobSchema);
validateCollection('skills', 'src/data/skills/skills.json', skillSchema);
validateCollection('enemies', 'src/data/enemies/enemies.json', enemySchema);
validateCollection('items', 'src/data/items/items.json', itemSchema);
