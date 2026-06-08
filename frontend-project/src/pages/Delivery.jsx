import React, { useState, useEffect } from 'react';
import { apiFetch } from '../apiConfig';
import {
  Plus, Search, Boxes, Calendar, AlertCircle, CheckCircle,
  X, Save, Pencil, Trash2, PackageCheck, Truck
} from 'lucide-react';

const Delivery = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [formData, setFormData] = useState({
    deliveryCode: '', deliveryDate: '', quantityDelivered: '',
    deliveryStatus: 'Pending', shipmentNumber: ''
  });

  useEffect(() => { fetchDeliveries(); fetchShipments(); }, []);

  const fetchDeliveries = async () => {
    try {
      const data = await apiFetch('/api/deliveries');
      if (data.success) setDeliveries(data.data);
    } catch (err) { showMessage('error', 'Failed to fetch deliveries'); }
    finally { setLoading(false); }
  };

  const fetchShipments = async () => {
    try {
      const data = await apiFetch('/api/shipments');
      if (data.success) setShipments(data.data);
    } catch (err) { console.error('Failed to fetch shipments'); }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const data = await apiFetch(`/api/deliveries/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
        if (data.success) showMessage('success', 'Delivery updated successfully!');
      } else {
        const data = await apiFetch('/api/deliveries', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
        if (data.success) showMessage('success', 'Delivery created successfully!');
      }
      resetForm(); fetchDeliveries();
    } catch (err) { showMessage('error', err.message || 'Operation failed'); }
  };

  const handleEdit = (delivery) => {
    setFormData({
      deliveryCode: delivery.deliveryCode,
      deliveryDate: delivery.deliveryDate?.split('T')[0] || '',
      quantityDelivered: delivery.quantityDelivered,
      deliveryStatus: delivery.deliveryStatus,
      shipmentNumber: delivery.shipmentNumber || ''
    });
    setEditingId(delivery.deliveryCode);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (deliveryCode) => {
    try {
      const data = await apiFetch(`/api/deliveries/${deliveryCode}`, { method: 'DELETE' });
      if (data.success) { showMessage('success', 'Delivery deleted successfully!'); fetchDeliveries(); }
    } catch (err) { showMessage('error', 'Failed to delete delivery'); }
    setDeleteConfirm(null);
  };

  const resetForm = () => {
    setFormData({ deliveryCode: '', deliveryDate: '', quantityDelivered: '', deliveryStatus: 'Pending', shipmentNumber: '' });
    setEditingId(null); setShowForm(false);
  };

  const handleChange = (e) => { setFormData({ ...formData, [e.target.name]: e.target.value }); };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      'Completed': 'bg-green-100 text-green-800',
      'Failed': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredDeliveries = deliveries.filter(d =>
    d.deliveryCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.deliveryStatus.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (d.destination && d.destination.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Deliveries</h1>
          <p className="text-gray-500 mt-1">Manage product deliveries for SupplyNet Ltd</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="btn-primary">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add Delivery'}
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{message.text}</span>
        </div>
      )}

      {showForm && (
        <div className="card border-l-4 border-l-green-500">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{editingId ? 'Edit Delivery' : 'Add New Delivery'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Code *</label>
              <input type="text" name="deliveryCode" value={formData.deliveryCode} onChange={handleChange} className="input-field" placeholder="e.g., DEL001" required disabled={!!editingId} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date *</label>
              <input type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Delivered *</label>
              <input type="number" name="quantityDelivered" value={formData.quantityDelivered} onChange={handleChange} className="input-field" placeholder="Enter quantity" min="1" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select name="deliveryStatus" value={formData.deliveryStatus} onChange={handleChange} className="input-field">
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Linked Shipment</label>
              <select name="shipmentNumber" value={formData.shipmentNumber} onChange={handleChange} className="input-field">
                <option value="">Select Shipment (Optional)</option>
                {shipments.map(s => <option key={s.shipmentNumber} value={s.shipmentNumber}>{s.shipmentNumber} - {s.destination} ({s.shipmentStatus})</option>)}
              </select>
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary"><Save className="w-4 h-4" />{editingId ? 'Update Delivery' : 'Save Delivery'}</button>
              {editingId && <button type="button" onClick={resetForm} className="btn-secondary"><X className="w-4 h-4" />Cancel</button>}
            </div>
          </form>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input type="text" placeholder="Search deliveries by code, status, or destination..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead><tr><th>Code</th><th>Date</th><th>Quantity</th><th>Status</th><th>Shipment</th><th>Destination</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredDeliveries.length > 0 ? (
              filteredDeliveries.map((delivery) => (
                <tr key={delivery.deliveryCode}>
                  <td className="font-medium text-blue-600">{delivery.deliveryCode}</td>
                  <td><div className="flex items-center gap-1 text-sm"><Calendar className="w-3 h-3 text-gray-400" />{new Date(delivery.deliveryDate).toLocaleDateString()}</div></td>
                  <td><div className="flex items-center gap-1 text-sm font-medium"><PackageCheck className="w-3 h-3 text-green-500" />{delivery.quantityDelivered} units</div></td>
                  <td><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(delivery.deliveryStatus)}`}>{delivery.deliveryStatus}</span></td>
                  <td className="text-sm text-gray-600">{delivery.shipmentNumber ? <div className="flex items-center gap-1"><Truck className="w-3 h-3" />{delivery.shipmentNumber}</div> : <span className="text-gray-400">Not linked</span>}</td>
                  <td className="text-sm text-gray-600">{delivery.destination || 'N/A'}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEdit(delivery)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteConfirm(delivery.deliveryCode)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="7" className="text-center py-8 text-gray-400"><AlertCircle className="w-8 h-8 mx-auto mb-2" /><p>{searchTerm ? 'No deliveries match your search' : 'No deliveries recorded yet'}</p></td></tr>
            )}
          </tbody>
        </table>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center"><AlertCircle className="w-5 h-5 text-red-600" /></div>
              <h3 className="text-lg font-semibold text-gray-900">Confirm Delete</h3>
            </div>
            <p className="text-gray-600 mb-6">Are you sure you want to delete delivery <strong>{deleteConfirm}</strong>? This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="btn-danger"><Trash2 className="w-4 h-4" />Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="text-sm text-gray-500">Showing {filteredDeliveries.length} of {deliveries.length} deliveries</div>
    </div>
  );
};

export default Delivery;
