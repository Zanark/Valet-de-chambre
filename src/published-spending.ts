import config from '../config/garment-spending.json' with { type: 'json' };
import { mergeSpending, type Spending } from './spending';

export const publishedSpending: Readonly<Spending> = config.garmentSpending;

export function spendingWithPublishedDefaults(local: Spending): Spending {
  return mergeSpending(publishedSpending, local).spending;
}
