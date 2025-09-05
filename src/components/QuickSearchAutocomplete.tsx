import { AutoComplete, Drawer, Flex, Input } from 'antd';
import { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { useNavigate } from 'react-router-dom';
import type { MangaSelectOption, MangaStolen } from '../types';
import api from '../api/axios';

export interface QuickSearchProps {
    openQuickSearch: boolean;
    setOpenQuickSearch: (open: boolean) => void;
};

const QuickSearch: React.FC<QuickSearchProps> = ({ openQuickSearch, setOpenQuickSearch }) => {
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const navigate = useNavigate();
    const [value, setValue] = useState('');
    const [mangas, setMangas] = useState<MangaSelectOption[]>([]);

    const fetchMangas = async (search?: string) => {
        try {
            if (search && search.length > 1) {
                const response = await api.get(`/cuutruyen/search-manga/${search}`);
                if (response.data.data as MangaStolen) {
                    const result = response.data.data.map((x: MangaStolen) => {
                        return {
                            label: x.name,
                            value: x.id
                        }
                    })
                    setMangas(result);
                }
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Error fetching manga:', error);
        }
    };

    const handleCloseDrawer = () => {
        setMangas([]);
        setValue('');
        setOpenQuickSearch(false);
    }


    const hanldeOnSelect = (selectedValue: string) => {
        setMangas([]);
        setValue('');
        setOpenQuickSearch(false);
        navigate(`/manga/${selectedValue}`);
    }

    const handleClear = () => {
        setMangas([]);
        setValue('');
    };

    return (
        <Drawer
            open={openQuickSearch}
            placement="top"
            zIndex={1600}
            maskClosable
            onClose={handleCloseDrawer}
            closeIcon={false}
            height={80}
            style={{ background: '#001529' }}
        >
            <Flex justify="center" align="center">
                <AutoComplete style={{ width: isMobile ? '100%' : '500px' }} options={mangas} onSearch={(text) => fetchMangas(text)} onSelect={hanldeOnSelect} onClear={handleClear} onChange={(text) => setValue(text)} value={value}>
                    <Input.Search size="middle" placeholder="Con vợ muốn ăn cắp truyện gì..." allowClear />
                </AutoComplete>
            </Flex>
        </Drawer>
    );
};

export default QuickSearch;
