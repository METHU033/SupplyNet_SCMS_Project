import React, { useState } from 'react';
import { apiFetch } from '../apiConfig';
import {
  FileText, Calendar, AlertCircle, CheckCircle,
  Truck, PackageCheck, Users, TrendingUp, Printer, BarChart3
} from 'lucide-react';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('suppliers');
  const [reportType, setReportType] = useState('daily');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const generateReport = async () => {
    setLoading(true);
    setReportData(null);
    try {
      let endpoint = '';
      switch (activeTab) {
        case 'suppliers': endpoint = `/api/suppliers/report/${reportType}`; break;
        case 'shipments': endpoint = `/api/shipments/report/${reportType}`; break;
        case 'deliveries': endpoint = `/api/deliveries/report/${reportType}`; break;
        default: break;
      }

      const data = await apiFetch(endpoint);
      if (data.success) {
        setReportData(data);
        showMessage('success', `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} ${activeTab} report generated successfully!`);
      }
    } catch (err) {
      showMessage('error', 'Failed to generate report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => { window.print(); };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'In Transit': 'bg-blue-100 text-blue-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Completed': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800',
      'Failed': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const tabs = [
    { id: 'suppliers', label: 'Suppliers', icon: Users },
    { id: 'shipments', label: 'Shipments', icon: Truck },
    { id: 'deliveries', label: 'Deliveries', icon: PackageCheck },
  ];

  const reportTypes = [
    { id: 'daily', label: 'Daily Report', icon: Calendar },
    { id: 'weekly', label: 'Weekly Report', icon: BarChart3 },
    { id: 'monthly', label: 'Monthly Report', icon: TrendingUp },
  ];

  const getReportTitle = () => {
    const tabLabel = tabs.find(t => t.id === activeTab)?.label;
    const typeLabel = reportTypes.find(t => t.id === reportType)?.label;
    return `${typeLabel} - ${tabLabel}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500 mt-1">Generate supply chain reports for SupplyNet Ltd</p>
        </div>
      </div>

      {message.text && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          Report Configuration
        </h3>

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setReportData(null); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                  activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />{tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {reportTypes.map((type) => {
            const Icon = type.icon;
            return (
              <button
                key={type.id}
                onClick={() => { setReportType(type.id); setReportData(null); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                  reportType === type.id ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />{type.label}
              </button>
            );
          })}
        </div>

        <button onClick={generateReport} disabled={loading} className="btn-primary">
          {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <BarChart3 className="w-4 h-4" />}
          Generate {getReportTitle()}
        </button>
      </div>

      {reportData && (
        <div className="card print:shadow-none" id="report-content">
          <div className="border-b border-gray-200 pb-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{getReportTitle()}</h2>
                <p className="text-sm text-gray-500 mt-1">SupplyNet Ltd - Musanze District, Rwanda</p>
                <p className="text-sm text-gray-500">Generated on: {new Date().toLocaleString()}</p>
                {reportData.date && <p className="text-sm text-gray-500">Report Date: {reportData.date}</p>}
                {reportData.month && <p className="text-sm text-gray-500">Report Period: {reportData.month}</p>}
              </div>
              <div className="hidden sm:block">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-600 font-medium">Total Records</p>
              <p className="text-2xl font-bold text-blue-900">{reportData.count || 0}</p>
            </div>
            {reportData.summary && (
              <>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-green-600 font-medium">Total Deliveries</p>
                  <p className="text-2xl font-bold text-green-900">{reportData.summary.totalDeliveries || 0}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-600 font-medium">Total Quantity</p>
                  <p className="text-2xl font-bold text-blue-900">{reportData.summary.totalQuantity || 0}</p>
                </div>
              </>
            )}
          </div>

          <div className="table-container mb-6">
            <table className="data-table">
              <thead>
                <tr>
                  {activeTab === 'suppliers' && <><th>Code</th><th>Name</th><th>Telephone</th><th>Email</th><th>Address</th><th>Created</th></>}
                  {activeTab === 'shipments' && <><th>Number</th><th>Date</th><th>Destination</th><th>Status</th><th>Supplier</th><th>Created</th></>}
                  {activeTab === 'deliveries' && <><th>Code</th><th>Date</th><th>Quantity</th><th>Status</th><th>Shipment</th><th>Destination</th><th>Created</th></>}
                </tr>
              </thead>
              <tbody>
                {reportData.data && reportData.data.length > 0 ? (
                  reportData.data.map((item, index) => (
                    <tr key={index}>
                      {activeTab === 'suppliers' && <>
                        <td className="font-medium text-blue-600">{item.supplierCode}</td>
                        <td>{item.supplierName}</td>
                        <td>{item.telephone}</td>
                        <td>{item.email}</td>
                        <td className="max-w-[200px] truncate">{item.address}</td>
                        <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                      </>}
                      {activeTab === 'shipments' && <>
                        <td className="font-medium text-blue-600">{item.shipmentNumber}</td>
                        <td>{new Date(item.shipmentDate).toLocaleDateString()}</td>
                        <td>{item.destination}</td>
                        <td><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.shipmentStatus)}`}>{item.shipmentStatus}</span></td>
                        <td>{item.supplierName || item.supplierCode || 'N/A'}</td>
                        <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                      </>}
                      {activeTab === 'deliveries' && <>
                        <td className="font-medium text-blue-600">{item.deliveryCode}</td>
                        <td>{new Date(item.deliveryDate).toLocaleDateString()}</td>
                        <td className="font-medium">{item.quantityDelivered} units</td>
                        <td><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.deliveryStatus)}`}>{item.deliveryStatus}</span></td>
                        <td>{item.shipmentNumber || 'N/A'}</td>
                        <td>{item.destination || 'N/A'}</td>
                        <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                      </>}
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={activeTab === 'deliveries' ? 7 : 6} className="text-center py-8 text-gray-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2" /><p>No data found for this report period</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3 print:hidden">
            <button onClick={handlePrint} className="btn-secondary"><Printer className="w-4 h-4" />Print Report</button>
          </div>

          <div className="mt-8 pt-4 border-t border-gray-200 text-center text-sm text-gray-500 print:block">
            <p>SupplyNet Ltd - Supply Chain Management System</p>
            <p>Musanze District, Northern Province, Rwanda</p>
            <p>This report was generated automatically by the SCMS system.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
