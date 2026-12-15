import dns from 'node:dns';
import mongoose from 'mongoose';

const dnsServers = process.env.DNS_SERVERS?.split(',').map((value) => value.trim()).filter(Boolean);
if (dnsServers?.length) dns.setServers(dnsServers);

export const connectDB = async () => {
  if (!process.env.MONGO_URI) throw new Error('Falta configurar MONGO_URI');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB conectado');
};
