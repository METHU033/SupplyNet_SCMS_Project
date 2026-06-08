import React, { useState, useEffect } from 'react';
import { apiFetch } from '../apiConfig';
import {
  Plus, Search, Truck, Mail, Phone, MapPin,
  AlertCircle, CheckCircle, X, Save
} from 'lucide-react';

const Supplier = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    supplierCode: '', supplierName: '', telephone: '', address: '', email: ''
  });

  useEffect(() => { fetchSuppliers(); }, []);

  const fetchSuppliers = async () => {
    try {
      const data = await apiFetch('/api/suppliers');
      if (data.success) setSuppliers(data.data);
    } catch (err) {
      showMessage('error', 'Failed to fetch suppliers');
    } finally { setLoading(false); }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/api/suppliers', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      if (data.success) {
        showMessage('success', 'Supplier created successfully!');
        setFormData({ supplierCode: '', supplierName: '', telephone: '', address: '', email: '' });
        setShowForm(false);
        fetchSuppliers();
      }
    } catch (err) {
      showMessage('error', err.message || 'Failed to create supplier');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const filteredSuppliers = suppliers.filter(s =>
    s.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.supplierCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
          <p className="text-gray-500 mt-1">Manage supplier information for SupplyNet Ltd</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Cancel' : 'Add Supplier'}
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Supplier</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Code *</label>
              <input type="text" name="supplierCode" value={formData.supplierCode} onChange={handleChange} className="input-field" placeholder="e.g., SUP001" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name *</label>
              <input type="text" name="supplierName" value={formData.supplierName} onChange={handleChange} className="input-field" placeholder="Enter supplier name" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telephone *</label>
              <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange} className="input-field" placeholder="e.g., +250 788 123 456" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" placeholder="supplier@example.com" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
              <input type="text" name="address" value={formData.address} onChange={handleChange} className="input-field" placeholder="Full address" required />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary">
                <Save className="w-4 h-4" /> Save Supplier
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input type="text" placeholder="Search suppliers by name, code, or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr><th>Code</th><th>Name</th><th>Contact</th><th>Address</th><th>Created</th></tr>
          </thead>
          <tbody>
            {filteredSuppliers.length > 0 ? (
              filteredSuppliers.map((supplier) => (
                <tr key={supplier.supplierCode}>
                  <td className="font-medium text-blue-600">{supplier.supplierCode}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Truck className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-medium">{supplier.supplierName}</span>
                    </div>
                  </td>
                  <td>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm text-gray-600"><Phone className="w-3 h-3" /><span>{supplier.telephone}</span></div>
                      <div className="flex items-center gap-1 text-sm text-gray-600"><Mail className="w-3 h-3" /><span>{supplier.email}</span></div>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate max-w-[200px]">{supplier.address}</span>
                    </div>
                  </td>
                  <td className="text-gray-500">{new Date(supplier.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="text-center py-8 text-gray-400">
                <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                <p>{searchTerm ? 'No suppliers match your search' : 'No suppliers recorded yet'}</p>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="text-sm text-gray-500">Showing {filteredSuppliers.length} of {suppliers.length} suppliers</div>
    </div>
  );
};

export default Supplier;
