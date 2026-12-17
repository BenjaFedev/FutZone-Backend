const ZONA = 'America/Argentina/Tucuman';

export const fechaHoy = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: ZONA });
};

export const minutosAhora = () => {
  const [horas, minutos] = new Date()
    .toLocaleTimeString('en-GB', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .split(':');

  return Number(horas) * 60 + Number(minutos);
};

export const sumarDias = (fecha, dias) => {
  const nuevaFecha = new Date(`${fecha}T12:00:00`);
  nuevaFecha.setDate(nuevaFecha.getDate() + dias);
  return nuevaFecha.toISOString().slice(0, 10);
};

export const generarTurnos = (apertura, cierre) => {
  const inicio = Number(apertura.slice(0, 2));
  const fin = Number(cierre.slice(0, 2));
  const turnos = [];

  for (let hora = inicio; hora < fin; hora++) {
    turnos.push(`${String(hora).padStart(2, '0')}:00`);
  }

  return turnos;
};