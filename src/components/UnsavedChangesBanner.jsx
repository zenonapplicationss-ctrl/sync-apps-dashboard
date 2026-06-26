import React from 'react';
import { useUnsavedChanges } from '../contexts/UnsavedChangesContext';
import { Loader2 } from 'lucide-react';

const UnsavedChangesBanner = () => {
    const { isDirty, handleSave, handleReset, isSaving } = useUnsavedChanges();

    if (!isDirty && !isSaving) return null; // Keep visible if saving just in case

    return (
        <div className="unsaved-changes-banner" style={{
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#18181b', // Zn-900 like
            padding: '12px 20px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
            zIndex: 9999,
            width: 'calc(100% - 40px)',
            maxWidth: '800px',
            border: '1px solid rgba(255,255,255,0.1)',
            animation: 'slideUp 0.3s ease-out'
        }}>
            <div className="banner-content" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                    backgroundColor: '#fff', // White
                    borderRadius: '50%',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                </div>
                <span style={{ color: '#fff', fontWeight: 500, fontSize: '0.95rem' }}>
                    Cuidado — você tem alterações não salvas!
                </span>
            </div>

            <div className="banner-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                    onClick={handleReset}
                    disabled={isSaving}
                    className="btn-reset"
                    style={{
                        background: 'transparent',
                        color: isSaving ? '#555' : '#fff',
                        border: 'none',
                        fontSize: '0.9rem',
                        cursor: isSaving ? 'not-allowed' : 'pointer',
                        padding: '8px 16px',
                        fontWeight: 500
                    }}
                >
                    Resetar
                </button>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="btn-save"
                    style={{
                        backgroundColor: isSaving ? 'rgba(22, 163, 74, 0.5)' : '#16a34a', // Green-600 with opacity when saving
                        color: '#fff',
                        border: 'none',
                        padding: '8px 24px',
                        borderRadius: '6px',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        cursor: isSaving ? 'wait' : 'pointer',
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        minWidth: '140px', // Prevent layout shift
                        justifyContent: 'center'
                    }}
                >
                    {isSaving ? (
                        <>
                            <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                            Salvando...
                        </>
                    ) : (
                        'Salvar'
                    )}
                </button>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translate(-50%, 20px); }
                    to { opacity: 1; transform: translate(-50%, 0); }
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @media (max-width: 640px) {
                    .unsaved-changes-banner {
                        flex-direction: column;
                        align-items: stretch !important;
                        gap: 15px !important;
                        padding: 16px !important;
                        text-align: center;
                    }
                    .banner-content {
                        justify-content: center;
                    }
                    .banner-actions {
                        flex-direction: column-reverse;
                        width: 100%;
                    }
                    .btn-save, .btn-reset {
                        width: 100% !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default UnsavedChangesBanner;
