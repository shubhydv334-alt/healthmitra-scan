import React, { useState } from 'react'
import {
    ClipboardList, CheckCircle, AlertCircle, Info,
    ArrowRight, MapPin, Briefcase, Users, Calendar,
    Accessibility, Home, ChevronRight
} from 'lucide-react'

export default function SchemeEligibility() {
    const [formData, setFormData] = useState({
        state: 'Maharashtra',
        ration_card: 'BPL',
        income: '0–1L',
        occupation: 'Farmer',
        age: 25,
        is_pregnant: false,
        is_disabled: false,
        is_rural: true
    })

    const [loading, setLoading] = useState(false)
    const [results, setResults] = useState(null)
    const [error, setError] = useState(null)

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }))
    }

    const checkEligibility = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setResults(null)

        try {
            const response = await fetch('/api/schemes/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (response.ok) {
                const data = await response.json()
                setResults(data.eligible_schemes)
            } else {
                setError("Failed to check eligibility. Please try again.")
            }
        } catch (err) {
            setError("Network error. Please ensure the backend is running.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="animate-in">
            <div className="page-header">
                <div>
                    <h2 style={{ fontSize: 24, fontWeight: 700 }}>Scheme Eligibility Checker</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
                        Find Indian Government health schemes you may be eligible for based on your profile.
                    </p>
                </div>
            </div>

            <div className="grid-2-1" style={{ gap: 24, marginTop: 24 }}>
                {/* Eligibility Form */}
                <div className="glass-card">
                    <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <ClipboardList size={20} color="var(--primary)" /> Profile Details
                    </h3>

                    <form onSubmit={checkEligibility} style={{ display: 'grid', gap: 20 }}>
                        <div className="grid-2" style={{ gap: 20 }}>
                            <div className="form-group">
                                <label className="form-label">
                                    <MapPin size={14} style={{ marginRight: 6 }} /> State
                                </label>
                                <select
                                    name="state"
                                    className="form-input"
                                    value={formData.state}
                                    onChange={handleChange}
                                >
                                    <option>Maharashtra</option>
                                    <option>Gujarat</option>
                                    <option>Delhi</option>
                                    <option>Uttar Pradesh</option>
                                    <option>Bihar</option>
                                    <option>Karnataka</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    <Info size={14} style={{ marginRight: 6 }} /> Ration Card Type
                                </label>
                                <select
                                    name="ration_card"
                                    className="form-input"
                                    value={formData.ration_card}
                                    onChange={handleChange}
                                >
                                    <option>APL</option>
                                    <option>BPL</option>
                                    <option>PHH</option>
                                    <option>Antyodaya</option>
                                    <option>None</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid-2" style={{ gap: 20 }}>
                            <div className="form-group">
                                <label className="form-label">
                                    <Briefcase size={14} style={{ marginRight: 6 }} /> Monthly Income
                                </label>
                                <select
                                    name="income"
                                    className="form-input"
                                    value={formData.income}
                                    onChange={handleChange}
                                >
                                    <option>0–1L</option>
                                    <option>1–2.5L</option>
                                    <option>2.5–5L</option>
                                    <option>5L+</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    <Users size={14} style={{ marginRight: 6 }} /> Occupation
                                </label>
                                <input
                                    name="occupation"
                                    className="form-input"
                                    placeholder="e.g. Farmer, Laborer"
                                    value={formData.occupation}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <Calendar size={14} style={{ marginRight: 6 }} /> Age
                            </label>
                            <input
                                type="number"
                                name="age"
                                className="form-input"
                                value={formData.age}
                                onChange={handleChange}
                                min="0"
                                max="120"
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginTop: 8 }}>
                            <label className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '12px 16px' }}>
                                <input
                                    type="checkbox"
                                    name="is_pregnant"
                                    checked={formData.is_pregnant}
                                    onChange={handleChange}
                                />
                                <span style={{ fontSize: 14 }}>Pregnant</span>
                            </label>

                            <label className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '12px 16px' }}>
                                <input
                                    type="checkbox"
                                    name="is_disabled"
                                    checked={formData.is_disabled}
                                    onChange={handleChange}
                                />
                                <span style={{ fontSize: 14 }}>Disability</span>
                            </label>

                            <label className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '12px 16px' }}>
                                <input
                                    type="checkbox"
                                    name="is_rural"
                                    checked={formData.is_rural}
                                    onChange={handleChange}
                                />
                                <span style={{ fontSize: 14 }}>Rural Area</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            style={{ marginTop: 12, padding: '14px' }}
                            disabled={loading}
                        >
                            {loading ? (
                                <><span className="spinner" style={{ width: 16, height: 16, marginRight: 8 }} /> Checking...</>
                            ) : (
                                <>Check Eligibility <ArrowRight size={18} style={{ marginLeft: 8 }} /></>
                            )}
                        </button>
                    </form>
                </div>

                {/* Results Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {results && (
                        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <h3 style={{ fontSize: 18, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <CheckCircle size={20} color="#10b981" />
                                {results.length} Eligible Scheme(s)
                            </h3>

                            {results.length > 0 ? (
                                results.map((scheme, idx) => (
                                    <div key={idx} className="glass-card" style={{ borderLeft: '4px solid var(--primary)', position: 'relative' }}>
                                        <div style={{ position: 'absolute', top: 16, right: 16 }}>
                                            <span className="sidebar-badge" style={{ fontSize: 10, background: scheme.priority === 'High' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)', color: scheme.priority === 'High' ? '#ef4444' : '#10b981', border: 'none' }}>
                                                {scheme.priority} Priority
                                            </span>
                                        </div>
                                        <h4 style={{ fontSize: 17, fontWeight: 700, color: 'var(--primary)', marginBottom: 8, paddingRight: 80 }}>
                                            🏥 {scheme.scheme}
                                        </h4>
                                        <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>
                                            💰 {scheme.benefit}
                                        </p>
                                        <div style={{ marginTop: 12 }}>
                                            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                                                Required Documents:
                                            </p>
                                            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
                                                {scheme.documents.map((doc, dIdx) => (
                                                    <li key={dIdx} style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <ChevronRight size={12} color="var(--primary)" /> {doc}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
                                    <AlertCircle size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                                    <h4 style={{ fontSize: 18, fontWeight: 600 }}>No matching schemes</h4>
                                    <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: 14 }}>
                                        No schemes matched your current profile. Try adjusting your inputs or check back later.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {!results && !loading && !error && (
                        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed var(--border-glass)' }}>
                            <Info size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                            <h4 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-muted)' }}>Awaiting Input</h4>
                            <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: 13 }}>
                                Fill out the form to check your eligibility for specialized health schemes.
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="glass-card" style={{ background: 'rgba(239, 68, 68, 0.05)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <AlertCircle color="#ef4444" size={24} />
                                <span style={{ color: '#ef4444', fontWeight: 600 }}>{error}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
