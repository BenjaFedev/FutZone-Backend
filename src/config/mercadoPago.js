import { MercadoPagoConfig } from 'mercadopago';

export const getMercadoPagoClient = () => {
  if (!process.env.MP_ACCESS_TOKEN) throw new Error('Falta configurar MP_ACCESS_TOKEN');
  return new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
};
