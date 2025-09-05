import React, { useEffect, useState } from 'react';
import { Button, Col, Flex, Popover, Row, Typography } from 'antd';
import { LeftOutlined, RightOutlined, VerticalAlignTopOutlined } from '@ant-design/icons';
import useResponsive from '../hooks/useResponsive';
import type { ChapterItem, MangaData } from '../types';

const { Title, Link } = Typography;

interface NextPreviousChapterProps {
    currentManga?: MangaData
    listChapters: ChapterItem[]
    onPreviousClick: () => void;
    onNextClick: () => void;
    onChapterClick: (id: number) => void;
}

const NextPreviousChapter: React.FC<NextPreviousChapterProps> = ({ currentManga, listChapters, onPreviousClick, onNextClick, onChapterClick }) => {
    const { isMobile } = useResponsive();
    const [visible, setVisible] = useState(false);
    const [scrollPercent, setScrollPercent] = useState(0);

    const onScrolToTopClick = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;

        const percent = (scrollTop / (scrollHeight - clientHeight)) * 100;
        setScrollPercent(percent);
        setVisible(scrollTop > 100); // Show when scrolled more than 100px
    };

    useEffect(() => {
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!visible) return <></>;

    return (
        <>
            {
                isMobile ?
                    (<Row
                        gutter={[0, 16]}
                        style={{
                            position: 'fixed',
                            width: '100%',
                            bottom: '0',
                            right: '0',
                            background: 'white',
                            borderRadius: 16,
                            zIndex: 1001
                        }}
                        className='shadow'
                    >
                        <Col span={4}>
                            <Button className='w-100 h-100 border-0' style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }} onClick={onPreviousClick}>
                                <Title className='text-center m-1' level={5}><LeftOutlined /></Title>
                            </Button>
                        </Col>
                        <Col span={14} style={{ background: 'gray' }} >
                            <Popover
                                title={<Title level={5} className='text-white'>Chuyển chương</Title>}
                                placement="top"
                                trigger="click"
                                color='#00284f'
                                content={
                                    <Flex wrap gap={5} style={{ height: 300, width: '100%', overflowY: 'auto' }} justify='center' align='center'>
                                        {listChapters.map((chapter, index) => (
                                            <Link
                                                key={index}
                                                underline
                                                style={{ padding: 5, background: chapter.number === currentManga?.number ? '#f0f0f0' : '' }}
                                                className={chapter.number === currentManga?.number ? 'shadow rounded d-flex justify-content-center align-items-center' : 'rounded d-flex justify-content-center align-items-center'}
                                                onClick={() => onChapterClick(chapter.id)}>
                                                {chapter.number}
                                            </Link>
                                        ))}
                                    </Flex>
                                }
                                className='p-0'>
                                <button
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        background: `linear-gradient(to right, #bfbfbf ${scrollPercent}%, #f0f0f0 ${scrollPercent}%)`,
                                        cursor: 'pointer',
                                        border: 'none',
                                        color: 'black',
                                        transition: 'background 0.2s ease',
                                    }}
                                >
                                    <Title className='text-center m-1' style={{ color: 'gray' }} level={5}>CHƯƠNG {currentManga?.number}</Title>
                                </button>
                            </Popover>

                        </Col >
                        <Col span={4}>
                            <Button className='w-100 h-100 border-0' style={{ borderRadius: 0 }} onClick={onNextClick} disabled={!currentManga?.next_chapter_id}>
                                <Title className='text-center m-1' level={5}><RightOutlined style={{ color: !currentManga?.next_chapter_id ? '#bfbfbf' : 'black' }} /></Title>
                            </Button>
                        </Col>
                        <Col span={2}>
                            <Button className='w-100 h-100 border-0' style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }} onClick={onScrolToTopClick}>
                                <Title className='text-center m-1' level={5}><VerticalAlignTopOutlined /></Title>
                            </Button>
                        </Col>
                    </Row >) :
                    (<Flex vertical gap={10}>
                        <Button type='primary' onClick={onNextClick} disabled={!currentManga?.next_chapter_id} style={{ height: 70 }}>
                            {currentManga?.next_chapter_id ?
                                (
                                    <div className='p-3'>
                                        <Title level={5} className='text-white my-1' >
                                            XEM TIẾP CHƯƠNG {currentManga?.next_chapter_number}
                                        </Title>
                                        <Title level={5} className='text-white my-1' >
                                            {currentManga?.next_chapter_name ? currentManga?.next_chapter_name.toUpperCase() : "KHÔNG CÓ TIÊU ĐỀ"}
                                        </Title>
                                    </div>

                                ) :
                                <Title level={5} className='text-white my-1' >
                                    CHƯA CÓ CHAP MỚI ĐÂU THỒN LẰNG
                                </Title>
                            }
                        </Button>
                        <Flex justify='center' align='center' gap={16} className='pb-2'>
                            <Button onClick={onPreviousClick} style={{ width: 200, background: 'white' }} disabled={!currentManga?.previous_chapter_id}>
                                {currentManga?.previous_chapter_id ? `CHƯƠNG TRƯỚC - ${currentManga?.previous_chapter_number}` : "ĐÂY LÀ CHƯƠNG ĐẦU TIÊN"}
                            </Button>
                            <Button onClick={onScrolToTopClick} style={{ width: 200, background: 'white' }}>
                                LÊN ĐẦU
                            </Button>
                        </Flex>
                    </Flex>)
            }
        </>

    );
};

export default NextPreviousChapter;