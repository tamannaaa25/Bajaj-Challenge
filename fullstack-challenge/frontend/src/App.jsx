import React, { useState, useEffect, useRef } from 'react';
import { 
  Code, 
  FileText, 
  Send, 
  Check, 
  ChevronDown, 
  AlertCircle, 
  FileCode, 
  Filter, 
  X,
  FileCheck,
  RefreshCw,
  Terminal,
  Database
} from 'lucide-react';

export default function App() {
  // Input fields state
  const [jsonInput, setJsonInput] = useState(
    JSON.stringify({ data: ["M", "1", "35", "t", "a", "H", "9"] }, null, 2)
  );
  
  // File upload state
  const [fileB64, setFileB64] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSizeKb, setFileSizeKb] = useState(0);
  const [fileMime, setFileMime] = useState('');
  
  // App logic state
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [apiError, setApiError] = useState(null);

  // Multi-select dropdown state
  const [selectedFilters, setSelectedFilters] = useState(['numbers', 'alphabets', 'highest_lowercase_alphabet']);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  // Available filters
  const filterOptions = [
    { value: 'numbers', label: 'Numbers' },
    { value: 'alphabets', label: 'Alphabets' },
    { value: 'highest_lowercase_alphabet', label: 'Highest lowercase alphabet' }
  ];

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update page title to Roll Number upon successful API response
  useEffect(() => {
    if (response && response.roll_number) {
      document.title = response.roll_number;
    } else {
      document.title = "VIT20210001"; // Fallback title matching placeholder roll number
    }
  }, [response]);

  // Handle JSON changes with live validation feedback
  const handleJsonChange = (val) => {
    setJsonInput(val);
    if (!val.trim()) {
      setError(null);
      return;
    }
    try {
      const parsed = JSON.parse(val);
      if (!parsed.data) {
        setError('Missing "data" key in JSON payload.');
      } else if (!Array.isArray(parsed.data)) {
        setError('"data" must be an array.');
      } else {
        setError(null);
      }
    } catch (err) {
      setError(`Invalid JSON syntax: ${err.message}`);
    }
  };

  // Convert uploaded file to base64
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFileB64(reader.result);
      setFileName(file.name);
      setFileSizeKb((file.size / 1024).toFixed(2));
      setFileMime(file.type);
    };
    reader.readAsDataURL(file);
  };

  // Clear current file upload
  const clearFile = () => {
    setFileB64('');
    setFileName('');
    setFileSizeKb(0);
    setFileMime('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Trigger submission to backend API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    
    // Final check on JSON
    let parsedJson = null;
    try {
      parsedJson = JSON.parse(jsonInput);
      if (!parsedJson.data || !Array.isArray(parsedJson.data)) {
        setError('JSON must contain a "data" array.');
        return;
      }
    } catch (err) {
      setError('Please correct JSON errors before submitting.');
      return;
    }

    setLoading(true);
    
    try {
      const payload = {
        data: parsedJson.data
      };
      
      // Include base64 file data if present
      if (fileB64) {
        payload.file_b64 = fileB64;
      }

      // Backend server runs on PORT 4000
      const apiUrl = 'http://localhost:4000/bfhl';
      
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      console.error(err);
      setApiError(err.message || 'Failed to connect to the backend server. Make sure your server is running on port 4000.');
    } finally {
      setLoading(false);
    }
  };

  // Toggle selection inside custom dropdown
  const toggleFilter = (val) => {
    if (selectedFilters.includes(val)) {
      setSelectedFilters(selectedFilters.filter(f => f !== val));
    } else {
      setSelectedFilters([...selectedFilters, val]);
    }
  };

  // Load a demo payload to help the user test quickly
  const loadDemoPayload = (type) => {
    if (type === 'simple') {
      handleJsonChange(JSON.stringify({ data: ["A", "1", "324", "M", "a"] }, null, 2));
    } else if (type === 'complex') {
      handleJsonChange(JSON.stringify({ 
        data: ["2", "L", "19", "b", "z", "8", "W", "q", "1"] 
      }, null, 2));
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background Glowing Ambient Orbs */}
      <div className="bg-ambience">
        <div className="glow-circle glow-1"></div>
        <div className="glow-circle glow-2"></div>
        <div className="glow-circle glow-3"></div>
      </div>

      <div className="glass-container">
        {/* Header Section */}
        <header style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            background: 'rgba(99, 102, 241, 0.1)', 
            border: '1px solid rgba(99, 102, 241, 0.2)',
            padding: '0.5rem 1.25rem',
            borderRadius: '100px',
            marginBottom: '1rem'
          }}>
            <Database size={16} style={{ color: 'var(--accent-light)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-light)', letterSpacing: '0.05em' }}>
              BAJAJ FINSERV HEALTH DEVELOPER CHALLENGE
            </span>
          </div>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 800, 
            background: 'linear-gradient(to right, #ffffff, #9ca3af)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
            marginBottom: '0.5rem'
          }}>
            BFHL Integration Hub
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '600px', margin: '0 auto' }}>
            Submit structured payload data, attach Base64 files, and retrieve filtered analytics with a high-performance REST API.
          </p>
        </header>

        {/* Layout Grid */}
        <main className="layout-grid">
          
          {/* Left Column: API Form Request Builder */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="glass-card fade-in">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Terminal size={18} style={{ color: 'var(--accent)' }} />
                Configure Request
              </h2>
              
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                {/* JSON Data Input Container */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      JSON Payload Data
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        type="button" 
                        onClick={() => loadDemoPayload('simple')}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-light)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Demo A
                      </button>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>|</span>
                      <button 
                        type="button" 
                        onClick={() => loadDemoPayload('complex')}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-light)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Demo B
                      </button>
                    </div>
                  </div>
                  
                  <textarea
                    className="glass-input glass-input-mono"
                    rows="8"
                    placeholder='e.g., {"data": ["A", "1", "324", "M", "a"]}'
                    value={jsonInput}
                    onChange={(e) => handleJsonChange(e.target.value)}
                  />
                  
                  {/* JSON validation display */}
                  {error && (
                    <div style={{ 
                      marginTop: '0.5rem', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      color: 'var(--error)', 
                      fontSize: '0.8rem',
                      background: 'var(--error-bg)',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '6px'
                    }}>
                      <AlertCircle size={14} style={{ flexShrink: 0 }} />
                      <span>{error}</span>
                    </div>
                  )}
                </div>

                {/* File Attachment Upload Container */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    Base64 File Attachment (Optional)
                  </label>
                  
                  {!fileB64 ? (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      style={{ 
                        border: '1px dashed var(--card-border)', 
                        borderRadius: 'var(--radius-md)', 
                        padding: '1.5rem', 
                        textAlign: 'center', 
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.01)',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.4)'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--card-border)'}
                    >
                      <FileCode size={28} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                      <p style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                        Click to select a file
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        Image, PDF, or text file (auto-encoded to Base64)
                      </p>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        style={{ display: 'none' }} 
                      />
                    </div>
                  ) : (
                    <div style={{ 
                      background: 'rgba(99, 102, 241, 0.05)', 
                      border: '1px solid rgba(99, 102, 241, 0.15)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.75rem 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justify-content: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                        <FileCheck size={20} style={{ color: 'var(--success)', flexShrink: 0 }} />
                        <div style={{ overflow: 'hidden' }}>
                          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                            {fileName}
                          </p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {fileMime} &bull; {fileSizeKb} KB
                          </p>
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={clearFile}
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          color: 'var(--text-muted)', 
                          cursor: 'pointer',
                          padding: '0.25rem',
                          borderRadius: '4px'
                        }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Submit Action */}
                <button 
                  type="submit" 
                  className="primary-button" 
                  disabled={loading || !!error}
                  style={{ width: '100%', marginTop: '0.5rem' }}
                >
                  {loading ? (
                    <>
                      <RefreshCw className="spinner" size={16} style={{ animation: 'spin 1s linear infinite' }} />
                      Processing Payload...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Execute BFHL API Request
                    </>
                  )}
                </button>
              </form>

              {/* API Connection error warning */}
              {apiError && (
                <div style={{ 
                  marginTop: '1rem', 
                  display: 'flex', 
                  gap: '0.75rem', 
                  color: 'var(--error)', 
                  fontSize: '0.85rem',
                  background: 'var(--error-bg)',
                  padding: '0.85rem 1rem',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                  <div>
                    <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Connection Failed</strong>
                    <span>{apiError}</span>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Right Column: Response Analyzer */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {response ? (
              <div className="glass-card fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Filter size={18} style={{ color: 'var(--accent)' }} />
                    Response Filters
                  </h2>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: 600, 
                    color: 'var(--success)', 
                    background: 'var(--success-bg)', 
                    padding: '0.25rem 0.6rem', 
                    borderRadius: '100px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    <Check size={12} /> Status 200
                  </span>
                </div>

                {/* Custom Multi-select Filter Dropdown */}
                <div className="multiselect-container" ref={dropdownRef}>
                  <div 
                    className={`multiselect-trigger ${isDropdownOpen ? 'open' : ''}`}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  >
                    {selectedFilters.length === 0 ? (
                      <span className="multiselect-trigger-placeholder">Select fields to display...</span>
                    ) : (
                      selectedFilters.map(val => {
                        const opt = filterOptions.find(o => o.value === val);
                        return (
                          <div key={val} className="multiselect-tag">
                            {opt?.label}
                            <span 
                              className="multiselect-tag-remove"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFilter(val);
                              }}
                            >
                              <X size={12} />
                            </span>
                          </div>
                        );
                      })
                    )}
                    <ChevronDown 
                      size={16} 
                      style={{ 
                        marginLeft: 'auto', 
                        color: 'var(--text-secondary)',
                        transform: isDropdownOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.2s ease'
                      }} 
                    />
                  </div>

                  {isDropdownOpen && (
                    <div className="multiselect-dropdown">
                      {filterOptions.map(opt => {
                        const isSelected = selectedFilters.includes(opt.value);
                        return (
                          <div 
                            key={opt.value} 
                            className={`multiselect-option ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleFilter(opt.value)}
                          >
                            <span>{opt.label}</span>
                            <div className="multiselect-option-check">
                              {isSelected && <Check size={10} style={{ color: '#fff' }} />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Render Output Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                  
                  {/* Numbers List */}
                  {selectedFilters.includes('numbers') && (
                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)' }}>
                      <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                        Numbers
                      </h3>
                      {response.numbers && response.numbers.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {response.numbers.map((num, i) => (
                            <span key={i} style={{ background: 'rgba(255,255,255,0.07)', color: 'var(--text-primary)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
                              {num}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No numbers found</span>
                      )}
                    </div>
                  )}

                  {/* Alphabets List */}
                  {selectedFilters.includes('alphabets') && (
                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)' }}>
                      <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                        Alphabets
                      </h3>
                      {response.alphabets && response.alphabets.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {response.alphabets.map((alp, i) => (
                            <span key={i} style={{ background: 'rgba(99, 102, 241, 0.08)', color: 'var(--accent-light)', border: '1px solid rgba(99, 102, 241, 0.15)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.9rem', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
                              {alp}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No alphabets found</span>
                      )}
                    </div>
                  )}

                  {/* Highest Lowercase Alphabet */}
                  {selectedFilters.includes('highest_lowercase_alphabet') && (
                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)' }}>
                      <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                        Highest Lowercase Alphabet
                      </h3>
                      {response.highest_lowercase_alphabet && response.highest_lowercase_alphabet.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {response.highest_lowercase_alphabet.map((alp, i) => (
                            <span key={i} style={{ background: 'rgba(236, 72, 153, 0.08)', color: '#f472b6', border: '1px solid rgba(236, 72, 153, 0.15)', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.9rem', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                              {alp}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No lowercase alphabets found</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Additional Developer Metadata Card */}
                <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '1.25rem' }}>
                  <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.75rem' }}>
                    User Metadata
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.8rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.5rem 0.75rem', border: '1px solid var(--card-border)', borderRadius: '6px' }}>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 600 }}>User ID</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{response.user_id}</span>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.01)', padding: '0.5rem 0.75rem', border: '1px solid var(--card-border)', borderRadius: '6px' }}>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 600 }}>Roll Number</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{response.roll_number}</span>
                    </div>
                    <div style={{ gridColumn: 'span 2', background: 'rgba(255,255,255,0.01)', padding: '0.5rem 0.75rem', border: '1px solid var(--card-border)', borderRadius: '6px' }}>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 600 }}>Email Address</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{response.email}</span>
                    </div>
                  </div>
                </div>

                {/* File Parsing Results (if file uploaded) */}
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileText size={16} style={{ color: 'var(--accent-light)' }} /> File Validation
                  </span>
                  {response.file_valid ? (
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--success)', fontWeight: 600 }}>Valid File</span>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {response.file_mime_type} ({response.file_size_kb} KB)
                      </span>
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No valid file attached</span>
                  )}
                </div>
              </div>
            ) : (
              /* Ready state explanation placeholder */
              <div className="glass-card fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '350px', textAlign: 'center', padding: '3rem 2rem' }}>
                <div style={{ 
                  background: 'rgba(99, 102, 241, 0.05)', 
                  border: '1px solid rgba(99, 102, 241, 0.15)',
                  borderRadius: '50%',
                  width: '64px',
                  height: '64px',
                  display: 'flex',
                  alignItems: 'center',
                  justify-content: 'center',
                  marginBottom: '1.25rem',
                  boxShadow: '0 0 30px rgba(99, 102, 241, 0.1)'
                }}>
                  <Send size={24} style={{ color: 'var(--accent)', marginLeft: '2px' }} />
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>Awaiting Execution</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '320px', lineHeight: 1.6 }}>
                  Configure your request payload on the left panel and execute to view real-time API analytics.
                </p>
              </div>
            )}
          </section>

        </main>
      </div>

      {/* Embedded Spin Animation CSS rules */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
