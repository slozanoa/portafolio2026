# Integración Form → Airtable

Documentación de la integración del formulario de contacto con Airtable, usando **Next.js Server Actions** y la **API REST oficial de Airtable**.

---

## 📌 Cosas a tener en cuenta

### Seguridad

- **El token de Airtable NUNCA llega al browser.** Vive solo en `.env.local`, leído server-side por el Server Action.
- **Principio de mínimo privilegio**: el Personal Access Token (PAT) tiene únicamente el scope `data.records:write`, scopeado a UNA sola base.
- **Nunca commitees `.env.local`.** El `.gitignore` por defecto de `create-next-app` ya tiene `.env*` ignorado, pero verificalo antes del primer push.
- Si por error subiste un token a GitHub: **revocá el token inmediatamente** desde https://airtable.com/create/tokens y generá uno nuevo.

### Validación

- La validación corre **en el servidor** (Server Action), no solo en el browser. Aunque alguien haga bypass del HTML5 `required`, los checks del backend lo bloquean.
- El campo `presupuesto` es un **Single select** en Airtable. Si mandás un valor que no está exactamente en la lista de opciones (`100-200`, `200-500`, `500+`), Airtable rechaza el record entero con error `INVALID_VALUE_FOR_COLUMN`.
- El campo `timestamp` debe ser tipo **Date con "Include a time field" activado**. Si no, no acepta el formato ISO `2026-05-07T19:30:00.000Z` y falla.

### Rate limits y degradación

- Airtable: **5 requests/segundo por base**. Sobrado para un form de contacto. Si llega tráfico mayor, conviene encolar (BullMQ, Vercel Queues).
- Si Airtable está caído, el form devuelve mensaje rojo "No se pudo enviar, intentá de nuevo." sin crashear la app.
- Los errores se loggean al server con `console.error` para debug — el usuario nunca ve detalles internos.

### Coupling con el form

- Si agregás una opción nueva al `<select>` de presupuesto en el form, **TENÉS que agregarla también** como opción en el Single Select de Airtable. Si te molesta este coupling, cambiá el field a Long text en Airtable (pierde validación pero gana flexibilidad).

---

## 📁 Archivos de entorno

### `.env.local` (privado, NO commitear)

```env
AIRTABLE_TOKEN=patXXXXXXXXXXXXX.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY
AIRTABLE_BASE_ID=appXXXXXXXXXXXXXX
AIRTABLE_TABLE_NAME=portafolio
```

| Variable | Dónde se obtiene |
|---|---|
| `AIRTABLE_TOKEN` | https://airtable.com/create/tokens → Create new token (scope `data.records:write`) |
| `AIRTABLE_BASE_ID` | URL de la base: `airtable.com/appXXXXX/...` — el segmento que empieza con `app` |
| `AIRTABLE_TABLE_NAME` | Nombre exacto de la tabla en Airtable (case-sensitive) |

### `.env.example` (público, sí commitear)

```env
AIRTABLE_TOKEN=
AIRTABLE_BASE_ID=
AIRTABLE_TABLE_NAME=Leads
```

Sirve como plantilla para que cualquiera que clone el repo sepa qué variables necesita.

### Cómo crear `.env.local`

```bash
cd /ruta/al/proyecto
cat > .env.local << 'EOF'
AIRTABLE_TOKEN=patXXX.YYY
AIRTABLE_BASE_ID=appXXX
AIRTABLE_TABLE_NAME=portafolio
EOF
```

⚠️ Después de crear o modificar `.env.local`, **reiniciar el dev server** — las env vars solo se cargan al boot.

---

## 🔌 Server Action — el consumo de la API

📄 **`src/app/actions/contact.ts`**

```typescript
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
    throw new Error("Airtable no configurado.");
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
  // 1) Extraer y limpiar campos
  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const presupuesto = String(formData.get("presupuesto") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();

  // 2) Validaciones server-side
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
    return { ok: false, message: "La descripción es demasiado larga." };
  }

  // 3) Armar payload con timestamp ISO
  const payload: LeadData = {
    nombre, email, presupuesto, telefono, descripcion,
    ts: new Date().toISOString(),
  };

  // 4) Disparar request a Airtable
  try {
    await postToAirtable(payload);
  } catch (err) {
    console.error("[contact] Airtable failed:", err);
    return { ok: false, message: "No se pudo enviar, intentá de nuevo." };
  }

  return { ok: true, message: "¡Gracias! Te contacto pronto." };
}
```

