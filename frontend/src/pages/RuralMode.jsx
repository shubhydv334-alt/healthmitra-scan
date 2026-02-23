import { useState, useEffect } from 'react'
import { Users, UserPlus, FileText, Search, MapPin, Phone, AlertTriangle, Filter, ChevronRight, Heart, Bell } from 'lucide-react'

export default function RuralMode() {
    const [patients, setPatients] = useState([])
    const [search, setSearch] = useState('')
    const [showAdd, setShowAdd] = useState(false)
    const [selectedPatient, setSelectedPatient] = useState(null)
    const [filter, setFilter] = useState('All')
    const [newPatient, setNewPatient] = useState({
        name: '', age: '', gender: 'male', blood_group: '',
        village: '', phone: '', ration_card: 'APL', income: '0-1L',
        is_pregnant: false, is_disabled: false
    })
    const [showPlanning, setShowPlanning] = useState(false)
    const [showReport, setShowReport] = useState(false)

    const fetchPatients = async () => {
        try {
            const res = await fetch('/api/patients/list')
            const data = await res.json()
            setPatients(data)
        } catch (e) {
            console.error("Failed to fetch patients", e)
        }
    }

    useEffect(() => {
        fetchPatients()
    }, [])

    const filtered = patients.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.village.toLowerCase().includes(search.toLowerCase())
        if (!matchesSearch) return false

        if (filter === 'All') return true
        if (filter === 'Critical') return p.risk_category === 'Critical'
        if (filter === 'High Risk Only') return p.risk_category === 'Critical' || p.risk_category === 'High'
        if (filter === 'High') return p.risk_category === 'High'
        if (filter === 'Moderate') return p.risk_category === 'Moderate'
        if (filter === 'Stable') return p.risk_category === 'Stable'
        if (filter === 'Elderly') return p.is_elderly
        if (filter === 'Pregnant') return p.is_pregnant
        if (filter === 'Follow-Up Due') {
            const due = new Date(p.follow_up_due)
            return due <= new Date()
        }
        if (filter === 'Overdue') {
            const due = new Date(p.follow_up_due)
            return due < new Date()
        }
        return true
    })

    const handleAdd = async () => {
        if (!newPatient.name) return
        try {
            const res = await fetch('/api/patients/create', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newPatient, asha_worker_id: 'ASHA001' })
            })
            if (res.ok) fetchPatients()
        } catch (e) {
            console.error("Add failed", e)
        }
        setNewPatient({ name: '', age: '', gender: 'male', blood_group: '', village: '', phone: '', ration_card: 'APL', income: '0-1L', is_pregnant: false, is_disabled: false })
        setShowAdd(false)
    }

    const getRiskIcon = (cat) => {
        switch (cat) {
            case 'Critical': return '🔴'
            case 'High': return '🟠'
            case 'Moderate': return '🟡'
            default: return '🟢'
        }
    }

    const getRiskColor = (cat) => {
        switch (cat) {
            case 'Critical': return '#ef4444'
            case 'High': return '#f97316'
            case 'Moderate': return '#f59e0b'
            default: return '#10b981'
        }
    }

    // Village Analytics
    const villageStats = patients.reduce((acc, p) => {
        if (!acc[p.village]) acc[p.village] = { Critical: 0, High: 0, Stable: 0, Total: 0 }
        acc[p.village].Total++
        if (p.risk_category === 'Critical') acc[p.village].Critical++
        else if (p.risk_category === 'High') acc[p.village].High++
        else acc[p.village].Stable++
        return acc
    }, {})

    // Visit Planning Logic
    const plannedVisits = [...patients].sort((a, b) => {
        const severity = { Critical: 4, High: 3, Moderate: 2, Stable: 1 }
        if (severity[b.risk_category] !== severity[a.risk_category]) {
            return severity[b.risk_category] - severity[a.risk_category]
        }
        return a.village.localeCompare(b.village)
    })

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2>🛡️ Rural Health Command Center</h2>
                    <p>Advanced Population Health Triage & Operations Panel</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-outline" onClick={() => setShowPlanning(true)}>
                        📍 Plan Village Visit
                    </button>
                    <button className="btn btn-outline" onClick={() => setShowReport(true)}>
                        📄 Village Report
                    </button>
                </div>
            </div>

            {/* Village Health Overview */}
            <div className="glass-card animate-in" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    📊 Village Health Command Panel
                </h3>
                <div className="grid-4" style={{ marginBottom: 20 }}>
                    {[
                        { label: 'Critical Triage', value: patients.filter(p => p.risk_category === 'Critical').length, color: '#ef4444', icon: '🚨' },
                        { label: 'Urgent Action', value: patients.filter(p => p.risk_category === 'High').length, color: '#f97316', icon: '⚠️' },
                        { label: 'Follow-ups Due', value: patients.filter(p => new Date(p.follow_up_due) <= new Date()).length, color: '#f59e0b', icon: '📅' },
                        { label: 'Total Registry', value: patients.length, color: '#06b6d4', icon: '👥' },
                    ].map((s, i) => (
                        <div key={i} className="stat-card-mini" style={{ borderLeft: `4px solid ${s.color}`, padding: '10px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
                            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.icon} {s.value}</div>
                        </div>
                    ))}
                </div>

                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    <strong>Village Triage Status:</strong>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
                        {Object.entries(villageStats).map(([v, s]) => (
                            <div key={v} className="glass-card" style={{ padding: '8px 12px', border: s.Critical > 0 ? '1px solid #ef444433' : 'none' }}>
                                <div style={{ fontWeight: 600, marginBottom: 4 }}>{v} ({s.Total})</div>
                                <div style={{ display: 'flex', gap: 8, fontSize: 11 }}>
                                    {s.Critical > 0 && <span style={{ color: '#ef4444' }}>🔴 {s.Critical}</span>}
                                    {s.High > 0 && <span style={{ color: '#f97316' }}>🟠 {s.High}</span>}
                                    <span style={{ color: '#10b981' }}>🟢 {s.Stable}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Quick Filters */}
            <div className="animate-in" style={{ display: 'flex', gap: 12, marginBottom: 20, overflowX: 'auto', paddingBottom: 8 }}>
                {['All', 'Critical', 'High Risk Only', 'Follow-Up Due', 'Overdue', 'Elderly', 'Pregnant'].map(f => (
                    <button
                        key={f}
                        className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'}`}
                        style={{ whiteSpace: 'nowrap', borderRadius: 20, padding: '6px 16px' }}
                        onClick={() => setFilter(f)}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* Search + Add */}
            <div className="animate-in" style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
                    <input className="form-input" placeholder="Search by name or village..."
                        style={{ paddingLeft: 36, width: '100%' }} value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
                    <UserPlus size={16} /> Register
                </button>
            </div>

            {/* Add Form */}
            {showAdd && (
                <div className="glass-card animate-in" style={{ marginBottom: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>➕ Quick Registration</h3>
                    <div className="grid-3" style={{ gap: 12, marginBottom: 12 }}>
                        <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" value={newPatient.name} onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} /></div>
                        <div className="form-group"><label className="form-label">Age</label><input type="number" className="form-input" value={newPatient.age} onChange={e => setNewPatient({ ...newPatient, age: e.target.value })} /></div>
                        <div className="form-group">
                            <label className="form-label">Gender</label>
                            <select className="form-select" value={newPatient.gender} onChange={e => setNewPatient({ ...newPatient, gender: e.target.value })}>
                                <option value="male">Male</option><option value="female">Female</option>
                            </select>
                        </div>
                        <div className="form-group"><label className="form-label">Village</label><input className="form-input" value={newPatient.village} onChange={e => setNewPatient({ ...newPatient, village: e.target.value })} /></div>
                        <div className="form-group">
                            <label className="form-label">Ration Card</label>
                            <select className="form-select" value={newPatient.ration_card} onChange={e => setNewPatient({ ...newPatient, ration_card: e.target.value })}>
                                <option value="APL">APL</option><option value="BPL">BPL</option><option value="Antyodaya">Antyodaya</option>
                            </select>
                        </div>
                        <div className="form-group" style={{ display: 'flex', alignItems: 'center', marginTop: 24, gap: 12 }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontSize: 13 }}>
                                <input type="checkbox" checked={newPatient.is_pregnant} onChange={e => setNewPatient({ ...newPatient, is_pregnant: e.target.checked })} /> Pregnant
                            </label>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-primary" onClick={handleAdd}>✅ Save & Register</button>
                        <button className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
                    </div>
                </div>
            )}

            {/* Patient Registry Table */}
            <div className="glass-card animate-in">
                <table className="nutrition-table" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                    <thead>
                        <tr>
                            <th style={{ background: 'transparent' }}>Patient</th>
                            <th style={{ background: 'transparent' }}>Triage Priority</th>
                            <th style={{ background: 'transparent' }}>Next Action</th>
                            <th style={{ background: 'transparent' }}>Follow-Up</th>
                            <th style={{ background: 'transparent' }}>Operations</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(p => (
                            <tr key={p.id} className="patient-row" style={{ background: 'rgba(255,255,255,0.02)' }}>
                                <td style={{ padding: '12px 16px', borderRadius: '8px 0 0 8px' }}>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.age}y / {p.gender} • {p.village}</div>
                                    {p.scheme_badge && <span className="badge" style={{ fontSize: 9, background: '#8b5cf6', color: 'white', marginTop: 4, display: 'inline-block' }}>{p.scheme_badge}</span>}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: getRiskColor(p.risk_category) }}>
                                        {getRiskIcon(p.risk_category)} {p.risk_category}
                                    </div>
                                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Score: {p.avg_risk_score}%</div>
                                </td>
                                <td>
                                    <div style={{ fontSize: 12, fontWeight: 500 }}>{p.recommended_action}</div>
                                </td>
                                <td>
                                    <div style={{ fontSize: 12, color: new Date(p.follow_up_due) <= new Date() ? '#ef4444' : 'inherit' }}>
                                        {new Date(p.follow_up_due).toLocaleDateString()}
                                    </div>
                                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                                        {new Date(p.follow_up_due) <= new Date() ? `Overdue by ${Math.floor((new Date() - new Date(p.follow_up_due)) / (1000 * 60 * 60 * 24))}d` : 'Scheduled'}
                                    </div>
                                </td>
                                <td style={{ borderRadius: '0 8px 8px 0' }}>
                                    <button className="btn btn-primary btn-sm" style={{ padding: '4px 12px' }} onClick={() => setSelectedPatient(p)}>
                                        Manage <ChevronRight size={12} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Patient Detail Modal (Triage View) */}
            {selectedPatient && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
                    onClick={() => setSelectedPatient(null)}>
                    <div className="glass-card" style={{ maxWidth: 600, width: '95%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>

                        {selectedPatient.emergency_alert && (
                            <div className="emergency-alert-banner" style={{ margin: '-20px -20px 20px', padding: '16px', background: '#ef4444', animation: 'pulse 1s infinite', color: 'white' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                                    <AlertTriangle size={24} />
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Emergency Attention Required</div>
                                        <div style={{ fontWeight: 600 }}>{selectedPatient.emergency_alert}</div>
                                    </div>
                                </div>
                                <div style={{ fontSize: 12, background: 'rgba(0,0,0,0.2)', padding: 10, borderRadius: 6 }}>
                                    <strong>Emergency Steps:</strong>
                                    <ul style={{ margin: '5px 0 0 15px', padding: 0 }}>
                                        <li>Call nearest PHC immediately</li>
                                        <li>Arrange transport/ambulance</li>
                                        <li>Do not leave patient unattended</li>
                                    </ul>
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                            <div>
                                <h2 style={{ margin: 0 }}>{selectedPatient.name}</h2>
                                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{selectedPatient.age} Year Old {selectedPatient.gender} • {selectedPatient.village}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 24, fontWeight: 800, color: getRiskColor(selectedPatient.risk_category) }}>{getRiskIcon(selectedPatient.risk_category)} {selectedPatient.risk_category}</div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    Status: <span style={{ fontWeight: 600, color: selectedPatient.urgency_level === 'Emergency' ? '#ef4444' : 'inherit' }}>{selectedPatient.urgency_level}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid-2" style={{ gap: 16, marginBottom: 24 }}>
                            <div className="stat-card" style={{ background: 'rgba(255,255,255,0.03)', padding: 16 }}>
                                <div className="stat-label"><Bell size={12} style={{ display: 'inline' }} /> Care Recommendation</div>
                                <div className="stat-value" style={{ fontSize: 16, marginTop: 8 }}>{selectedPatient.recommended_action}</div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Next Visit Due: {selectedPatient.follow_up_due}</div>
                            </div>
                            <div className="stat-card" style={{ background: 'rgba(255,255,255,0.03)', padding: 16 }}>
                                <div className="stat-label"><Heart size={12} style={{ display: 'inline' }} /> Scheme Eligibility</div>
                                <div className="stat-value" style={{ fontSize: 14, marginTop: 8 }}>
                                    {selectedPatient.scheme_badges.length > 0 ? (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                            {selectedPatient.scheme_badges.map((b, i) => (
                                                <span key={i} className="badge" style={{ background: '#8b5cf6', fontSize: 10 }}>{b}</span>
                                            ))}
                                        </div>
                                    ) : 'No Auto-Eligible Schemes'}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Ration Card: {selectedPatient.ration_card}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="btn btn-primary" style={{ flex: 1 }}>Scan New Report</button>
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setSelectedPatient(null)}>Close Dashboard</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Visit Planning Modal */}
            {showPlanning && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
                    onClick={() => setShowPlanning(false)}>
                    <div className="glass-card" style={{ maxWidth: 700, width: '95%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3 style={{ margin: 0 }}>📍 Smart Visit Planner</h3>
                            <button className="btn btn-primary btn-sm" onClick={() => window.print()}>🖨️ Print Route</button>
                        </div>

                        {Object.entries(plannedVisits.reduce((acc, p) => {
                            if (!acc[p.village]) acc[p.village] = []
                            acc[p.village].push(p)
                            return acc
                        }, {})).map(([village, vPatients]) => (
                            <div key={village} style={{ marginBottom: 20 }}>
                                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: 10, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 5 }}>
                                    🏘️ {village} ({vPatients.length} visits)
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {vPatients.sort((a, b) => (a.risk_category === 'Critical' ? -1 : 1)).map((p, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, background: 'rgba(255,255,255,0.03)', borderRadius: 8, borderLeft: `4px solid ${getRiskColor(p.risk_category)}` }}>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{p.name}</div>
                                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.age}y {p.gender} • {p.blood_group}</div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontWeight: 700, color: getRiskColor(p.risk_category) }}>{p.risk_category}</div>
                                                <div style={{ fontSize: 10 }}>{p.recommended_action}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <button className="btn btn-outline" style={{ width: '100%', marginTop: 20 }} onClick={() => setShowPlanning(false)}>Close Planning View</button>
                    </div>
                </div>
            )}

            {/* Monthly Report Modal */}
            {showReport && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
                    onClick={() => setShowReport(false)}>
                    <div className="glass-card" style={{ maxWidth: 800, width: '95%', overflowY: 'auto', maxHeight: '90vh' }} onClick={e => e.stopPropagation()}>
                        <div style={{ textAlign: 'center', marginBottom: 30 }}>
                            <h2 style={{ marginBottom: 5 }}>🏥 Village Health Command Report</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Generated: {new Date().toLocaleDateString()} • Portfolio Summary</p>
                        </div>

                        <div className="grid-4" style={{ gap: 12, marginBottom: 30 }}>
                            {[
                                { label: 'Total Registry', value: patients.length, color: 'var(--primary)' },
                                { label: 'High/Critical', value: patients.filter(p => ['Critical', 'High'].includes(p.risk_category)).length, color: '#ef4444' },
                                { label: 'Scheme Eligible', value: patients.filter(p => p.scheme_badges?.length > 0).length, color: '#8b5cf6' },
                                { label: 'Compliance', value: '92%', color: '#10b981' }
                            ].map((s, i) => (
                                <div key={i} style={{ padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 12, textAlign: 'center' }}>
                                    <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</div>
                                </div>
                            ))}
                        </div>

                        <div className="grid-2" style={{ gap: 20, marginBottom: 30 }}>
                            {/* Disease Distribution */}
                            <div className="glass-card" style={{ padding: 20 }}>
                                <h4 style={{ marginBottom: 15, fontSize: 14 }}>🦠 Disease Distribution</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {Object.entries(patients.reduce((acc, p) => {
                                        (p.diseases || []).forEach(d => acc[d] = (acc[d] || 0) + 1)
                                        return acc
                                    }, {})).map(([d, count]) => (
                                        <div key={d}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                                                <span>{d}</span>
                                                <span style={{ fontWeight: 600 }}>{count}</span>
                                            </div>
                                            <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3 }}>
                                                <div style={{ width: `${(count / patients.length) * 100}%`, height: '100%', background: 'var(--primary)', borderRadius: 3 }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Scheme Eligibility */}
                            <div className="glass-card" style={{ padding: 20 }}>
                                <h4 style={{ marginBottom: 15, fontSize: 14 }}>📜 Scheme Penetration</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {Object.entries(patients.reduce((acc, p) => {
                                        (p.scheme_badges || []).forEach(s => acc[s] = (acc[s] || 0) + 1)
                                        return acc
                                    }, { 'PM-JAY': 0, 'PMMVY': 0, 'NSAP': 0 })).map(([s, count]) => (
                                        <div key={s} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: 12 }}>{s}</span>
                                            <span className="badge" style={{ background: '#8b5cf6', fontSize: 10 }}>{count} Eligible</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => window.print()}>📥 Export Command PDF</button>
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowReport(false)}>Close Report</button>
                        </div>
                    </div>
                </div>
            )}

            <style sx>{`
                @keyframes pulse {
                    0% { background: #ef4444; }
                    50% { background: #b91c1c; }
                    100% { background: #ef4444; }
                }
                .patient-row:hover {
                    background: rgba(255,255,255,0.06) !important;
                    transform: translateY(-2px);
                    transition: all 0.2s ease;
                }
                @media print {
                    .glass-card { background: white !important; color: black !important; border: 1px solid #ddd !important; }
                    .btn, .page-header, .stat-card-mini, .tag { display: none !important; }
                }
            `}</style>
        </div>
    )
}
