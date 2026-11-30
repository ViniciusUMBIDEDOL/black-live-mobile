import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { current } from "@/lib/session";
import { brCode } from "@/lib/pix";
import { criarDevice } from "@/lib/devices";

const PRECO_TESTE = 2790; // R$ 27,90 em centavos — teste de 2 dias em real

/**
 * Teste em 1 clique: cria o pedido Pix e já provisiona assim que confirmado.
 * Sem provedor de pagamento configurado, o Pix é gerado localmente e o webhook
 * simulado (`/api/webhooks/pix`) confirma.
 */
export async function POST() {
  const c = await current();
  if (!c) return NextResponse.json({ error: "unauth" }, { status: 401 });

  const d = db();
  const aberto = d.prepare("SELECT id FROM orders WHERE org_id=? AND tipo='teste' AND status='pendente'").get(c.org.id) as any;
  if (aberto) d.prepare("DELETE FROM orders WHERE id=?").run(aberto.id);

  const txid = "BLMTESTE" + Date.now().toString(36).toUpperCase();
  const chave = process.env.BLM_PIX_KEY || "blacklive@pix.local";
  const code = brCode(chave, "BLACKLIVE MOBILI", "SAO PAULO", PRECO_TESTE / 100, txid);

  const info = d.prepare(
    "INSERT INTO orders (org_id,tipo,cents,status,pix_code,provider,created_at) VALUES (?,?,?,'pendente',?,?,?)"
  ).run(c.org.id, "teste", PRECO_TESTE, code, process.env.BLM_PROVIDER || "mock", Date.now());

  return NextResponse.json({
    ok: true,
    orderId: Number(info.lastInsertRowid),
    txid,
    valor: PRECO_TESTE / 100,
    pix: code,
    expira_em: Date.now() + 15 * 60_000,
  }, { status: 201 });
}

/** Confirma o Pix (dev/simulado ou retorno do provedor) e provisiona o aparelho. */
export async function PUT(req: Request) {
  const { orderId, txid } = await req.json().catch(() => ({}));
  const d = db();
  const pedido = d.prepare("SELECT * FROM orders WHERE (id=? OR pix_code LIKE ?) AND status='pendente'")
    .get(Number(orderId) || 0, txid ? `%${String(txid).slice(-10)}%` : "__nada__") as any;
  if (!pedido) return NextResponse.json({ error: "pedido pendente não encontrado" }, { status: 404 });

  d.prepare("UPDATE orders SET status='pago', paid_at=? WHERE id=?").run(Date.now(), pedido.id);
  d.prepare("INSERT INTO wallet_entries (org_id,kind,cents,note,created_at) VALUES (?,?,?,?,?)")
    .run(pedido.org_id, "recarga", pedido.cents, "teste 2 dias via Pix", Date.now());

  const novo = await criarDevice(pedido.org_id, { label: "Teste 2 dias", pais: "BR" });
  d.prepare("UPDATE orders SET device_id=? WHERE id=?").run(novo.id, pedido.id);
  d.prepare("UPDATE devices SET status='ready' WHERE id=?").run(novo.id);

  return NextResponse.json({ ok: true, pago: true, device_id: novo.id, pad_code: novo.pad_code, fingerprint: novo.fingerprint });
}