### Puntos clave del Server Action

1. **`"use server"` en la primera línea** — marca el archivo como server-only. Cualquier intento de importarlo desde un Client Component no funciona como import normal: Next.js genera un endpoint RPC automáticamente.
2. **Firma `(prevState, formData) => Promise<State>`** — formato exigido por `useActionState` de React 19.
3. **Validación antes del fetch** — evitar gastar una request a Airtable si los datos son inválidos.
4. **`encodeURIComponent(table)`** — por si el nombre de la tabla tiene espacios o caracteres especiales.
5. **`cache: "no-store"`** — forzar que el fetch no se cachee.
6. **Wrap en try/catch** — capturar errores de red o de la API y devolver mensaje genérico al usuario.

---

## 📝 El Formulario — Client Component

📄 **`src/components/ContactForm.tsx`**

```tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitContact } from "@/app/actions/contact";
import { initialContactState } from "@/app/actions/contact-types";

const inputClass =
  "w-full rounded-2xl border border-border bg-surface px-5 py-4 text-base " +
  "focus-visible:border-[color:var(--accent)] focus-visible:ring-4 " +
  "focus-visible:ring-[color:var(--accent-soft)] transition-all duration-200";

const labelClass = "mb-2 block text-xs font-semibold uppercase tracking-widest";

export function ContactForm() {
  const [state, formAction] = useActionState(submitContact, initialContactState);

  return (
    <form action={formAction} className="space-y-7" noValidate>
      {/* Nombre + Email en grid de 2 columnas */}
      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className={labelClass}>Nombre</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            placeholder="Tu nombre"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="tu@email.com"
            className={inputClass}
          />
        </div>
      </div>

      {/* Presupuesto - Single select que coincide con Airtable */}
      <div>
        <label htmlFor="presupuesto" className={labelClass}>
          Presupuesto (USD)
        </label>
        <select
          id="presupuesto"
          name="presupuesto"
          required
          defaultValue=""
          className={`${inputClass} cursor-pointer`}
        >
          <option value="" disabled>Elegí un rango</option>
          <option value="100-200">USD 100 – 200</option>
          <option value="200-500">USD 200 – 500</option>
          <option value="500+">USD 500 o más</option>
        </select>
      </div>

      {/* Teléfono opcional */}
      <div>
        <label htmlFor="telefono" className={labelClass}>
          Teléfono <span className="text-muted/60">(opcional)</span>
        </label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          autoComplete="tel"
          placeholder="300 000 0000"
          className={inputClass}
        />
      </div>

      {/* Descripción opcional */}
      <div>
        <label htmlFor="descripcion" className={labelClass}>
          Contame brevemente tu proyecto <span className="text-muted/60">(opcional)</span>
        </label>
        <textarea
          id="descripcion"
          name="descripcion"
          rows={6}
          maxLength={1000}
          placeholder="¿Qué necesitás? ¿Plazos? ¿Stack actual?"
          className={`${inputClass} resize-y`}
        />
      </div>

      {/* Botón enviar + mensaje de estado */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <SubmitButton />
        {state.message && (
          <p
            role={state.ok ? "status" : "alert"}
            aria-live="polite"
            className={`text-sm ${
              state.ok ? "text-[color:var(--accent)]" : "text-rose-500"
            }`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
```

### Puntos clave del formulario

1. **`"use client"`** — necesario porque usa hooks (`useActionState`, `useFormStatus`).
2. **`useActionState(action, initialState)`** — hook de React 19. Devuelve `[state, formAction]`. El `state` actualiza automáticamente cuando la action retorna.
3. **`<form action={formAction}>`** — atributo `action` recibe la función directamente, no una URL. Next.js maneja el RPC.
4. **`name` attribute en cada input** — esto es lo que va al `FormData.get(name)`.
5. **`required`, `minLength`, `maxLength`** — validación HTML5 como primera línea de defensa, pero la real corre en el server.
6. **`noValidate` en el form** — desactiva los popups feos del browser. Mostramos errores con nuestro propio mensaje.
7. **`autoComplete`** — mejora UX: el browser puede autollenar nombre/email/teléfono.
8. **`aria-live="polite"`** en el mensaje de estado — para lectores de pantalla.

