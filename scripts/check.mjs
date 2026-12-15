import { readFileSync, existsSync } from "node:fs";
import { statusHorario } from "../js/horario.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const config = readFileSync(new URL("../js/config.js", import.meta.url), "utf8");
const falhas = [];

function exigir(condicao, mensagem) {
  if (!condicao) falhas.push(mensagem);
}

function contar(texto) {
  return html.split(texto).length - 1;
}

const obrigatorios = [
  "Segunda a Sexta, das 09h às 19h",
  "Sábado, das 09h às 14h",
  "Domingo: fechado",
  "(51) 3397-0177",
  "tel:+555133970177",
  "tavinhomotobikes@hotmail.com",
  "https://www.facebook.com/Nassermotos",
  "Mo-Fr 09:00-19:00",
  "Sa 09:00-14:00",
  "imagens/fachada.webp",
  "Peças e acessórios para motos e bicicletas. Serviços e box rápido.",
  "Tavinho Moto e Bike",
  "R. Martins Félix Berta, 2685",
  "91260-650",
];

for (const texto of obrigatorios) {
  exigir(html.includes(texto), `faltando: ${texto}`);
}

exigir(contar("Segunda a Sexta, das 09h às 19h") >= 3, "horário de semana pouco repetido");
exigir(contar("Sábado, das 09h às 14h") >= 3, "horário de sábado pouco repetido");
exigir(contar("Domingo: fechado") >= 3, "domingo fechado pouco repetido");
exigir(!/consulte por telefone/i.test(html), "placeholder de horário ainda está na página");
exigir(!/wa\.me\/55\d/.test(html), "link de WhatsApp com número no HTML");

for (const linha of config.split("\n")) {
  const codigo = linha.replace(/\/\/.*$/, "").trim();
  exigir(!/WHATSAPP_NUMERO\s*=/.test(codigo), "número de WhatsApp não pode estar ativo");
}
exigir(config.includes("WHATSAPP_NUMERO"), "falta o placeholder comentado do WhatsApp");

for (let i = 1; i <= 15; i += 1) {
  const nome = String(i).padStart(2, "0");
  exigir(html.includes(`imagens/foto-${nome}.webp`), `faltando foto ${nome}`);
  for (const ext of ["webp", "jpg"]) {
    const caminho = new URL(`../imagens/foto-${nome}.${ext}`, import.meta.url);
    exigir(existsSync(caminho), `arquivo imagens/foto-${nome}.${ext}`);
  }
}
exigir(existsSync(new URL("../imagens/fachada.webp", import.meta.url)), "fachada.webp");
exigir(existsSync(new URL("../imagens/fachada.jpg", import.meta.url)), "fachada.jpg");

const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
exigir(json, "schema.org ausente");
if (json) {
  const dados = JSON.parse(json[1]);
  exigir(Array.isArray(dados.openingHours), "openingHours não é lista");
  exigir(dados.openingHours.includes("Mo-Fr 09:00-19:00"), "openingHours sem semana");
  exigir(dados.openingHours.includes("Sa 09:00-14:00"), "openingHours sem sábado");
  exigir(dados.openingHours.length === 2, "openingHours deve ter só semana e sábado");
  exigir(dados.telephone === "+55-51-3397-0177", "telefone do schema");
  const spec = dados.openingHoursSpecification;
  exigir(spec?.[0]?.opens === "09:00" && spec?.[0]?.closes === "19:00", "semana 09:00–19:00");
  exigir(spec?.[1]?.opens === "09:00" && spec?.[1]?.closes === "14:00", "sábado 09:00–14:00");
  exigir(!JSON.stringify(spec).includes("Sunday"), "domingo não entra como dia aberto");
}

const desc = html.match(/<meta name="description" content="([^"]+)"/);
exigir(desc, "meta description");
if (desc) exigir(desc[1].length <= 170, `description longa (${desc[1].length})`);

const casos = [
  [1, 9 * 60, true, "Aberto agora · fecha às 19h"],
  [3, 12 * 60, true, "Aberto agora · fecha às 19h"],
  [5, 19 * 60, false, "Fechado agora · abre amanhã às 09h"],
  [1, 8 * 60 + 59, false, "Fechado agora · abre hoje às 09h"],
  [6, 10 * 60, true, "Aberto agora · fecha às 14h"],
  [6, 14 * 60, false, "Fechado agora · abre na segunda às 09h"],
  [6, 8 * 60, false, "Fechado agora · abre hoje às 09h"],
  [0, 15 * 60, false, "Fechado agora · abre amanhã às 09h"],
];
for (const [dia, minutos, aberto, texto] of casos) {
  const resultado = statusHorario(dia, minutos);
  exigir(resultado.aberto === aberto && resultado.texto === texto, `horário ${dia} ${minutos}: ${resultado.texto}`);
}

if (falhas.length) {
  console.error(falhas.join("\n"));
  process.exit(1);
}
console.log("ok");
