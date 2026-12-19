import { NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"

const METODO_PAGO_LABEL: Record<string, string> = {
  transferencia_total: "Transferencia — Pago Total",
  tarjeta_credito:     "Tarjeta de Crédito",
  sena:                "Seña",
  sena_2_cuotas:       "Seña + 2 cuotas",
  sena_3_cuotas:       "Seña + 3 cuotas",
  formacion_contado:   "Pago de Contado",
  formacion_cuotas:    "En cuotas",
}

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    const body = await req.json()
    const {
      nombre,
      apellido,
      email,
      tallerNombre,
      localidad,
      precioFinal,
      moneda,
      modalidadPago,
      cuotas,
      fechaInicioTaller,
      esPrecioGratis,
      cartel,
    } = body
    const gratis = !!esPrecioGratis || !(precioFinal > 0)
    const cartelSeguro = cartel
      ? String(cartel).replace(/[&<>"']/g, (c: string) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string))
      : ""

    const fechaInscripcion = new Date().toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" })

    const montoSena = precioFinal ? Math.ceil(precioFinal * 0.35 / 1000) * 1000 : 0
    const montoAcordado = body.montoTransferir ? Number(body.montoTransferir) : modalidadPago === "sena" ? montoSena : precioFinal

    const metodoPagoLabel = body.metodoPagoTexto
      ? String(body.metodoPagoTexto)
      : METODO_PAGO_LABEL[modalidadPago] && String(modalidadPago).startsWith("formacion_")
      ? METODO_PAGO_LABEL[modalidadPago]
      : cuotas
      ? METODO_PAGO_LABEL[`sena_${cuotas}_cuotas`] ?? "Seña en cuotas"
      : METODO_PAGO_LABEL[modalidadPago === "total" ? "transferencia_total" : modalidadPago === "tarjeta" ? "tarjeta_credito" : "sena"] ?? modalidadPago

    const fechaTallerStr = fechaInicioTaller
      ? (() => {
          const [y, m, d] = fechaInicioTaller.slice(0, 10).split("-").map(Number)
          return new Date(y, m - 1, d).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
        })()
      : null

    // Mismo criterio que la página de inscripción: Biodecodificación cobra a otro alias
    const esBiodecodificacion =
      body.tallerSlug === "biodecodificacion" || /biodecodif/i.test(String(tallerNombre ?? ""))
    const aliasPago = body.tallerSlug === "formacion-mujer-medicina" ? "carladu.arte" : esBiodecodificacion ? "ckarcher.mp" : "coach.fercarcamo.mp"
    const mostrarAlias = !esPrecioGratis && precioFinal > 0 && modalidadPago !== "tarjeta"

    const { error } = await resend.emails.send({
      from: "Sentir <inscripciones@sentir.fun>",
      to: [email],
      replyTo: "Sentir.inscripciones@gmail.com",
      subject: gratis ? `✅ Inscripción confirmada — ${tallerNombre}` : `📋 Inscripción recibida — ${tallerNombre}`,
      html: `
        <!DOCTYPE html>
        <html lang="es">
        <head><meta charset="UTF-8" /></head>
        <body style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:0;background:#f3f4f6;">
          <div style="background:#78350f;border-radius:16px;padding:32px;margin:24px auto;color:white;text-align:center;">

            <h1 style="font-size:22px;font-weight:bold;margin:0 0 24px;">${nombre} ${apellido}</h1>

            <div style="background:rgba(255,255,255,0.15);border-radius:12px;padding:12px 24px;margin-bottom:12px;">
              <p style="color:rgba(255,255,255,0.7);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 4px;">INSCRIPCIÓN RECIBIDA — TALLER</p>
              <p style="font-size:20px;font-weight:bold;margin:0;">${tallerNombre}</p>
              ${localidad ? `<p style="font-size:14px;margin:4px 0 0;">📍 ${localidad}</p>` : ""}
            </div>

            <div style="background:rgba(255,255,255,0.15);border-radius:12px;padding:10px 24px;margin-bottom:6px;">
              <p style="color:rgba(255,255,255,0.7);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 2px;">FECHA DE INSCRIPCIÓN &nbsp;·&nbsp; <span style="color:white;font-weight:600;">${fechaInscripcion}</span>${fechaTallerStr ? `&nbsp;&nbsp;&nbsp;INICIO DEL TALLER &nbsp;·&nbsp; <span style="color:white;font-weight:600;">${fechaTallerStr}</span>` : ""}</p>
            </div>

            ${cartelSeguro ? `
            <div style="background:#6b21a8;border:2px solid #facc15;border-radius:12px;padding:14px 24px;margin-bottom:12px;">
              <p style="font-size:17px;font-weight:bold;margin:0;">🎁 ${cartelSeguro}</p>
            </div>` : ""}

            ${gratis ? `
            <div style="background:rgba(255,255,255,0.15);border-radius:12px;padding:10px 24px;margin-bottom:6px;">
              <p style="color:rgba(255,255,255,0.7);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 4px;">COSTO</p>
              <p style="font-size:15px;font-weight:600;margin:0;">Sin costo</p>
            </div>` : `
            <div style="background:rgba(255,255,255,0.15);border-radius:12px;padding:10px 24px;margin-bottom:6px;">
              <p style="color:rgba(255,255,255,0.7);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 4px;">FORMA DE PAGO</p>
              <p style="font-size:15px;font-weight:600;margin:0;">${metodoPagoLabel}${!esPrecioGratis && precioFinal > 0 ? `&emsp;<span style="font-size:18px;font-weight:bold;">$${montoAcordado.toLocaleString("es-AR")} ${moneda}</span>${modalidadPago === "sena" ? `&emsp;<span style="font-size:12px;color:rgba(255,255,255,0.6);">(total: $${precioFinal.toLocaleString("es-AR")})</span>` : ""}` : ""}</p>
            </div>`}

            ${mostrarAlias ? `
            <div style="background:rgba(255,255,255,0.15);border-radius:12px;padding:10px 24px;margin-bottom:6px;">
              <p style="color:rgba(255,255,255,0.7);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 4px;">DATOS PARA TRANSFERIR</p>
              <p style="font-size:20px;font-weight:bold;margin:0;">Alias: ${aliasPago}</p>
            </div>` : ""}

            ${gratis ? `
            <div style="background:rgba(255,255,255,0.2);border-radius:12px;padding:10px 24px;margin-bottom:16px;">
              <p style="font-size:14px;font-weight:bold;margin:0;">✅ Estado: CONFIRMADA</p>
            </div>` : `
            <div style="background:rgba(255,255,255,0.2);border-radius:12px;padding:10px 24px;margin-bottom:16px;">
              <p style="font-size:14px;font-weight:bold;margin:0 0 4px;">⏳ Estado: PENDIENTE hasta el pago</p>
              <p style="font-size:13px;color:rgba(255,255,255,0.85);margin:0;">Para confirmar tu lugar, respondé este mismo mail y envianos el comprobante de pago a</p>
              <a href="mailto:Sentir.inscripciones@gmail.com" style="color:white !important;font-size:14px;font-weight:bold;text-decoration:none;display:block;margin:4px 0 0;">Sentir.inscripciones@gmail.com</a>
            </div>`}

            <p style="font-size:16px;font-weight:bold;margin:0 0 4px;">Gracias, te Esperamos.!!</p>
            <p style="font-size:16px;font-weight:bold;margin:0;">Sentir 🔥</p>
          </div>
        </body>
        </html>
      `,
    })

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Error desconocido"
    return NextResponse.json({ ok: false, error: msg }, { status: 500 })
  }
}
