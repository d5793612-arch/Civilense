'use client';
import { useState } from 'react';
import axios from 'axios';
import { Upload, MapPin, CheckCircle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Home() {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description) return setError('Please describe the issue.');
    
    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('description', description);
    if (file) formData.append('image', file);
    formData.append('latitude', '12.9716'); 
    formData.append('longitude', '77.5946');

    try {
      const response = await axios.post(`${API_URL}/complaints`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (err) {
      setError('Failed to submit complaint. Is the backend running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 flex flex-col items-center">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">CivLens</h1>
        <p className="text-gray-500 mb-6">Report civic issues instantly.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition">
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
              className="hidden" 
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-600">
                {file ? file.name : 'Click to upload image'}
              </span>
            </label>
          </div>

          <textarea
            placeholder="Describe the issue (e.g., 'Large pothole on main road')"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex items-center text-sm text-gray-500">
            <MapPin className="w-4 h-4 mr-2" />
            <span>Location auto-captured (Mock)</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg text-white font-semibold transition ${
              loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Processing...' : 'Submit Complaint'}
          </button>
        </form>

        {error && <p className="mt-4 text-red-500 text-sm text-center">{error}</p>}

        {result && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center text-green-700 font-bold mb-2">
              <CheckCircle className="w-5 h-5 mr-2" />
              Submitted Successfully!
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <p><strong>ID:</strong> {result.id}</p>
              <p><strong>Type:</strong> {result.type}</p>
              <p><strong>Dept:</strong> {result.department}</p>
              <p><strong>Status:</strong> <span className="uppercase px-2 py-0.5 bg-white rounded text-xs border">{result.status}</span></p>
            </div>
            <a href="/track" className="block mt-4 text-center text-blue-600 hover:underline text-sm font-medium">
              Track this complaint →
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
