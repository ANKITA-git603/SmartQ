import React, { useState } from 'react';
import { Plus, Search, Filter, MoreVertical, Edit2, Trash2, Layers } from 'lucide-react';

export default function ServiceManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  const servicesData = [
    {
      id: 's1',
      name: 'Bonafide Certificate',
      branch: 'Administration Office',
      avgTime: '5 min',
      dailyLimit: 100,
      status: 'Active'
    },
    {
      id: 's2',
      name: 'Scholarship Enquiry',
      branch: 'Student Section',
      avgTime: '7 min',
      dailyLimit: 80,
      status: 'Active'
    },
    {
      id: 's3',
      name: 'Exam Form',
      branch: 'Examination Office',
      avgTime: '6 min',
      dailyLimit: 150,
      status: 'Active'
    }
  ];

  const filteredServices = servicesData.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Service Management</h1>
          <p className="text-xs text-slate-500 mt-1">Configure service catalogs, transaction limits, and average service times</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="saas-button-primary text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-card mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search services..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedBranchFilter}
            onChange={(e) => setSelectedBranchFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-medium focus:outline-none focus:border-blue-600"
          >
            <option value="ALL">All Branches</option>
            <option value="ADMIN">Administration Office</option>
            <option value="STUDENT">Student Section</option>
            <option value="EXAM">Examination Office</option>
          </select>

          <select className="px-3 py-2 text-xs rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-medium focus:outline-none focus:border-blue-600">
            <option value="ACTIVE">Status: Active</option>
            <option value="INACTIVE">Status: Disabled</option>
          </select>
        </div>
      </div>

      {/* Services Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Service</th>
                <th className="px-6 py-3.5">Branch</th>
                <th className="px-6 py-3.5">Average Time</th>
                <th className="px-6 py-3.5">Daily Limit</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredServices.map((service) => (
                <tr key={service.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 font-bold text-slate-900">{service.name}</td>
                  <td className="px-6 py-4 font-medium text-slate-600">{service.branch}</td>
                  <td className="px-6 py-4 text-slate-700 font-medium">{service.avgTime}</td>
                  <td className="px-6 py-4 text-slate-700 font-medium">{service.dailyLimit} tokens</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      {service.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 text-slate-500">
                      <button className="p-1 hover:text-blue-600 rounded">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-1 hover:text-rose-600 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
