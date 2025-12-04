import fs from "fs";
import path from "path";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const { id, html } = req.body;

    if (!id || !html) {
      return res.status(400).json({ error: "ID ou HTML ausente" });
    }

    // Caminho da pasta public/cards
    const cardsDir = path.join(process.cwd(), "public", "cards");

    // Garante que public/cards existe
    if (!fs.existsSync(cardsDir)) {
      fs.mkdirSync(cardsDir, { recursive: true });
    }

    // Caminho final do arquivo
    const filePath = path.join(cardsDir, `${id}.html`);

    // Salva o arquivo HTML
    fs.writeFileSync(filePath, html);

    return res.status(200).json({
      ok: true,
      url: `/cards/${id}.html`
    });

  } catch (err) {
    console.error("Erro ao publicar:", err);
    return res.status(500).json({ error: "Erro interno ao publicar", details: err.message });
  }
}
