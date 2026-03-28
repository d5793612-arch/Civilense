'use client';
import { useState } from 'react';
import axios from 'axios';
import { Search, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function TrackPage() {
  const [id, setId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!id) return;
    setLoading(true);
    setError('');
    setComplaint(null);

    try {
      const res = await axios.get(`${API_URL}/complaints/${id}`);
      setComplaint(res.data);
    } catch (err) {
      setError('Complaint not found. Check the ID.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'submitted': return <Clock className="w-5 h-5 text-blue-500" />;
      case 'in_progress': return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'resolved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 flex flex-col items-center">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Track Complaint</h1>

        <form onSubmit={handleTrack} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Enter ID (e.g., CL-1715...)"
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={id}
            onChange={(e) => setId(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            <Search className="w-5 h-5" />
          </button>
        </form>

        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

        {complaint && (
          <div className="border-t pt-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs text-gray-500">Complaint ID</p>
                <p className="font-mono font-bold text-lg">{complaint.id}</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                complaint.status === 'resolved' ? 'bg-green-100 text-green-700' :
                complaint.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                'bg-blue-100 text-blue-700'
              }`}>
                {complaint.status.replace('_', ' ')}
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-gray-500 text-xs">Issue Type</p>
                <p className="font-semibold capitalize">{complaint.type.replace('_', ' ')}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-gray-500 text-xs">Assigned Department</p>
                <p className="font-semibold">{complaint.department}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <p className="text-gray-500 text-xs">Description</p>
                <p>{complaint.description}</p>
              </div>
              {complaint.image_url && (
                <div className="mt-2">
                  <p className="text-gray-500 text-xs mb-1">Proof Image</p>
                  <img 
                    src={`http://localhost:5000${complaint.image_url}`} 
                    alt="Complaint proof" 
                    className="w-full h-48 object-cover rounded-lg border"
                  />
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-4 border-t">
              <p className="text-xs text-gray-400 mb-2">Admin Demo: Update Status</p>
              <div className="flex gap-2">
                {['submitted', 'in_progress', 'resolved'].map((s) => (
                  <button
                    key={s}
                    onClick={async () => {
                      await axios.patch(`${API_URL}/complaints/${complaint.id}`, { status: s });
                      setComplaint({ ...complaint, status: s });
                    }}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        
        <div className="mt-6 text-center">
          <a href="/" className="text-blue-600 text-sm hover:underline">← Submit New Complaint</a>
        </div>
      </div>
    </main>
  );
}
