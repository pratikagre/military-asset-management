import React, { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import api from '../api';

const Purchases = () => {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    const [name, setName] = useState('');
    const [type, setType] = useState('Vehicle');
    const [quantity, setQuantity] = useState(1);
    const [toBase, setToBase] = useState('Base Alpha');
    
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchPurchases = async () => {
        try {
            const res = await api.get('/purchases');
            setPurchases(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurchases();
    }, []);

    const handlePurchase = async (e) => {
        e.preventDefault();
        try {
            await api.post('/purchases', { name, type, quantity, toBase });
            setShowForm(false);
            setName('');
            setQuantity(1);
            fetchPurchases();
        } catch (err) {
            alert('Error: ' + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div>
            <div className="card-header">
                <h1 className="card-title"><ShoppingCart /> Procurement Command</h1>
                {(user.role === 'Admin' || user.role === 'Logistics Officer') && (
                    <button className="btn-success" onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Cancel Procurement' : '+ Authorize New Procurement'}
                    </button>
                )}
            </div>

            {showForm && (
                <div className="card" style={{marginBottom: '2rem', border: '1px solid var(--accent-secondary)'}}>
                    <div className="card-header">
                        <h3 className="card-title">New Procurement Form</h3>
                    </div>
                    <form className="modal-form" onSubmit={handlePurchase}>
                        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem'}}>
                            <div className="form-group">
                                <label>Asset Nomenclature</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="e.g., M1 Abrams" />
                            </div>
                            <div className="form-group">
                                <label>Classification</label>
                                <select value={type} onChange={e => setType(e.target.value)}>
                                    <option value="Vehicle">Vehicle</option>
                                    <option value="Weapon">Weapon</option>
                                    <option value="Ammunition">Ammunition</option>
                                    <option value="Equipment">Equipment</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Quantity</label>
                                <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label>Destination Base</label>
                                <select value={toBase} onChange={e => setToBase(e.target.value)}>
                                    <option value="Base Alpha">Base Alpha</option>
                                    <option value="Base Beta">Base Beta</option>
                                </select>
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button type="submit" className="btn-success">Execute Procurement</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Procurement Ledger</h3>
                </div>
                <div className="table-container">
                    {loading ? <p>Loading...</p> : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Asset Link</th>
                                    <th>Quantity</th>
                                    <th>Destination</th>
                                </tr>
                            </thead>
                            <tbody>
                                {purchases.map(p => (
                                    <tr key={p._id}>
                                        <td>{new Date(p.date).toLocaleString()}</td>
                                        <td style={{fontWeight: 500}}>{p.assetId?.name || 'Unknown'}</td>
                                        <td><span style={{color: 'var(--accent-secondary)', fontWeight: 'bold'}}>+{p.quantity}</span> units</td>
                                        <td>{p.toBase}</td>
                                    </tr>
                                ))}
                                {purchases.length === 0 && (
                                    <tr><td colSpan="4" style={{textAlign: 'center', padding: '2rem'}}>No procurements on record</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Purchases;
