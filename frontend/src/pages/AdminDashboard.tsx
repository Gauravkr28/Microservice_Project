import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import api from '../api/axios';

const AdminDashboard = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [bookings, setBookings] = useState<any[]>([]);
    const [resources, setResources] = useState<any[]>([]);
    const [newResource, setNewResource] = useState({ name: '', type: '', capacity: 0, quantity: 1 });

    const fetchData = async () => {
        const bRes = await api.get('/booking_service');
        setBookings(bRes.data);
        const rRes = await api.get('/resource_service');
        setResources(rRes.data);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleApprove = async (id: number) => {
        await api.put(`/booking_service/${id}/status?status=CONFIRMED`);
        fetchData();
    };

    const handleReject = async (id: number) => {
        await api.put(`/booking_service/${id}/status?status=REJECTED`);
        fetchData();
    };

    const handleAddResource = async (e: React.FormEvent) => {
        e.preventDefault();
        await api.post('/resource_service', newResource);
        setNewResource({ name: '', type: '', capacity: 0, quantity: 1 });
        fetchData();
    };

    const handleDeleteResource = async (resourceId: number) => {
        if(!window.confirm('Delete this resource? This will remove all associated bookings.')) return;
        
        try {
            console.log(`Attempting to delete resource ${resourceId}`);
            // 1. Try to delete associated bookings
            try {
                await api.delete(`/booking_service/resource/${resourceId}`);
                console.log('Bookings deleted');
            } catch (bookingErr) {
                console.warn("Booking cleanup failed (ignoring):", bookingErr);
            }
            
            // 2. Delete the resource itself
            const res = await api.delete(`/resource_service/${resourceId}`);
            console.log('Resource delete response:', res);
            
            alert('Resource Deleted Successfully!');
            fetchData();
        } catch (err) {
            alert('Failed to delete resource. Check console for details.');
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">

            <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
                <div className="flex items-center gap-2">
                   <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">R</div>
                   <h1 className="text-xl font-bold text-slate-800">Admin Portal</h1>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-slate-600 text-sm">Welcome, <span className="font-semibold text-slate-900">{user?.username}</span></span>
                    <button onClick={() => window.location.reload()} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">Logout</button>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto p-8 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column: Resource Management */}
                    <div className="lg:col-span-1 space-y-8">
                        <div className="card">
                            <div className="p-6 border-b border-slate-100">
                                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    Add New Resource
                                </h2>
                            </div>
                            <div className="p-6">
                                <form onSubmit={handleAddResource} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Resource Name</label>
                                        <input className="input-field" placeholder="e.g. Conference Room A" value={newResource.name} onChange={e => setNewResource({...newResource, name: e.target.value})} required/>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Type</label>
                                        <select className="input-field" value={newResource.type} onChange={e => setNewResource({...newResource, type: e.target.value})} required>
                                            <option value="" disabled>Select Type</option>
                                            <option value="ROOM">Room</option>
                                            <option value="EQUIPMENT">Equipment</option>
                                            <option value="LAB">Lab</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Capacity</label>
                                        <input type="number" className="input-field" placeholder="0" value={newResource.capacity} onChange={e => setNewResource({...newResource, capacity: parseInt(e.target.value)})} required/>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Quantity</label>
                                        <input type="number" className="input-field" placeholder="1" value={newResource.quantity || 1} onChange={e => setNewResource({...newResource, quantity: parseInt(e.target.value)})} required/>
                                    </div>
                                    <button className="w-full btn-primary">Create Resource</button>
                                </form>
                            </div>
                        </div>

                        <div className="card">
                            <div className="p-6 border-b border-slate-100">
                                <h2 className="text-lg font-bold text-slate-800">Inventory</h2>
                            </div>
                            <ul className="divide-y divide-slate-100">
                                {resources.map(r => (
                                    <li key={r.id} className="p-4 hover:bg-slate-50 transition-colors flex justify-between items-center group">
                                        <div>
                                            <p className="font-semibold text-slate-800">{r.name}</p>
                                            <p className="text-xs text-slate-500 uppercase tracking-wide">{r.type}</p>
                                            <div className="text-xs text-slate-400 mt-1">Cap: {r.capacity}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center border rounded-md overflow-hidden bg-white">
                                                <button 
                                                    onClick={() => api.put(`/resource_service/${r.id}/quantity?delta=-1`).then(fetchData)}
                                                    className="px-2 py-1 text-slate-600 hover:bg-slate-100 border-r"
                                                >-</button>
                                                <span className="px-3 py-1 text-sm font-medium text-slate-700">{r.quantity ?? 0}</span>
                                                <button 
                                                    onClick={() => api.put(`/resource_service/${r.id}/quantity?delta=1`).then(fetchData)}
                                                    className="px-2 py-1 text-slate-600 hover:bg-slate-100 border-l"
                                                >+</button>
                                            </div>
                                            <button 
                                                onClick={() => handleDeleteResource(r.id)}
                                                className="text-red-500 hover:text-red-700 p-2"
                                                title="Delete Resource"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                            </button>
                                        </div>
                                    </li>
                                ))}
                                {resources.length === 0 && <li className="p-6 text-center text-slate-400 text-sm">No resources found.</li>}
                            </ul>
                        </div>
                    </div>

                    {/* Right Column: Booking Management */}
                    <div className="lg:col-span-2">
                        <div className="card h-full">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                                    Booking Requests
                                </h2>
                                <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">{bookings.filter(b => b.status === 'PENDING').length} Pending</span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                            <th className="p-4 font-semibold">ID</th>
                                            <th className="p-4 font-semibold">User ID</th>
                                            <th className="p-4 font-semibold">Resource ID</th>
                                            <th className="p-4 font-semibold">Time</th>
                                            <th className="p-4 font-semibold">Status</th>
                                            <th className="p-4 font-semibold text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                        {bookings.map(b => (
                                            <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="p-4 font-mono text-slate-500">#{b.id}</td>
                                                <td className="p-4 text-slate-700">{b.userId}</td>
                                                <td className="p-4 text-slate-700 font-medium">{b.resourceId}</td>
                                                <td className="p-4 text-slate-500 text-xs">
                                                    {new Date(b.startTime).toLocaleDateString()} <br/>
                                                    {new Date(b.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                </td>
                                                <td className="p-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                                        b.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 
                                                        b.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 
                                                        'bg-red-100 text-red-700'
                                                    }`}>
                                                        {b.status}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-right">
                                                    {b.status === 'PENDING' && (
                                                        <div className="flex justify-end gap-2">
                                                            <button onClick={() => handleApprove(b.id)} className="btn-success">Approve</button>
                                                            <button onClick={() => handleReject(b.id)} className="btn-danger">Reject</button>
                                                        </div>
                                                    )}
                                                    {b.status !== 'PENDING' && <span className="text-slate-400 text-xs">Processed</span>}
                                                </td>
                                            </tr>
                                        ))}
                                        {bookings.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-slate-400">No bookings available.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