---

## 🚀 El botón Enviar

```tsx
function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="
        inline-flex items-center justify-center rounded-full
        bg-gradient-to-br from-[color:var(--accent)] to-[color:var(--accent-2)]
        px-8 py-4 text-base font-semibold text-white
        shadow-[0_8px_24px_var(--accent-glow)]
        transition-all duration-200
        hover:scale-[1.02] hover:shadow-[0_12px_32px_var(--accent-glow)]
        disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100
        focus-visible:outline-none focus-visible:ring-4
        focus-visible:ring-[color:var(--accent-soft)]
      "
    >
      {pending ? "Enviando…" : "Enviar"}
    </button>
  );
}
```

### Por qué un componente separado

`useFormStatus` solo funciona si está dentro de un `<form>` que tenga una Server Action en su `action`. Si lo pusieras directamente en `ContactForm`, no funcionaría — necesita estar en un componente hijo del form.

### Qué hace `useFormStatus`

- `pending: true` mientras la Server Action está corriendo
- `pending: false` cuando termina (éxito o error)

Esto permite:
- Cambiar el texto del botón a "Enviando…"
- Deshabilitar el botón para evitar doble submit
- Bajarle la opacidad como feedback visual

**Sin necesidad de `useState` manual ni try/catch en el cliente.**

---

## 🧪 Cómo testear

### 1. Test directo de Airtable con curl

Antes de tocar el código, verificá que las credenciales funcionen:

```bash
curl -X POST "https://api.airtable.com/v0/<BASE_ID>/<TABLE_NAME>" \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "timestamp": "2026-05-07T19:30:00.000Z",
      "nombre": "Test",
      "email": "test@test.com",
      "presupuesto": "200-500",
      "telefono": "300 1234567",
      "descripcion": "Test desde curl"
    }
  }'
```

**Respuestas posibles:**

| Respuesta | Causa | Fix |
|---|---|---|
| `{"id":"rec...", "fields":{...}}` | ✅ Todo OK | — |
| `INVALID_PERMISSIONS_OR_MODEL_NOT_FOUND` | Token sin acceso a la base, o nombre de tabla mal escrito | Editar el PAT y agregar la base, verificar nombre exacto |
| `INVALID_VALUE_FOR_COLUMN` | El valor no coincide con Single select | Verificar opciones de `presupuesto` |
| `UNKNOWN_FIELD_NAME: "X"` | Falta crear ese field en la tabla | Crear el field con el nombre exacto |

### 2. Test desde el form

1. Reiniciar dev server: `npm run dev`
2. Abrir http://localhost:3000
3. Llenar el form, enviar
4. Esperar:
   - 🟢 Mensaje verde "¡Gracias! Te contacto pronto." en la UI
   - 📊 Fila nueva apareciendo en Airtable

### 3. Test de degradación

- Borrá `AIRTABLE_TOKEN` de `.env.local` y reiniciá → enviar form → debe ver error rojo.
- Poné un token inválido → mismo resultado.
- Apagá WiFi → mensaje "No se pudo enviar...".

---

## 🐛 Errores comunes

### "El servicio de contacto no está configurado"

→ `AIRTABLE_TOKEN` o `AIRTABLE_BASE_ID` no están seteadas en `.env.local`, o el dev server no se reinició después de crearlas.

### Mensaje rojo "No se pudo enviar, intentá de nuevo."

→ Mirá la terminal del dev server. Va a aparecer `[contact] Airtable failed: ...` con el detalle del error de Airtable.

### Form se envía pero la fila no aparece en Airtable

→ Casi seguro que estás mirando una base/tabla distinta a la del `AIRTABLE_BASE_ID` configurado. Verificá los IDs en `.env.local` contra los de Airtable.

### Error CORS en el browser

→ No debería pasar nunca con Server Actions. Si pasa, hay algo raro en tu setup de Next.js. Verificá que el archivo de la action tenga `"use server"` en la primera línea.

---

## 📚 Recursos

- [Airtable Web API docs](https://airtable.com/developers/web/api/introduction)
- [Next.js Server Actions docs](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)
- [React `useActionState`](https://react.dev/reference/react/useActionState)
- [React `useFormStatus`](https://react.dev/reference/react-dom/hooks/useFormStatus)
