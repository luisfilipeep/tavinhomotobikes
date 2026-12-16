# Tavinho Motobikes

Site da oficina de motos e bicicletas em Porto Alegre.

## Horário

Segunda a Sexta, das 09h às 19h.  
Sábado, das 09h às 14h.  
Domingo: fechado.

O texto aparece no hero, na avaliação, no contato e no rodapé. O `openingHours` do schema.org está no `index.html`. O aviso de aberto ou fechado usa `js/horario.js` (fuso de Porto Alegre).

## WhatsApp

O número fica só em `js/config.js` (`WHATSAPP_NUMERO`). Hoje é o fixo (51) 3397-0177. Os botões de WhatsApp do site usam esse valor. Ligar fica só no contato e no rodapé.

## Pré-visualização

```bash
npm run build
npm start
```

Abra `http://127.0.0.1:4173`.
