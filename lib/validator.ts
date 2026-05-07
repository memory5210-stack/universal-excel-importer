export interface OrderRow {
    _rowId?: number;
    _hasError?: boolean;
    _errorMsg?: string;
    external_code?: string;
    sender_name?: string;
    sender_phone?: string;
    sender_address?: string;
    receiver_name?: string;
    receiver_phone?: string;
    receiver_address?: string;
    weight?: string | number;
    quantity?: string | number;
    temp_zone?: string;
    note?: string;
    [key: string]: any; // 允许存在其他未映射字段
}

export function validateOrders(data: OrderRow[], existingCodes: Set<string>) {
    const errors: any[] = [];
    const currentBatchCodes = new Set<string>();

    data.forEach((row, index) => {
        const rowNum = row._rowId || index + 1;
        const rowErrors: string[] = [];

        // 必填校验
        ['sender_name', 'sender_phone', 'sender_address', 'receiver_name', 'receiver_phone', 'receiver_address'].forEach(field => {
            if (!row[field]) rowErrors.push(`${field} 不能为空`);
        });

        // 格式校验
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (row.sender_phone && !phoneRegex.test(String(row.sender_phone))) rowErrors.push(`发件人电话格式错误`);
        if (row.receiver_phone && !phoneRegex.test(String(row.receiver_phone))) rowErrors.push(`收件人电话格式错误`);

        if (!row.weight || isNaN(Number(row.weight)) || Number(row.weight) <= 0) rowErrors.push(`重量必须为正数`);
        if (!row.quantity || !Number.isInteger(Number(row.quantity)) || Number(row.quantity) <= 0) rowErrors.push(`件数必须为正整数`);

        if (row.temp_zone && !['常温', '冷藏', '冷冻'].includes(row.temp_zone)) rowErrors.push(`温层只能是 常温/冷藏/冷冻`);
        if (!row.temp_zone) rowErrors.push(`温层不能为空`);

        // 去重校验
        if (row.external_code) {
            if (currentBatchCodes.has(row.external_code)) {
                rowErrors.push(`外部编码在当前文件中重复`);
            } else if (existingCodes.has(row.external_code)) {
                rowErrors.push(`外部编码与系统历史重复`);
            }
            currentBatchCodes.add(row.external_code);
        }

        if (rowErrors.length > 0) {
            errors.push({ row: rowNum, messages: rowErrors });
            row._hasError = true;
            row._errorMsg = rowErrors.join('; ');
        } else {
            row._hasError = false;
            row._errorMsg = '';
        }
    });

    return { validatedData: data, errors };
}