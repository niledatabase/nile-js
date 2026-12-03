import { Nile } from '@niledatabase/server';
import { nextJs } from '@niledatabase/nextjs';

export const nile = Nile({
  debug: process.env.NODE_ENV !== 'production',
  extensions: [nextJs],
});
export const { handlers } = nile;
