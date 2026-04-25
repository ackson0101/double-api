const express = require("express");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ====== CONFIG TELEGRAM ======
const TOKEN = "8661486417:AAGF_AMEF9nb0B9CKYFUPT3phbinsstzufs";
const CHAT_ID = "5619717314";

// ====== DADOS ======
let historico = [];
let ultimoId = null;

// ====== PASTAS ======
const pasta1 = "C:/Users/tatia/OneDrive/Desktop/excel_double";
const pasta2 = "C:/Users/tatia/OneDrive/Desktop/excel_double_v2";

// ====== ARQUIVOS ======
const caminho1 = path.join(pasta1, "historico.csv");
const caminho2 = path.join(pasta2, "historico.csv");

// ====== CRIA PASTAS ======
if (!fs.existsSync(pasta1)) fs.mkdirSync(pasta1, { recursive: true });
if (!fs.existsSync(pasta2)) fs.mkdirSync(pasta2, { recursive: true });

// ====== CRIA ARQUIVOS ======
if (!fs.existsSync(caminho1)) fs.writeFileSync(caminho1, "Numero,Cor,Data\n");
if (!fs.existsSync(caminho2)) fs.writeFileSync(caminho2, "Numero,Cor,Data\n");

// ====== TRADUZ COR ======
function corTexto(cor) {
  if (cor === 0) return "Branco";
  if (cor === 1) return "Vermelho";
  if (cor === 2) return "Preto";
  return "Desconhecido";
}

// ====== EMOJI COR ======
function emojiCor(cor) {
  if (cor === "Vermelho") return "🔴";
  if (cor === "Preto") return "⚫";
  if (cor === "Branco") return "⚪";
  return "";
}

// ====== TELEGRAM ======
async function enviarTelegram(msg) {
  try {
    await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      chat_id: CHAT_ID,
      text: msg,
      parse_mode: "Markdown"
    });
  } catch (err) {
    console.log("Erro Telegram:", err.response?.data || err.message);
  }
}

// ====== BUSCA DOUBLE ======
async function buscarDouble() {
  try {
    const response = await axios.get(
      "https://blaze.bet.br/api/singleplayer-originals/originals/roulette_games/current/1"
    );

    const data = response.data;

    if (data.status === "complete" && data.id !== ultimoId) {
      ultimoId = data.id;

      const resultado = {
        id: data.id,
        numero: data.roll,
        cor: corTexto(data.color),
        dataHora: new Date().toLocaleString()
      };

      historico.unshift(resultado);

      if (historico.length > 500) historico.pop();

      const linha = `${resultado.numero},${resultado.cor},${resultado.dataHora}\n`;

      fs.appendFileSync(caminho1, linha);
      fs.appendFileSync(caminho2, linha);

      console.clear();
      console.log("🎯 NOVA RODADA");
      console.log(resultado);

      // ====== MENSAGEM BONITA ======
      const mensagem = `
🎯 *NOVA RODADA*

👉 *Número:* ${resultado.numero}
🎨 *Cor:* ${resultado.cor} ${emojiCor(resultado.cor)}
🆔 *ID:* ${resultado.id}
⏰ *Hora:* ${resultado.dataHora}
`;

      enviarTelegram(mensagem);
    }
  } catch (err) {
    console.log("Erro:", err.message);
  }
}

// ====== LOOP ======
setInterval(buscarDouble, 2000);

// ====== ROTAS ======
app.get("/", (req, res) => {
  res.json({
    status: "online",
    mensagem: "API Double ativa",
    total: historico.length
  });
});

app.get("/historico", (req, res) => {
  res.json(historico);
});

app.get("/ultimo", (req, res) => {
  res.json(historico[0] || {});
});

// ====== START ======
app.listen(PORT, () => {
  console.log("🚀 Bot rodando + Telegram ativo");
  console.log("🌐 API rodando na porta " + PORT);
});