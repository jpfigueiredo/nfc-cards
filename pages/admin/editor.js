import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function Editor() {
  const router = useRouter();
  const { id } = router.query;

  const [data, setData] = useState(null);

  useEffect(() => {
    if (!id) return;

    fetch(`/api/get?id=${id}`)
      .then((r) => r.json())
      .then((d) => setData(d));
  }, [id]);

  if (!data) return <div>Carregando...</div>;

  function addButton() {
    const buttons = [...(data.buttons || [])];
    buttons.push({ text: "", link: "", icon: "" });
    setData({ ...data, buttons });
  }

  function addService() {
    const services = [...(data.services || [])];
    services.push({
      title: "",
      description: "",
      price: "",
      images: [],
    });
    setData({ ...data, services });
  }

  async function save() {
    const newData = {
      ...data,
      background: {
        opacity: parseFloat(document.getElementById("bgOpacity").value),
      },
      contact: {
        name: document.getElementById("contactName").value,
        company: document.getElementById("contactCompany").value,
        phone: document.getElementById("contactPhone").value,
        email: document.getElementById("contactEmail").value,
        address: document.getElementById("contactAddress").value,
        notes: document.getElementById("contactNotes").value,
      },
      buttons: Array.from(document.querySelectorAll(".btn-text")).map(
        (inp, idx) => ({
          text: inp.value,
          link: document.querySelectorAll(".btn-link")[idx].value,
        })
      ),
      services: Array.from(document.querySelectorAll(".svc-title")).map(
        (inp, si) => ({
          title: inp.value,
          description: document.querySelectorAll(".svc-desc")[si].value,
          price: document.querySelectorAll(".svc-price")[si].value,
          images: data.services[si].images || [],
        })
      ),
    };

    document.getElementById("status").innerHTML = "Salvando...";

    const res = await fetch(`/api/save?id=${id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newData),
    });

    document.getElementById("status").innerHTML =
      res.ok ? "Salvo!" : "Erro ao salvar";
  }

  async function publicar() {
    const d = data;

    const bgStyle = d.background?.url
      ? `background-image:url('${d.background.url}');opacity:${d.background.opacity || 0.25}`
      : "";

    const logoTag = d.logo?.url
      ? `<img src="${d.logo.url}" style="width:120px;border-radius:12px;" />`
      : "";

    const buttons = (d.buttons || [])
      .map(
        (b) =>
          `<a href="${b.link}" style="display:block;margin:8px 0;padding:12px;background:#111;color:#fff;border-radius:8px;text-decoration:none;">${b.text}</a>`
      )
      .join("");

    const services = (d.services || [])
      .map(
        (s) =>
          `<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:18px;">${s.title}</div><div>${s.description}</div><div style="font-weight:700;margin-top:4px;">${s.price}</div></div>`
      )
      .join("");

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${d.contact?.name || "Cartão"}</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;margin:0;padding:0;background:#f3f4f6;">
<div style="max-width:480px;margin:24px auto;">
  <div style="height:260px;${bgStyle};background-size:cover;border-radius:12px;"></div>
  <div style="text-align:center;margin-top:-60px;">${logoTag}</div>

  <div style="padding:16px;background:#fff;border-radius:12px;margin-top:12px;">
    ${buttons}

    <div style="margin-top:12px;color:#666">
      <div style="font-weight:700">${d.contact?.name || ""}</div>
      <div>${d.contact?.company || ""}</div>
      <div>Tel: ${d.contact?.phone || ""}</div>
      <div>Email: ${d.contact?.email || ""}</div>
    </div>

    ${services}
  </div>
</div>
</body>
</html>`;

    await fetch(`/api/publish?id=${id}`, {
      method: "POST",
      headers: { "Content-Type": "text/html" },
      body: html,
    });

    alert("Publicado!");
  }

  return (
    <div className="container">
      <h2>Editando: {id}</h2>

      <div className="card">
        <label>Imagem de fundo</label>
        <input id="bgFile" type="file" accept="image/*" />

        <label>Opacidade</label>
        <input id="bgOpacity" defaultValue={data.background?.opacity || 0.25} />

        <label>Logo</label>
        <input id="logoFile" type="file" accept="image/*" />

        <h3>Contato</h3>
        <input id="contactName" className="input" defaultValue={data.contact?.name || ""} placeholder="Nome" />
        <input id="contactCompany" className="input" defaultValue={data.contact?.company || ""} placeholder="Empresa" />
        <input id="contactPhone" className="input" defaultValue={data.contact?.phone || ""} placeholder="Telefone" />
        <input id="contactEmail" className="input" defaultValue={data.contact?.email || ""} placeholder="Email" />
        <input id="contactAddress" className="input" defaultValue={data.contact?.address || ""} placeholder="Endereço" />
        <textarea id="contactNotes" className="input" defaultValue={data.contact?.notes || ""} placeholder="Observações" />

        <h3>Botões</h3>
        {(data.buttons || []).map((b, idx) => (
          <div key={idx} style={{ marginBottom: 8 }}>
            <input className="btn-text input" defaultValue={b.text || ""} />
            <input className="btn-link input" defaultValue={b.link || ""} />
            <input className="btn-icon input" type="file" data-idx={idx} accept="image/*" />
          </div>
        ))}
        <button className="btn" onClick={addButton}>+ Adicionar botão</button>

        <h3>Serviços</h3>
        {(data.services || []).map((s, si) => (
          <div key={si} style={{ marginBottom: 12 }}>
            <input className="svc-title input" defaultValue={s.title || ""} />
            <textarea className="svc-desc input" defaultValue={s.description || ""} />
            <input className="svc-price input" defaultValue={s.price || ""} />
            <input className="svc-img input" data-sidx={si} type="file" accept="image/*" />
          </div>
        ))}
        <button className="btn" onClick={addService}>+ Adicionar serviço</button>

        <div style={{ marginTop: 12 }}>
          <button className="btn" onClick={save}>Salvar</button>
          <button style={{ marginLeft: 8 }} className="btn" onClick={publicar}>Publicar</button>
        </div>

        <div id="status" className="status"></div>
      </div>
    </div>
  );
}
