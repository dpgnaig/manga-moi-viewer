import React from 'react';
import { FloatButton } from 'antd';
import useResponsive from '../hooks/useResponsive';

const FloatButtonViewer: React.FC = () => {
    const { isMobile } = useResponsive();
    return (
        <>
            {
                !isMobile &&
                <FloatButton.BackTop className='mb-2' />
            }
        </>
    );
};

export default FloatButtonViewer;