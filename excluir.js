// Exclusão de conta fora do jogo. URL e chave publicável iguais às de data/online/backend.json:
// elas são públicas. A chave secreta do servidor nunca pode aparecer aqui.
const URL_SERVIDOR = "https://vkiuiqhjshhbczpvtqwc.supabase.co";
const CHAVE = "sb_publishable_xPWmQtsBBglG585YYig0ow_j6OuPGSi";

const TEXTOS = {
  "pt-BR": {
    enviando: "Excluindo a conta...",
    pronto: "Conta excluída. Seus dados no servidor foram apagados.",
    credenciais: "E-mail ou senha incorretos. Nada foi apagado.",
    espera: "Muitas tentativas. Aguarde alguns minutos. Nada foi apagado.",
    rede: "Não foi possível falar com o servidor. Confira sua internet e tente de novo.",
    falha: "O servidor não conseguiu excluir agora. Tente mais tarde ou peça por e-mail.",
  },
  en: {
    enviando: "Deleting the account...",
    pronto: "Account deleted. Your data on the server was erased.",
    credenciais: "Wrong email or password. Nothing was deleted.",
    espera: "Too many attempts. Wait a few minutes. Nothing was deleted.",
    rede: "Could not reach the server. Check your connection and try again.",
    falha: "The server could not delete it now. Try later or ask by email.",
  },
};

const textos = TEXTOS[document.documentElement.lang] || TEXTOS.en;
const form = document.getElementById("excluir");
const [email, senha, palavra] = ["email", "senha", "palavra"].map((id) => document.getElementById(id));
const botao = form.querySelector("button");
const aviso = document.getElementById("aviso");
let ocupado = false;

function conferir() {
  const confirmou = palavra.value.trim().toUpperCase() === form.dataset.word;
  botao.disabled = ocupado || !confirmou || !email.validity.valid || !senha.value;
}

function avisar(texto, tipo = "") {
  aviso.textContent = texto;
  aviso.className = tipo;
}

function pedir(caminho, corpo, sessao) {
  const cabecalhos = { "Content-Type": "application/json", apikey: CHAVE };
  if (sessao) cabecalhos.Authorization = "Bearer " + sessao;
  return fetch(URL_SERVIDOR + caminho, { method: "POST", headers: cabecalhos, body: JSON.stringify(corpo) });
}

async function excluir() {
  const entrada = await pedir("/auth/v1/token?grant_type=password", { email: email.value.trim(), password: senha.value });
  if (entrada.status === 429) return avisar(textos.espera, "erro");
  if (entrada.status === 400) return avisar(textos.credenciais, "erro");
  const sessao = entrada.ok ? (await entrada.json()).access_token : "";
  if (!sessao) return avisar(textos.falha, "erro");
  const exclusao = await pedir("/rest/v1/rpc/delete_my_account", {}, sessao);
  if (!exclusao.ok) return avisar(textos.falha, "erro");
  form.reset();
  avisar(textos.pronto, "ok");
}

form.addEventListener("input", conferir);
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (ocupado || botao.disabled) return;
  ocupado = true;
  conferir();
  avisar(textos.enviando);
  try {
    await excluir();
  } catch {
    avisar(textos.rede, "erro");
  }
  ocupado = false;
  conferir();
});
