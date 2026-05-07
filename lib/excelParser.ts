// @ts-ignore
import * as XLSX from 'xlsx';

// 字段同义词词典 (支持中英文、各种别名)
const FIELD_DICT: Record<string, string[]> = {
    external_code: ['外部编码', '外部订单号', '客户单号', 'Ref Code'],
    sender_name: ['发件人姓名', '发件人', '发货人', 'Sender', '寄件人'],
    sender_phone: ['发件人电话', '发件电话', '发货电话', 'Sender Tel'],
    sender_address: ['发件人地址', '发件地址', '发货地址', 'Sender Address'],
    receiver_name: ['收件人姓名', '收件人', '收货人', 'Receiver', '收方'],
    receiver_phone: ['收件人电话', '收件电话', '收货电话', 'Receiver Tel'],
    receiver_address: ['收件人地址', '收件地址', '收货地址', 'Receiver Address'],
    weight: ['重量(kg)', '重量', '重量(KG)', 'Weight(kg)', 'Weight'],
    quantity: ['件数', '数量', 'Qty'],
    temp_zone: ['温层', '温度要求', 'Temp Zone'],
    note: ['备注', '附言', 'Note']
};

export async function parseExcel(file: File) {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // 将 sheet 转为二维数组
    const rawData = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1, defval: '' });

    // 1. 动态表头嗅探算法
    let headerRowIndex = 0;
    let maxMatchScore = 0;

    // 扫描前 10 行寻找真正的表头
    for (let i = 0; i < Math.min(rawData.length, 10); i++) {
        const row = rawData[i];
        let score = 0;
        row.forEach((cell: string) => {
            const cellStr = String(cell).trim().toLowerCase();
            Object.values(FIELD_DICT).forEach(synonyms => {
                if (synonyms.some(s => cellStr.includes(s.toLowerCase()))) score++;
            });
        });
        if (score > maxMatchScore) {
            maxMatchScore = score;
            headerRowIndex = i;
        }
    }

    const rawHeaders = rawData[headerRowIndex].map(h => String(h).trim());

    // 2. 模板记忆学习 (Fingerprint)
    const templateFingerprint = rawHeaders.join('|');
    const savedMapping = localStorage.getItem(`mapping_${templateFingerprint}`);

    let currentMapping: Record<string, string> = {};

    if (savedMapping) {
        currentMapping = JSON.parse(savedMapping); // 使用已学习的映射
    } else {
        // 自动进行模糊匹配
        rawHeaders.forEach((header, index) => {
            for (const [sysField, synonyms] of Object.entries(FIELD_DICT)) {
                if (synonyms.some(s => header.toLowerCase().includes(s.toLowerCase()))) {
                    currentMapping[sysField] = index.toString();
                    break;
                }
            }
        });
    }

    // 3. 提取数据并组装
    const extractedData = [];
    for (let i = headerRowIndex + 1; i < rawData.length; i++) {
        const row = rawData[i];
        // 忽略全空行
        if (row.every((cell: any) => !cell)) continue;

        const rowData: any = { _rowId: i + 1 }; // 记录原始 Excel 行号便于报错
        for (const [sysField, colIndexStr] of Object.entries(currentMapping)) {
            rowData[sysField] = row[parseInt(colIndexStr)];
        }
        extractedData.push(rowData);
    }

    return {
        data: extractedData,
        fingerprint: templateFingerprint,
        mapping: currentMapping
    };
}

// 供用户手动调整后调用保存
export function saveTemplateMapping(fingerprint: string, mapping: Record<string, string>) {
    localStorage.setItem(`mapping_${fingerprint}`, JSON.stringify(mapping));
}