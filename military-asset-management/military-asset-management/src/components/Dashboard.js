import React, { useState, useEffect } from 'react';
import { PackageOpen, Activity, AlertTriangle, ShieldCheck, X } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
    const [assets, setAssets] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('');
    const [filterBase, setFilterBase] = useState('');
    const [selectedAsset, setSelectedAsset] = useState(null);
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchData = async () => {
        setLoading(true);
        try {
            let query = '?';
            if (filterType) query += `type=${filterType}&`;
            if (filterBase && user.role === 'Admin') query += `base=${filterBase}`;
            
            const [assetsRes, statsRes] = await Promise.all([
                api.get(`/assets${query}`),
                api.get('/assets/stats')
            ]);
            setAssets(assetsRes.data);
            setStats(statsRes.data);
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filterType, filterBase]);

    const getStatusBadge = (status) => {
        switch(status) {
            case 'Active': return 'badge-active';
            case 'In Maintenance': return 'badge-maintenance';
            case 'Expended': return 'badge-expended';
            case 'Decommissioned': return 'badge-decommissioned';
            default: return 'badge-active';
        }
    };

    const totalAssets = stats.reduce((acc, curr) => acc + curr.totalQuantity, 0);

    return (
        <div>
            <div className="card-header">
                <h1 className="card-title"><Activity /> Global Asset Overview</h1>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Total Assets Deployed</div>
                    <div className="stat-value" style={{color: 'var(--accent-primary)'}}>{totalAssets}</div>
                </div>
                {stats.map(s => (
                    <div className="stat-card" key={s._id}>
                        <div className="stat-label">{s._id}s</div>
                        <div className="stat-value">{s.totalQuantity}</div>
                    </div>
                ))}
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Asset Inventory</h3>
                    <div className="filter-bar" style={{marginBottom: 0}}>
                        <select value={filterType} onChange={e => setFilterType(e.target.value)}>
                            <option value="">All Types</option>
                            <option value="Vehicle">Vehicles</option>
                            <option value="Weapon">Weapons</option>
                            <option value="Ammunition">Ammunition</option>
                            <option value="Equipment">Equipment</option>
                        </select>
                        {user.role === 'Admin' && (
                            <select value={filterBase} onChange={e => setFilterBase(e.target.value)}>
                                <option value="">All Bases</option>
                                <option value="Base Alpha">Base Alpha</option>
                                <option value="Base Beta">Base Beta</option>
                            </select>
                        )}
                    </div>
                </div>

                <div className="table-container">
                    {loading ? (
                        <p>Loading encrypted data streams...</p>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Asset Name</th>
                                    <th>Classification</th>
                                    <th>Quantity</th>
                                    <th>Base Location</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {assets.map(asset => (
                                    <tr key={asset._id}>
                                        <td style={{fontWeight: 500}}>{asset.name}</td>
                                        <td>{asset.type}</td>
                                        <td>{asset.quantity}</td>
                                        <td>{asset.base}</td>
                                        <td>
                                            <span className={`badge ${getStatusBadge(asset.status)}`}>
                                                {asset.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button className="btn-secondary" onClick={() => setSelectedAsset(asset)} style={{padding: '0.25rem 0.75rem', fontSize: '0.75rem'}}>
                                                Inspect
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {assets.length === 0 && (
                                    <tr><td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>No assets found matching criteria</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {selectedAsset && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Asset Dossier: {selectedAsset.name}</h3>
                            <button className="close-btn" onClick={() => setSelectedAsset(null)}><X size={20}/></button>
                        </div>
                        <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                                <div>
                                    <div className="stat-label">Classification</div>
                                    <div style={{fontWeight: 600}}>{selectedAsset.type}</div>
                                </div>
                                <div>
                                    <div className="stat-label">Current Status</div>
                                    <div><span className={`badge ${getStatusBadge(selectedAsset.status)}`}>{selectedAsset.status}</span></div>
                                </div>
                                <div>
                                    <div className="stat-label">Quantity</div>
                                    <div style={{fontWeight: 600}}>{selectedAsset.quantity} Units</div>
                                </div>
                                <div>
                                    <div className="stat-label">Location Data</div>
                                    <div style={{fontWeight: 600}}>{selectedAsset.base}</div>
                                </div>
                                <div style={{gridColumn: '1 / -1'}}>
                                    <div className="stat-label">Deployment Hash (ID)</div>
                                    <div style={{fontFamily: 'monospace', color: 'var(--text-secondary)'}}>{selectedAsset._id}</div>
                                </div>
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setSelectedAsset(null)}>Close Dossier</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
