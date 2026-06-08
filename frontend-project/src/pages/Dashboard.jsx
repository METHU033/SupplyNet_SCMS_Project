import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../apiConfig';
import {
  Users, Truck, PackageCheck, TrendingUp, AlertTriangle,
  ArrowRight, Clock, MapPin, Activity
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await apiFetch('/api/reports/dashboard');
      if (data.success) {
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Suppliers', value: stats?.statistics?.totalSuppliers || 0, icon: Users, color: 'bg-blue-500', path: '/suppliers' },
    { title: 'Total Shipments', value: stats?.statistics?.totalShipments || 0, icon: Truck, color: 'bg-amber-500', path: '/shipments' },
    { title: 'Total Deliveries', value: stats?.statistics?.totalDeliveries || 0, icon: PackageCheck, color: 'bg-green-500', path: '/deliveries' },
    { title: 'Quantity Delivered', value: stats?.statistics?.totalQuantityDelivered || 0, icon: TrendingUp, color: 'bg-purple-500', path: '/reports' },
  ];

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of SupplyNet SCMS operations</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Activity className="w-4 h-4" />
          <span>Live data from Musanze District</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} onClick={() => navigate(card.path)} className="card cursor-pointer hover:scale-[1.02] transition-transform">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-blue-600">
                <span>View details</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-600" />
              Recent Shipments
            </h3>
            <button onClick={() => navigate('/shipments')} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {stats?.recentActivities?.shipments?.length > 0 ? (
              stats.recentActivities.shipments.slice(0, 5).map((shipment) => (
                <div key={shipment.shipmentNumber} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Truck className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{shipment.shipmentNumber}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {shipment.destination}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(shipment.shipmentStatus)}`}>
                    {shipment.shipmentStatus}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <AlertTriangle className="w-8 h-8 mx-auto mb-2" />
                <p>No shipments recorded yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-green-600" />
              Recent Deliveries
            </h3>
            <button onClick={() => navigate('/deliveries')} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {stats?.recentActivities?.deliveries?.length > 0 ? (
              stats.recentActivities.deliveries.slice(0, 5).map((delivery) => (
                <div key={delivery.deliveryCode} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <PackageCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{delivery.deliveryCode}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {delivery.quantityDelivered} units
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(delivery.deliveryStatus)}`}>
                    {delivery.deliveryStatus}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                <AlertTriangle className="w-8 h-8 mx-auto mb-2" />
                <p>No deliveries recorded yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipment Status Breakdown</h3>
          <div className="space-y-3">
            {stats?.shipmentStatusBreakdown?.length > 0 ? (
              stats.shipmentStatusBreakdown.map((item) => (
                <div key={item.shipmentStatus} className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.shipmentStatus)}`}>
                    {item.shipmentStatus}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${(item.count / stats.statistics.totalShipments) * 100}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{item.count}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-4">No shipment data available</p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Status Breakdown</h3>
          <div className="space-y-3">
            {stats?.deliveryStatusBreakdown?.length > 0 ? (
              stats.deliveryStatusBreakdown.map((item) => (
                <div key={item.deliveryStatus} className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.deliveryStatus)}`}>
                    {item.deliveryStatus}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${(item.count / stats.statistics.totalDeliveries) * 100}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{item.count}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-4">No delivery data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
