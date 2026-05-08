"use server";

import { BUDGETS, type Budget, type ContactState } from "./contact-types";

type LeadData = {
  nombre: string;
  email: string;
  presupuesto: string;
  telefono: string;
  descripcion: string;
  ts: string;
};

async function postToAirtable(data: LeadData) {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const table = process.env.AIRTABLE_TABLE_NAME ?? "Leads";

  if (!token || !baseId) {
    throw new Error("Airtable no configurado (AIRTABLE_TOKEN o AIRTABLE_BASE_ID faltantes).");
  }

  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: {
        timestamp: data.ts,
        nombre: data.nombre,
        email: data.email,
        presupuesto: data.presupuesto,
        telefono: data.telefono,
        descripcion: data.descripcion,
      },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Airtable ${res.status}: ${body}`);
  }
}

export async function submitContact(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const presupuesto = String(formData.get("presupuesto") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();

  if (!nombre || nombre.length < 2) {
    return { ok: false, message: "Ingresá un nombre válido." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "El email no parece válido." };
  }
  if (!BUDGETS.includes(presupuesto as Budget)) {
    return { ok: false, message: "Elegí un rango de presupuesto." };
  }
  if (descripcion.length > 1000) {
    return { ok: false, message: "La descripción es demasiado larga (máx 1000 caracteres)." };
  }

  const payload: LeadData = {
    nombre,
    email,
    presupuesto,
    telefono,
    descripcion,
    ts: new Date().toISOString(),
  };

  try {
    await postToAirtable(payload);
  } catch (err) {
    console.error("[contact] Airtable failed:", err);
    return { ok: false, message: "No se pudo enviar, intentá de nuevo." };
  }

  return { ok: true, message: "¡Gracias! Te contacto pronto." };
}
