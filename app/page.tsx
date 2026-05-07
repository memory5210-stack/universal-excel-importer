'use client';

import { useState } from 'react';
import { Upload, CheckCircle } from 'lucide-react';
import { parseExcel } from '../lib/excelParser';
import { validateOrders, OrderRow } from '../lib/validator';
import VirtualTable from '../components/VirtualTable';

export default function Home() {
  const [data, setData] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSubmiting, setIsSubmiting] = useState(false);
  const [summary, setSummary] = useState({ total: 0, errors: 0 });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      // 1. 解析 Excel
      const { data: parsedData } = await parseExcel(file);

      // 2. 验证数据 (暂时模拟数据库中没有重复编码)
      const { validatedData, errors } = validateOrders(parsedData, new Set());

      setData(validatedData);
      setSummary({ total: validatedData.length, errors: errors.length });
    } catch (error) {
      alert('文件解析失败，请检查文件格式是否正确');
    } finally {
      setLoading(false);
    }
  };

  // 单元格数据修改，并实时重新校验
  const updateData = (index: number, field: string, value: string) => {
    const newData = [...data];
    newData[index][field] = value;
    const { validatedData, errors } = validateOrders(newData, new Set());
    setData(validatedData);
    setSummary({ total: validatedData.length, errors: errors.length });
  };

  const handleSubmit = async () => {
    if (summary.errors > 0) {
      alert('请先修正标红的错误数据再提交！');
      return;
    }

    setIsSubmiting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ validOrders: data })
      });
      const result = await res.json();
      if (result.success) {
        alert(`成功导入 ${result.count} 条订单！`);
        setData([]); // 清空表格
        setSummary({ total: 0, errors: 0 });
      } else {
        alert('提交失败: ' + result.error);
      }
    } catch (error) {
      alert('网络请求失败');
    } finally {
      setIsSubmiting(false);
    }
  };

  return (
      <main className="p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">万能订单导入系统</h1>
          {data.length > 0 && (
              <button
                  onClick={handleSubmit}
                  disabled={isSubmiting || summary.errors > 0}
                  className={`px-6 py-2 rounded text-white font-medium flex items-center gap-2 
              ${summary.errors > 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
              >
                {isSubmiting ? '提交中...' : <><CheckCircle size={18} /> 提交下单</>}
              </button>
          )}
        </div>

        {/* 上传区域 */}
        {data.length === 0 ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-20 flex flex-col items-center justify-center bg-white hover:bg-gray-50 transition">
              <Upload className="w-12 h-12 text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">点击或拖拽 Excel 文件到此处</p>
              <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleFileUpload}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {loading && <p className="mt-4 text-blue-500 font-medium">正在解析巨量数据，请稍候...</p>}
            </div>
        ) : (
            /* 数据预览区域 */
            <div className="space-y-4">
              <div className="bg-white p-4 rounded shadow-sm flex gap-6 text-sm text-gray-700">
                <div>总计解析: <span className="font-bold">{summary.total}</span> 条</div>
                <div>发现错误: <span className="font-bold text-red-500">{summary.errors}</span> 条</div>
                {summary.errors > 0 && <div className="text-red-500 text-xs mt-1">⚠️ 提示：点击表格红框区域可直接修改，错误消除后方可提交。</div>}
              </div>
              <VirtualTable data={data} updateData={updateData} />
            </div>
        )}
      </main>
  );
}