'use client';

import React from 'react';
import { FixedSizeList as List } from 'react-window';
// 如果你的文件夹叫 libs，请确保这里是 ../libs/validator
// 如果你已经重命名为 lib，请保持 ../lib/validator
import { OrderRow } from '../lib/validator';

interface VirtualTableProps {
    data: OrderRow[];
    updateData: (index: number, field: string, value: string) => void;
}

export default function VirtualTable({ data, updateData }: VirtualTableProps) {
    // 定义每一行的渲染逻辑
    const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
        const row = data[index];
        if (!row) return null;

        const isError = row._hasError;
        const inputClass = "w-full bg-transparent outline-none p-1 text-sm";
        const cellClass = "border-r px-2 flex items-center shrink-0 h-full";

        return (
            <div style={style} className={`flex border-b hover:bg-gray-50 ${isError ? 'bg-red-50' : 'bg-white'}`}>
                <div className={`${cellClass} w-12 justify-center text-gray-500 font-mono text-xs bg-gray-100`}>{row._rowId || index + 1}</div>
                <div className={`${cellClass} w-32`}><input className={inputClass} value={row.external_code || ''} onChange={e => updateData(index, 'external_code', e.target.value)} /></div>
                <div className={`${cellClass} w-24`}><input className={inputClass} value={row.sender_name || ''} onChange={e => updateData(index, 'sender_name', e.target.value)} /></div>
                <div className={`${cellClass} w-32`}><input className={inputClass} value={row.sender_phone || ''} onChange={e => updateData(index, 'sender_phone', e.target.value)} /></div>
                <div className={`${cellClass} w-48`}><input className={inputClass} value={row.sender_address || ''} onChange={e => updateData(index, 'sender_address', e.target.value)} /></div>
                <div className={`${cellClass} w-24`}><input className={inputClass} value={row.receiver_name || ''} onChange={e => updateData(index, 'receiver_name', e.target.value)} /></div>
                <div className={`${cellClass} w-32`}><input className={inputClass} value={row.receiver_phone || ''} onChange={e => updateData(index, 'receiver_phone', e.target.value)} /></div>
                <div className={`${cellClass} w-48`}><input className={inputClass} value={row.receiver_address || ''} onChange={e => updateData(index, 'receiver_address', e.target.value)} /></div>
                <div className={`${cellClass} w-20`}><input className={inputClass} value={row.weight || ''} onChange={e => updateData(index, 'weight', e.target.value)} /></div>
                <div className={`${cellClass} w-20`}><input className={inputClass} value={row.quantity || ''} onChange={e => updateData(index, 'quantity', e.target.value)} /></div>
                <div className={`${cellClass} w-20`}><input className={inputClass} value={row.temp_zone || ''} onChange={e => updateData(index, 'temp_zone', e.target.value)} /></div>

                <div className="flex-1 px-4 flex items-center text-xs text-red-500 whitespace-nowrap overflow-hidden">
                    {isError && <span title={row._errorMsg}>⚠️ {row._errorMsg}</span>}
                </div>
            </div>
        );
    };

    return (
        <div className="border rounded-md overflow-hidden bg-white shadow-sm w-full">
            {/* 固定表头 */}
            <div className="flex bg-gray-200 border-b font-semibold text-sm text-gray-700 sticky top-0 z-10">
                <div className="w-12 border-r p-2 text-center">行号</div>
                <div className="w-32 border-r p-2">外部编码</div>
                <div className="w-24 border-r p-2">发件人</div>
                <div className="w-32 border-r p-2">发件电话</div>
                <div className="w-48 border-r p-2">发件地址</div>
                <div className="w-24 border-r p-2">收件人</div>
                <div className="w-32 border-r p-2">收件电话</div>
                <div className="w-48 border-r p-2">收件地址</div>
                <div className="w-20 border-r p-2">重量</div>
                <div className="w-20 border-r p-2">件数</div>
                <div className="w-20 border-r p-2">温层</div>
                <div className="flex-1 p-2">校验状态</div>
            </div>

            {/* 虚拟滚动容器 */}
            <div className="overflow-x-auto">
                <div style={{ minWidth: '1400px' }}>
                    <List
                        height={500}
                        itemCount={data.length}
                        itemSize={40}
                        width="100%"
                    >
                        {Row}
                    </List>
                </div>
            </div>
        </div>
    );
}