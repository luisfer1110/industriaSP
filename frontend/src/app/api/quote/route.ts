import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, quantity, message, productId, productName } = body || {};

    if (!name || !email) {
      return NextResponse.json({ ok: false, error: "Nombre y email son requeridos" }, { status: 400 });
    }
    const qty = Number(quantity || 1);
    if (Number.isNaN(qty) || qty < 1) {
      return NextResponse.json({ ok: false, error: "Cantidad inválida" }, { status: 400 });
    }

    // En un caso real: guardar en DB o enviar correo
    console.log("Nueva solicitud de cotización:", {
      productId,
      productName,
      name,
      email,
      phone,
      quantity: qty,
      message,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Error en /api/quote:", e);
    return NextResponse.json({ ok: false, error: "Error interno" }, { status: 500 });
  }
}