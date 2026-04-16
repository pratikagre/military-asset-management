import React, { useState, useEffect } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import api from '../api';

const Transfers = () => {
    const [transfers, setTransfers] = useState([]);
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    const [assetId, setAssetId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [toBase, setToBase] = useState('Base Beta');
    
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchData = async () => {
        try {
            const [transRes, assetsRes] = await Promise.all([
                api.get('/transfers'),
                api.get('/assets')
            ]);
            setTransfers(transRes.data);
            setAssets(assetsRes.data.filter(a => a.quantity > 0));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleTransfer = async (e) => {
        e.preventDefault();
        try {
            await api.post('/transfers', { assetId, quantity, toBase });
            setShowForm(false);
            setAssetId('');
            setQuantity(1);
            fetchData();
        } catch (err) {
            alert('Error: ' + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div>
            <div className="card-header">
                <h1 className="card-title"><ArrowRightLeft /> Logistics Transfers</h1>
                {(user.role === 'Admin' || user.role === 'Base Commander') && (
                    <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Cancel Operation' : 'Initiate Transfer'}
                    </button>
                )}
            </div>

            {showForm && (
                <div className="card" style={{marginBottom: '2rem', border: '1px solid var(--accent-primary)'}}>
                    <div className="card-header">
                        <h3 className="card-title">Asset Relocation Directive</h3>
                    </div>
                    <form className="modal-form" onSubmit={handleTransfer}>
                        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem'}}>
                            <div className="form-group" style={{gridColumn: '1 / -1'}}>
                                <label>Target Asset</label>
                                <select value={assetId} onChange={e => setAssetId(e.target.value)} required>
                                    <option value="" disabled>Select Asset for Transfer (Origin Base)</option>
                                    {assets.map(a => (
                                        <option key={a._id} value={a._id}>
                                            {a.name} ({a.quantity} available at {a.base})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Transfer Quantity</label>
                                <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Destination Post</label>
                                <select value={toBase} onChange={e => setToBase(e.target.value)}>
                                    <option value="Base Alpha">Base Alpha</option>
                                    <option value="Base Beta">Base Beta</option>
                                </select>
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button type="submit" className="btn-primary">Execute Transfer Protocol</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Transfer Manifest Log</h3>
                </div>
                <div className="table-container">
                    {loading ? <p>Loading...</p> : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Asset Link</th>
                                    <th>Quantity</th>
                                    <th>Route</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transfers.map(t => (
                                    <tr key={t._id}>
                                        <td>{new Date(t.date).toLocaleString()}</td>
                                        <td style={{fontWeight: 500}}>{t.assetId?.name || 'Unknown'}</td>
                                        <td>{t.quantity} units</td>
                                        <td>
                                            <span style={{color: 'var(--text-secondary)'}}>{t.fromBase}</span>
                                            <ArrowRightLeft size={14} style={{margin: '0 0.5rem', verticalAlign: 'middle', color: 'var(--accent-primary)'}} />
                                            <span style={{color: 'var(--text-primary)', fontWeight: 'bold'}}>{t.toBase}</span>
                                        </td>
                                    </tr>
                                ))}
                                {transfers.length === 0 && (
                                    <tr><td colSpan="4" style={{textAlign: 'center', padding: '2rem'}}>No transfers on record</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Transfers;
