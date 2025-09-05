import { createContext, useContext, useState, type ReactNode } from 'react';

type SpinningContextType = {
    spinning: boolean;
    tipText: string;
    showSpin: () => void;
    hideSpin: () => void;
    toggleSpin: () => void;
    showTipText: (text: string) => void;
};

const SpinningContext = createContext<SpinningContextType | undefined>(undefined);

export const SpinningProvider = ({ children }: { children: ReactNode }) => {
    const [spinning, setSpinning] = useState(false);
    const [tipText, setTipText] = useState('Đang tải ...')

    const showSpin = () => setSpinning(true);
    const hideSpin = () => setSpinning(false);
    const toggleSpin = () => setSpinning(prev => !prev);
    const showTipText = (text: string) => setTipText(text);

    return (
        <SpinningContext.Provider value={{ spinning, tipText, showSpin, hideSpin, toggleSpin, showTipText }}>
            {children}
        </SpinningContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSpinning = () => {
    const context = useContext(SpinningContext);
    if (!context) throw new Error('useSpinning must be used within a SpinningProvider');
    return context;
};
