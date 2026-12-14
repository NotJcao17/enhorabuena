import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"

import { customProductSchema } from "@/lib/validations"
import { z } from "zod"

const editSchema = customProductSchema.extend({
  stock: z.coerce.number().int().nonnegative().optional(),
  images: z.array(z.string().url()).optional()
}).strict()
const reserveSchema = z.object({ reserve: z.number().int().positive() }).strict()

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const { id: paramId } = await context.params
    const id = parseInt(paramId)
    const input = await req.json()
    const reservation = reserveSchema.safeParse(input)
    if (reservation.success) {
      const { reserve } = reservation.data
      const result = await prisma.customProduct.updateMany({
        where: { id, isActive: true, stock: { gte: reserve } },
        data: { stock: { decrement: reserve }, reservedCount: { increment: reserve } }
      })
      if (!result.count) return NextResponse.json({ error: "Stock insuficiente" }, { status: 409 })
      return NextResponse.json({ success: true })
    }
    const edit = editSchema.safeParse(input)
    if (!edit.success) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
    const data = edit.data
    if (data.category) {
      data.category = data.category.charAt(0).toUpperCase() + data.category.slice(1).toLowerCase()
    }
    
    const product = await prisma.customProduct.update({
      where: { id },
      data
    })
    return NextResponse.json(product)
  } catch (error) {
    return NextResponse.json({ error: "Error updating product" }, { status: 500 })
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { id: paramId } = await context.params
    const id = parseInt(paramId)
    await prisma.customProduct.update({
      where: { id },
      data: { isActive: false } // Soft delete
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Error deleting product" }, { status: 500 })
  }
}
