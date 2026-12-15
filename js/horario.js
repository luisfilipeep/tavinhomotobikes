/**
 * Horário confirmado da loja, fuso de Porto Alegre (America/Sao_Paulo).
 * Segunda a Sexta, das 09h às 19h
 * Sábado, das 09h às 14h
 * Domingo: fechado
 *
 * Se o horário mudar, atualize estas constantes e o texto visível
 * e o openingHours do schema.org em index.html.
 */
const ABRE = 9 * 60;
const FECHA_SEMANA = 19 * 60;
const FECHA_SABADO = 14 * 60;

const NOMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function faixaDoDia(dia) {
  if (dia === 0) return null;
  if (dia === 6) return { abre: ABRE, fecha: FECHA_SABADO, fechaLabel: "14h" };
  return { abre: ABRE, fecha: FECHA_SEMANA, fechaLabel: "19h" };
}

export function statusHorario(dia, minutos) {
  const hoje = faixaDoDia(dia);
  const aberto = Boolean(hoje && minutos >= hoje.abre && minutos < hoje.fecha);
  if (aberto) {
    return {
      aberto: true,
      texto: `Aberto agora · fecha às ${hoje.fechaLabel}`,
      dia,
    };
  }

  for (let i = 0; i <= 6; i += 1) {
    const d = (dia + i) % 7;
    const faixa = faixaDoDia(d);
    if (!faixa) continue;
    if (i === 0 && minutos < faixa.abre) {
      return { aberto: false, texto: "Fechado agora · abre hoje às 09h", dia };
    }
    if (i === 0) continue;
    if (i === 1) {
      return { aberto: false, texto: "Fechado agora · abre amanhã às 09h", dia };
    }
    const prep = d === 6 ? "no" : "na";
    return {
      aberto: false,
      texto: `Fechado agora · abre ${prep} ${NOMES[d]} às 09h`,
      dia,
    };
  }

  return { aberto: false, texto: "Fechado agora", dia };
}

export function relogioPortoAlegre(date) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(
    fmt.formatToParts(date).map((part) => [part.type, part.value]),
  );
  let hora = Number(parts.hour);
  const minuto = Number(parts.minute);
  if (hora === 24) hora = 0;
  const dia = DIAS[parts.weekday];
  if (dia == null || Number.isNaN(hora) || Number.isNaN(minuto)) {
    return { dia: null, minutos: NaN };
  }
  return { dia, minutos: hora * 60 + minuto };
}
