import React from 'react';
import { Modal } from 'antd';

interface ModalMangaMoiProps {
    title: string;
    open: boolean;
    content: React.ReactNode;
    onOk: () => void;
    onCancel: () => void;
}


const ModalMangaMoi: React.FC<ModalMangaMoiProps> = ({ title, open, content, onOk, onCancel }) => {
    return (
        <Modal
            title={title}
            closable={{ 'aria-label': 'Custom Close Button' }}
            open={open}
            onOk={onOk}
            onCancel={onCancel}
            width={1000}
        >
            {content}
        </Modal>
    );
};

export default ModalMangaMoi;