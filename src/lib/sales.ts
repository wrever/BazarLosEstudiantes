import { SaleChannel } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { applyStockMovement } from "@/lib/inventory";

export type SaleLineInput = {
  productId: string;
  quantity: number;
};

const CHANNELS: SaleChannel[] = ["WHATSAPP", "PRESENCIAL", "OTRO"];

export function isSaleChannel(value: string): value is SaleChannel {
  return CHANNELS.includes(value as SaleChannel);
}

export function saleChannelLabel(channel: SaleChannel) {
  if (channel === "WHATSAPP") return "WhatsApp";
  if (channel === "PRESENCIAL") return "Presencial";
  return "Otro";
}

export async function registerSale(input: {
  channel: SaleChannel;
  note?: string;
  lines: SaleLineInput[];
}) {
  const lines = input.lines.filter((line) => line.productId);
  if (lines.length === 0) {
    throw new Error("Agrega al menos un producto vendido.");
  }

  const grouped = new Map<string, number>();
  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new Error("Cada cantidad debe ser un entero mayor que 0.");
    }
    grouped.set(line.productId, (grouped.get(line.productId) ?? 0) + line.quantity);
  }

  return prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { id: { in: [...grouped.keys()] } },
    });
    const byId = new Map(products.map((product) => [product.id, product]));

    const items = [...grouped.entries()].map(([productId, quantity]) => {
      const product = byId.get(productId);
      if (!product) throw new Error("Uno de los productos ya no existe.");
      if (product.stock < quantity) {
        throw new Error(
          `No hay stock suficiente de "${product.name}". Disponible: ${product.stock}, solicitado: ${quantity}.`,
        );
      }
      const unitPrice = Math.round(product.price);
      return {
        productId,
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
        name: product.name,
      };
    });

    const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const sale = await tx.sale.create({
      data: {
        channel: input.channel,
        note: input.note || null,
        total,
        items: {
          create: items.map(({ productId, quantity, unitPrice, lineTotal }) => ({
            productId,
            quantity,
            unitPrice,
            lineTotal,
          })),
        },
      },
    });

    for (const item of items) {
      await applyStockMovement(
        {
          productId: item.productId,
          type: "SALIDA",
          quantity: item.quantity,
          saleId: sale.id,
          note: `Venta ${saleChannelLabel(input.channel)}`,
        },
        tx,
      );
    }

    return sale;
  });
}

export async function cancelSale(saleId: string) {
  return prisma.$transaction(async (tx) => {
    const sale = await tx.sale.findUnique({
      where: { id: saleId },
      include: { items: { include: { product: true } } },
    });
    if (!sale) throw new Error("Venta no encontrada.");
    if (sale.cancelledAt) throw new Error("Esa venta ya está anulada.");

    for (const item of sale.items) {
      await applyStockMovement(
        {
          productId: item.productId,
          type: "ENTRADA",
          quantity: item.quantity,
          saleId: sale.id,
          note: "Anulación de venta",
        },
        tx,
      );
    }

    return tx.sale.update({
      where: { id: sale.id },
      data: { cancelledAt: new Date() },
    });
  });
}
