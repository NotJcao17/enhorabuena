import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { saleCustomSchema } from "@/lib/validations"
import { z } from "zod"

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const json = await req.json()
    const { customProductId, quantity, salePrice, action } = saleCustomSchema.parse(json)
    const reserved = action === "sell_reserved"
    const sale = await prisma.$transaction(async tx => {
      const result = await tx.customProduct.updateMany({
        where: {
          id: customProductId,
          isActive: true,
          ...(reserved ? { reservedCount: { gte: quantity } } : { stock: { gte: quantity } })
        },
        data: {
          ...(reserved ? { reservedCount: { decrement: quantity } } : { stock: { decrement: quantity } }),
          soldCount: { increment: quantity }
        }
      })
      if (!result.count) return null
      return tx.customSaleRecord.create({
        data: { customProductId, quantity, salePrice, soldAt: new Date() }
      })
    })
    if (!sale) return NextResponse.json({ error: "Existencias insuficientes" }, { status: 409 })
    return NextResponse.json(sale)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation Error", details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: "Error creating sale" }, { status: 500 })
  }
}
