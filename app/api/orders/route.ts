import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // 💡 修复点：明确告诉 TypeScript，validOrders 是一个数组
        const { validOrders }: { validOrders: any[] } = body;

        let successCount = 0;

        for (const order of validOrders) {
            await sql`
                INSERT INTO orders (
                    external_code, sender_name, sender_phone, sender_address,
                    receiver_name, receiver_phone, receiver_address,
                    weight, quantity, temp_zone, note
                )
                VALUES (
                           ${order.external_code || null}, ${order.sender_name}, ${order.sender_phone}, ${order.sender_address},
                           ${order.receiver_name}, ${order.receiver_phone}, ${order.receiver_address},
                           ${order.weight}, ${order.quantity}, ${order.temp_zone}, ${order.note || null}
                       )
                    ON CONFLICT (external_code) DO NOTHING;
            `;
            successCount++;
        }

        return NextResponse.json({ success: true, count: successCount }, { status: 200 });
    } catch (error: any) {
        console.error('Database Error:', error);
        return NextResponse.json({ error: error.message || 'Failed to insert data' }, { status: 500 });
    }
}