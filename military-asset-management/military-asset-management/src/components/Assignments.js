import React, { useState, useEffect } from 'react';
import { ClipboardList, AlertTriangle } from 'lucide-react';
import api from '../api';

const Assignments = () => {
    const [assignments, setAssignments] = useState([]);
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    const [assetId, setAssetId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [assignedTo, setAssignedTo] = useState('');
    const [type, setType] = useState('Assignment');
    
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchData = async () => {
        try {
            const [assigRes, assetsRes] = await Promise.all([
                api.get('/assignments'),
                api.get('/assets')
            ]);
            setAssignments(assigRes.data);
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

    const handleAction = async (e) => {
        e.preventDefault();
        try {
            await api.post('/assignments', { assetId, quantity, assignedTo, type });
            setShowForm(false);
            setAssetId('');
            setQuantity(1);
            setAssignedTo('');
            fetchData();
        } catch (err) {
            alert('Error: ' + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div>
            <div className="card-header">
                <h1 className="card-title"><ClipboardList /> Field Assignments & Expenditures</h1>
                <button className="btn-secondary" onClick={() => setShowForm(!showForm)} style={{backgroundColor: 'var(--accent-warning)', color: '#000', fontWeight: 'bold'}}>
                    {showForm ? 'Cancel Action' : 'Log New Event'}
                </button>
            </div>

            {showForm && (
                <div className="card" style={{marginBottom: '2rem', border: '1px solid var(--accent-warning)'}}>
                    <div className="card-header">
                        <h3 className="card-title" style={{color: 'var(--accent-warning)'}}>Event Declaration Form</h3>
                    </div>
                    <form className="modal-form" onSubmit={handleAction}>
                        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem'}}>
                            <div className="form-group" style={{gridColumn: '1 / -1'}}>
                                <label>Target Asset</label>
                                <select value={assetId} onChange={e => setAssetId(e.target.value)} required>
                                    <option value="" disabled>Select Affected Asset</option>
                                    {assets.map(a => (
                                        <option key={a._id} value={a._id}>
                                            {a.name} ({a.quantity} available at {a.base})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Operation Type</label>
                                <select value={type} onChange={e => setType(e.target.value)}>
                                    <option value="Assignment">Field Assignment (Deployment)</option>
                                    <option value="Expenditure">Asset Expenditure (Consumption/Loss)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Quantity Affected</label>
                                <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} required />
                            </div>
                            {type === 'Assignment' && (
                                <div className="form-group" style={{gridColumn: '1 / -1'}}>
                                    <label>Assigned Unit / Personnel</label>
                                    <input type="text" value={assignedTo} onChange={e => setAssignedTo(e.target.value)} required placeholder="e.g., Bravo Company" />
                                </div>
                            )}
                        </div>
                        <div className="modal-actions">
                            <button type="submit" className="btn-secondary" style={{backgroundColor: type === 'Expenditure' ? 'var(--accent-danger)' : 'var(--accent-warning)', color: type === 'Expenditure' ? 'white' : '#000', fontWeight: 'bold'}}>
                                {type === 'Expenditure' ? 'Log Final Expenditure' : 'Commit Assignment'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Operational Ledger</h3>
                </div>
                <div className="table-container">
                    {loading ? <p>Loading...</p> : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Asset Link</th>
                                    <th>Impact</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {assignments.map(a => (
                                    <tr key={a._id}>
                                        <td>{new Date(a.date).toLocaleString()}</td>
                                        <td>
                                            {a.transactionType === 'Expenditure' ? 
                                            <span style={{color: 'var(--accent-danger)', display: 'flex', alignItems: 'center', gap: '4px'}}><AlertTriangle size={14}/> Expenditure</span> : 
                                            <span style={{color: 'var(--accent-warning)'}}>Assignment</span>}
                                        </td>
                                        <td style={{fontWeight: 500}}>{a.assetId?.name || 'Unknown'}</td>
                                        <td><span style={{color: 'var(--accent-danger)', fontWeight: 'bold'}}>-{a.quantity}</span> units</td>
                                        <td>{a.transactionType === 'Assignment' ? `Deployed to: ${a.assignedTo}` : 'Expended / Consumed'}</td>
                                    </tr>
                                ))}
                                {assignments.length === 0 && (
                                    <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No assignments or expenditures on record</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Assignments;
