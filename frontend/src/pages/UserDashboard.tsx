import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import api from '../api/axios';

const UserDashboard = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [resources, setResources] = useState<any[]>([]);
    const [myBookings, setMyBookings] = useState<any[]>([]);

    const fetchData = async () => {
        const rRes = await api.get('/resource_service');
        setResources(rRes.data);
        const bRes = await api.get('/booking_service'); // Ideally filter by user on backend
        // Filter client side for now as per simple backend
        setMyBookings(bRes.data.filter((b: any) => b.userId === user.id));
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleBook = async (resourceId: number) => {
        const now = new Date();
        const nextHour = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour booking

        try {
            await api.post('/booking_service', {
                userId: user.id,
                resourceId: resourceId,
                startTime: now.toISOString(),
                endTime: nextHour.toISOString()
            });
            fetchData();
            // Optional: Add simple toast notification logic here
        } catch (error) {
            alert('Booking failed.');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
             <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
                <div className="flex items-center gap-2">
                   <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">R</div>
                   <h1 className="text-xl font-bold text-slate-800">{user?.role === 'FACULTY' ? 'Faculty Portal' : 'Student Portal'}</h1>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-slate-600 text-sm">Hello, <span className="font-semibold text-slate-900">{user?.username}</span></span>
                    <button onClick={() => window.location.reload()} className="text-xs text-red-600 hover:text-red-800 font-medium">Logout</button>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto p-8 space-y-8">
                
                {/* Available Resources Section */}
                <section>
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Available Resources</h2>
                            <p className="text-slate-500">Book rooms, labs, and equipment instantly.</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {resources.map(r => {
                            const quantity = r.quantity ?? 1;
                            const isAvailable = quantity > 0;
                            return (
                            <div key={r.id} className="card hover:shadow-md transition-shadow duration-200 flex flex-col">
                                <div className="p-6 flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-lg font-bold text-slate-800">{r.name}</h3>
                                        <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded-full uppercase">{r.type}</span>
                                    </div>
                                    <div className="text-slate-500 text-sm space-y-1">
                                        <p>Capacity: <span className="font-medium text-slate-700">{r.capacity} people</span></p>
                                        <p>Quantity: <span className={`font-medium ${isAvailable ? 'text-slate-700' : 'text-red-600'}`}>{quantity}</span></p>
                                        <p>Status: <span className={`font-medium ${isAvailable ? 'text-emerald-600' : 'text-red-500'}`}>{isAvailable ? 'Available' : 'Out of Stock'}</span></p>
                                    </div>
                                </div>
                                <div className="p-6 pt-0 mt-auto">
                                    <button 
                                        onClick={() => handleBook(r.id)} 
                                        disabled={!isAvailable}
                                        className={`w-full btn-primary ${!isAvailable ? 'bg-slate-400 cursor-not-allowed hover:bg-slate-400' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                                    >
                                        {isAvailable ? 'Book Now' : 'Out of Stock'}
                                    </button>
                                </div>
                            </div>
                        )})}
                    </div>
                </section>

                {/* My Bookings Section */}
                <section>
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">My Bookings</h2>
                    <div className="card overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                    <th className="p-4 font-semibold">Booking ID</th>
                                    <th className="p-4 font-semibold">Resource</th>
                                    <th className="p-4 font-semibold">Date & Time</th>
                                    <th className="p-4 font-semibold">Duration</th>
                                    <th className="p-4 font-semibold text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {myBookings.map(b => (
                                    <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4 font-mono text-slate-500">#{b.id}</td>
                                        <td className="p-4 font-medium text-slate-800">Resource #{b.resourceId}</td> {/* ideally resolve name */}
                                        <td className="p-4 text-slate-600">
                                            {new Date(b.startTime).toLocaleDateString()} at {new Date(b.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </td>
                                        <td className="p-4 text-slate-600">1 Hour</td>
                                        <td className="p-4 text-right">
                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                                b.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 
                                                b.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 
                                                'bg-red-100 text-red-700'
                                            }`}>
                                                {b.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {myBookings.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-slate-400">You haven't made any bookings yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

            </div>
        </div>
    );
};

export default UserDashboard;
