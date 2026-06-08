import React, { useState, useEffect } from 'react';
import { apiFetch } from '../apiConfig';
import {
  Plus, Search, Package, MapPin, Calendar,
  AlertCircle, CheckCircle, X, Save, Pencil, Trash2
} from 'lucide-react';

const Shipment = () => {
  const [shipments, setShipments] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [formData, setFormData] = useState({
    shipmentNumber: '', shipmentDate: '', shipmentStatus: 'Pending',
    destination: '', supplierCode: ''
  });

  useEffect(() => { fetchShipments(); fetchSuppliers(); }, []);

  const fetchShipments = async () => {
    try {
      const data = await apiFetch('/api/shipments');
      if (data.success) setShipments(data.data);
    } catch (err) { showMessage('error', 'Failed to fetch shipments'); }
    finally { setLoading(false); }
  };

  const fetchSuppliers = async () => {
    try {
      const data = await apiFetch('/api/suppliers');
      if (data.success) setSuppliers(data.data);
    } catch (err) { console.error('Failed to fetch suppliers'); }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const data = await apiFetch(`/api/shipments/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
        if (data.success) showMessage('success', 'Shipment updated successfully!');
      } else {
        const data = await apiFetch('/api/shipments', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
        if (data.success) showMessage('success', 'Shipment created successfully!');
      }
      resetForm(); fetchShipments();
    } catch (err) { showMessage('error', err.message || 'Operation failed'); }
  };

  const handleEdit = (shipment) => {
    setFormData({
      shipmentNumber: shipment.shipmentNumber,
      shipmentDate: shipment.shipmentDate?.split('T')[0] || '',
      shipmentStatus: shipment.shipmentStatus,
      destination: shipment.destination,
      supplierCode: shipment.supplierCode || ''
    });
    setEditingId(shipment.shipmentNumber);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (shipmentNumber) => {
    try {
      const data = await apiFetch(`/api/shipments/${shipmentNumber}`, { method: 'DELETE' });
      if (data.success) { showMessage('success', 'Shipment deleted successfully!'); fetchShipments(); }
    } catch (err) { showMessage('error', 'Failed to delete shipment'); }
    setDeleteConfirm(null);
  };

  const resetForm = () => {
    setFormData({ shipmentNumber: '', shipmentDate: '', shipmentStatus: 'Pending', destination: '', supplierCode: '' });
    setEditingId(null); setShowForm(false);
  };

  const handleChange = (e) => { setFormData({ ...formData, [e.target.name]: e.target.value }); };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'In Transit': 'bg-blue-100 text-blue-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredShipments = shipments.filter(s =>
    s.shipmentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.shipmentStatus.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="text-2xl font-bold text-gray-900">Shipments</h1>
          <p className="text-gray-500 mt-1">Track and manage shipments for SupplyNet Ltd</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="btn-primary">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add Shipment'}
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
        <div className="card border-l-4 border-l-blue-500">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{editingId ? 'Edit Shipment' : 'Add New Shipment'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shipment Number *</label>
              <input type="text" name="shipmentNumber" value={formData.shipmentNumber} onChange={handleChange} className="input-field" placeholder="e.g., SHIP001" required disabled={!!editingId} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shipment Date *</label>
              <input type="date" name="shipmentDate" value={formData.shipmentDate} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select name="shipmentStatus" value={formData.shipmentStatus} onChange={handleChange} className="input-field">
                <option value="Pending">Pending</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
              <select name="supplierCode" value={formData.supplierCode} onChange={handleChange} className="input-field">
                <option value="">Select Supplier (Optional)</option>
                {suppliers.map(s => <option key={s.supplierCode} value={s.supplierCode}>{s.supplierName} ({s.supplierCode})</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination *</label>
              <input type="text" name="destination" value={formData.destination} onChange={handleChange} className="input-field" placeholder="Enter destination address" required />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary"><Save className="w-4 h-4" />{editingId ? 'Update Shipment' : 'Save Shipment'}</button>
              {editingId && <button type="button" onClick={resetForm} className="btn-secondary"><X className="w-4 h-4" />Cancel</button>}
            </div>
          </form>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input type="text" placeholder="Search shipments by number, destination, or status..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead><tr><th>Number</th><th>Date</th><th>Destination</th><th>Status</th><th>Supplier</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredShipments.length > 0 ? (
              filteredShipments.map((shipment) => (
                <tr key={shipment.shipmentNumber}>
                  <td className="font-medium text-blue-600">{shipment.shipmentNumber}</td>
                  <td><div className="flex items-center gap-1 text-sm"><Calendar className="w-3 h-3 text-gray-400" />{new Date(shipment.shipmentDate).toLocaleDateString()}</div></td>
                  <td><div className="flex items-center gap-1 text-sm"><MapPin className="w-3 h-3 text-gray-400" />{shipment.destination}</div></td>
                  <td><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(shipment.shipmentStatus)}`}>{shipment.shipmentStatus}</span></td>
                  <td className="text-sm text-gray-600">{shipment.supplierName || shipment.supplierCode || 'N/A'}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEdit(shipment)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteConfirm(shipment.shipmentNumber)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="text-center py-8 text-gray-400"><AlertCircle className="w-8 h-8 mx-auto mb-2" /><p>{searchTerm ? 'No shipments match your search' : 'No shipments recorded yet'}</p></td></tr>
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
            <p className="text-gray-600 mb-6">Are you sure you want to delete shipment <strong>{deleteConfirm}</strong>? This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="btn-danger"><Trash2 className="w-4 h-4" />Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="text-sm text-gray-500">Showing {filteredShipments.length} of {shipments.length} shipments</div>
    </div>
  );
};

export default Shipment;
