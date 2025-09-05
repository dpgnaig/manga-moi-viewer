import { useEffect, useState } from 'react';
import type { MangaSpotlightStolen, MangaStolen, MangaStolenDuration } from '../types';
import { Typography, Divider, Carousel, Flex, Button, Row, Col, Card, Skeleton, Tooltip, Modal } from 'antd';
import { useSpinning } from '../hooks/SpinningContext';
import api from '../api/axios';
import useResponsive from '../hooks/useResponsive';
import { formatShortNumber } from '../utils/numberUtils';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi'

dayjs.extend(relativeTime);
dayjs.locale('vi');

const { Title, Paragraph, Text } = Typography;

const DurationType = {
    WEEK: 'week',
    MONTH: 'month',
    ALL: 'all'
} as const;

type DurationType = typeof DurationType[keyof typeof DurationType];

interface MangaDurationRequest {
    duration_type: DurationType
    current_page: number;
    per_page: number;
}

export default function MangaHome() {
    const [newMangas, setNewMangas] = useState<MangaStolen[]>([]);
    const [spotlightMangas, setSpotlightMangas] = useState<MangaSpotlightStolen[]>([]);
    const [mangaDurationList, setMangaDurationList] = useState<MangaStolenDuration[]>([]);
    const [durationType, setDurationType] = useState<DurationType>(DurationType.WEEK);
    const { spinning, showSpin, hideSpin } = useSpinning();
    const [durationSpinning, setDurationSpinning] = useState(false);
    const navigate = useNavigate();
    const { isMobile } = useResponsive();
    const [openModalConfirm, setOpenModalConfirm] = useState(false);

    useEffect(() => {
        const isShowModal = localStorage.getItem('accept-warning-modal');
        if (!isShowModal || isShowModal !== 'true') {
            // Show modal after component mounts
            setOpenModalConfirm(true);
        }


    }, []);


    const handleOk = () => {
        setTimeout(() => {
            setOpenModalConfirm(false);
        }, 3000);
    };

    const handleCancel = () => {
        localStorage.setItem('accept-warning-modal', 'true')
        setOpenModalConfirm(false);
    };

    const segmentedOptions = [
        {
            label: "Tuần",
            value: DurationType.WEEK
        },
        {
            label: "Tháng",
            value: DurationType.MONTH
        },
        {
            label: "Mọi lúc",
            value: DurationType.ALL
        },
    ];


    useEffect(() => {
        (async () => {
            showSpin();
            await fetchMangas()
            hideSpin();
        })();
    }, []);


    useEffect(() => {
        (async () => {
            setMangaDurationList([]);
            setDurationSpinning(true);
            await fetchMangasDuration({ duration_type: durationType, current_page: 1, per_page: 24 })
            setDurationSpinning(false);
        })();
    }, [durationType]);


    const fetchMangas = async () => {
        try {
            const response = await api.get(`/cuutruyen/manga-home`);
            setNewMangas(response.data.data.new_chapter_mangas.slice(0, -1));
            setSpotlightMangas(response.data.data.spotlight_mangas);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Error fetching manga:', error);
        }
    };



    const fetchMangasDuration = async (request: MangaDurationRequest) => {
        try {
            const response = await api.post(`/cuutruyen/manga-duration`, request);
            setMangaDurationList(response.data.data);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Error fetching manga:', error);
        }
    };

    const onSegmentClicked = (selected: DurationType) => {
        setDurationType(selected)
    }


    return (
        <>
            {!spinning &&
                <Flex vertical style={{ padding: '16px' }}>
                    <div className='rounded shadow' style={{ padding: !isMobile ? '20px 250px' : '0', background: 'linear-gradient(to bottom, #ff7e5f, #feb47b)' }}>
                        <Carousel className='shadow' autoplay fade>
                            {spotlightMangas.map((manga) => (
                                <div key={manga.id} style={{ height: '150px' }}
                                    className='position-relative text-white rounded overflow-hidden'>
                                    <img
                                        className={isMobile ? 'rounded' : ''}
                                        src={manga.panorama_url}
                                        alt={manga.name}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            display: 'block',
                                        }}
                                    />

                                    {/* Gradient overlay */}
                                    <div
                                        className="position-absolute top-0 start-0 w-100 h-100"
                                        style={{
                                            background: `linear-gradient(to bottom, ${manga.panorama_dominant_color}, ${manga.panorama_dominant_color_2})`,
                                            opacity: '0.5',
                                            zIndex: 1,
                                            pointerEvents: 'none', // so clicks pass through to anything under
                                        }}
                                    ></div>
                                    <Flex justify='space-between' className='position-absolute bottom-0 start-0 w-100 p-4' style={{ zIndex: 2 }}>
                                        <Flex vertical style={{ maxWidth: isMobile ? 180 : 400 }}>
                                            <Title level={isMobile ? 5 : 2} style={{ color: 'white' }}>{manga.name}</Title>
                                            <Paragraph ellipsis style={{ color: 'white' }}>{manga.description}</Paragraph>
                                        </Flex>
                                        <Flex justify='flex-end' align='flex-end'>
                                            <Button style={{ maxWidth: isMobile ? 50 : 150, background: manga.panorama_dominant_color, color: 'white', borderColor: manga.panorama_dominant_color }}
                                                onClick={() => navigate(`/manga/${manga.id}`, { state: { manga } })}
                                            >
                                                {isMobile ? 'Xem' : 'Xem thông tin'}
                                            </Button>
                                        </Flex>
                                    </Flex>
                                </div>
                            ))}
                        </Carousel>
                    </div >

                    <Divider />

                    <Title level={2} style={{ color: 'white' }}>Truyện mới ăn cắp được</Title>
                    {!isMobile ? (<Row gutter={[16, 16]} style={{ overflow: 'auto' }}>
                        {
                            newMangas.map((manga) => (
                                <Col key={manga.id} xs={12} sm={8} md={6} lg={4} xl={3}>
                                    <Card
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => navigate(`/manga/${manga.id}`, { state: { manga } })}
                                        cover={
                                            <img src={manga.cover_url}
                                                style={{ width: '100%', height: '100%', objectFit: 'fill' }}
                                                className='shadow'>
                                            </img>
                                        }
                                        bodyStyle={{
                                            padding: 10, background: 'linear-gradient(to bottom, #ff7e5f, #feb47b)'
                                        }}
                                    >
                                        <div style={{ textAlign: 'center' }}>
                                            <Text
                                                style={{ maxWidth: 100 }}
                                                ellipsis={true}
                                            >
                                                {manga.name}
                                            </Text>
                                            <div style={{ fontSize: 12, color: '#888' }}>
                                                C. {manga.newest_chapter_number}
                                            </div>
                                        </div>
                                    </Card>
                                </Col>

                            ))
                        }
                    </Row>) : (
                        <Flex
                            wrap='nowrap'
                            gap={16}
                            style={{
                                maxWidth: 700,
                                overflowX: 'auto',
                                overflowY: 'hidden',
                                paddingBottom: '10px'
                            }}
                        >
                            {Array.from({ length: Math.ceil(newMangas.length / 4) }, (_, columnIndex) => (
                                <div
                                    key={columnIndex}
                                    style={{
                                        minWidth: '250px',
                                        flexShrink: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px'
                                    }}
                                >
                                    {newMangas
                                        .slice(columnIndex * 4, (columnIndex + 1) * 4)
                                        .map((manga, itemIndex) => (
                                            <div
                                                onClick={() => navigate(`/manga/${manga.id}`, { state: { manga } })}
                                                key={columnIndex * 4 + itemIndex}
                                                className='rounded shadow p-2'
                                                style={{
                                                    cursor: 'pointer',
                                                    height: '108px',
                                                    background: 'linear-gradient(to bottom, #ff7e5f, #feb47b)'
                                                }}
                                            >
                                                <div style={{ display: 'flex', gap: 10 }}>
                                                    <div style={{ width: '57px', flexShrink: 0 }}>
                                                        <img
                                                            src={manga.cover_url}
                                                            style={{
                                                                width: '57px',
                                                                height: '92px',
                                                                objectFit: 'cover'
                                                            }}
                                                            className='shadow rounded'
                                                            alt={manga.name}
                                                        />
                                                    </div>
                                                    <Flex vertical style={{ width: 200 }}>
                                                        <Tooltip title={manga.name}>
                                                            <div
                                                                style={{
                                                                    fontSize: 16,
                                                                    fontWeight: 600,
                                                                    display: '-webkit-box',
                                                                    WebkitLineClamp: 2,
                                                                    WebkitBoxOrient: 'vertical',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'normal'
                                                                }}
                                                            >
                                                                {manga.name}
                                                            </div>
                                                        </Tooltip>
                                                        <Text>C. {manga.newest_chapter_number}</Text>
                                                        <Text>{dayjs(manga.newest_chapter_created_at).fromNow()}</Text>
                                                    </Flex>
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            ))}
                        </Flex>
                    )}

                    <Divider />

                    <Row gutter={[16, 16]}>
                        <Col xl={18} lg={18} md={18} sm={24} xs={24}>
                            <Title level={2} style={{ color: 'white', margin: 0 }}>Truyện mới ăn cắp nổi bật</Title>
                        </Col>
                        <Col xl={6} lg={6} md={6} sm={24} xs={24}>
                            <Row gutter={[16, 16]} style={{ background: 'white' }} className='d-flex justify-content-center align-items-center shadow rounded-pill p-1'>
                                {segmentedOptions.map((item) => (
                                    <Col span={8}>
                                        <Button className='rounded-pill border-0' style={{ width: 96, background: item.value === durationType ? '#001529' : '', color: item.value === durationType ? 'white' : '' }} onClick={() => onSegmentClicked(item.value)}>{item.label}</Button>
                                    </Col>
                                ))}

                            </Row>
                        </Col>
                    </Row>

                    {!durationSpinning ?
                        (<Row gutter={[16, 16]}
                            style={{ height: 400, overflowX: 'hidden', overflowY: 'auto' }}
                            className='mt-3 mb-5'>
                            {mangaDurationList.map((manga, index) => (
                                <Col key={manga.id} xs={24} sm={12} md={8} xl={6} onClick={() => navigate(`/manga/${manga.id}`, { state: { manga } })}>
                                    <div className='rounded shadow p-2 h-full position-relative' style={{ cursor: 'pointer', background: 'linear-gradient(to bottom, #ff7e5f, #feb47b)' }}>
                                        <div className="position-absolute fw-bold"
                                            style={{ top: 0, right: '5px', fontSize: '30px', opacity: 0.2 }}>
                                            {(index + 1).toString().padStart(2, '0')}
                                        </div>

                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{ width: '20%', flexShrink: 0 }}>
                                                <img src={manga.cover_url}
                                                    style={{ width: '57px', height: '86px', objectFit: 'cover' }}
                                                    className='shadow rounded' />
                                            </div>
                                            <div style={{ width: '80%', paddingTop: 20, display: 'flex', alignItems: 'start', justifyContent: 'start', gap: 0, flexFlow: 'column' }}>
                                                <Title ellipsis level={5} style={{ width: 180 }} className='p-0'>{manga.name}</Title>
                                                <Text ellipsis italic>{formatShortNumber(durationType === DurationType.WEEK ? manga.views_count_week : durationType === DurationType.MONTH ? manga.views_count_month : manga.views_count)} lượt xem</Text>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            ))}
                        </Row>) :
                        (<Row gutter={[16, 16]}
                            style={{ height: 400, overflowX: 'hidden', overflowY: 'auto' }}
                            className='mt-3 mb-5'>
                            {Array.from({ length: 24 }).map((_, index) => (
                                <Col key={index} xs={24} sm={12} md={8} xl={6}>
                                    <div className='bg-white rounded shadow p-2 h-full position-relative' style={{ cursor: 'pointer' }}>
                                        <div className="position-absolute fw-bold"
                                            style={{ top: 0, right: '5px', fontSize: '30px', opacity: 0.2 }}>
                                            {(index + 1).toString().padStart(2, '0')}
                                        </div>

                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{ width: '20%', flexShrink: 0 }}>
                                                <Skeleton.Image active style={{ width: '57px', height: '86px' }} />
                                            </div>
                                            <div style={{ width: '80%', paddingTop: 20, display: 'flex', alignItems: 'start', justifyContent: 'start', gap: 10, flexFlow: 'column' }}>
                                                <Skeleton.Input active size='small' />
                                                <Skeleton.Input active size='small' />
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            ))}
                        </Row>)
                    }
                </Flex >}


            <Modal
                open={openModalConfirm}
                title="Trang web này đéo dành cho mạng di động"
                onOk={handleOk}
                onCancel={handleCancel}
                footer={[
                    <Button key="back" onClick={handleCancel}>
                        Trở lại
                    </Button>,
                    <Button
                        key="link"
                        href="https://truyenqqgo.com/"
                        target="_blank"
                        type="primary"
                        onClick={handleOk}
                    >
                        Cút đéo tiếp
                    </Button>,
                ]}
            >
                <Flex vertical>
                    <Title level={2}>
                        Cái loại không làm mà đòi có ăn thì ăn đb ăn cứt. Ý kiến cc
                    </Title>
                    <Title level={5}>
                        Truyện HD đéo load nhanh được, đéo đợi được thì cũng đéo tiếp ok 😏, máy cùi bắp thì cũng đéo load được đâu nên đừng trông mong cc gì ở đây 😏
                    </Title>
                </Flex>

            </Modal>
        </>
    );
}