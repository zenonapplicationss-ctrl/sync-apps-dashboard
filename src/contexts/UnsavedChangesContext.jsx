import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const UnsavedChangesContext = createContext();

export const UnsavedChangesProvider = ({ children }) => {
    const [isDirty, setIsDirty] = useState(false);
    const [saveFunc, setSaveFunc] = useState(null);
    const [resetFunc, setResetFunc] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // ... (existing resize effect) ...

    // beforeunload blocking removed - users can leave freely

    const registerSetup = useCallback(({ save, reset, dirty }) => {
        setSaveFunc(() => save);
        setResetFunc(() => reset);
        setIsDirty(dirty);
    }, []);

    const setDirtyState = useCallback((state) => {
        setIsDirty(state);
    }, []);

    const handleSave = async () => {
        if (saveFunc) {
            setIsSaving(true);
            try {
                await saveFunc();
                setIsDirty(false);
            } catch (error) {
                console.error("Failed to save:", error);
                // Optionally handle error state here
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleReset = () => {
        if (resetFunc) {
            resetFunc();
            setIsDirty(false);
        }
    };

    return (
        <UnsavedChangesContext.Provider value={{
            isDirty,
            isSaving,
            setDirty: setDirtyState,
            registerSetup,
            handleSave,
            handleReset,
            setIsDirty,
            setSaveFunc,
            setResetFunc
        }}>
            {children}
        </UnsavedChangesContext.Provider>
    );
};

export const useUnsavedChanges = () => {
    const context = useContext(UnsavedChangesContext);
    if (!context) {
        throw new Error('useUnsavedChanges must be used within an UnsavedChangesProvider');
    }
    return context;
};
