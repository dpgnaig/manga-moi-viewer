import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import type { ChapterItem, MangaInfo, MangaTag } from '../types';
import { useMediaQuery } from 'react-responsive';
import { Card, Col, Typography, Image, Row, Flex, Space, Badge, Button, Drawer, Progress } from 'antd';
import { DownloadOutlined, SyncOutlined, UndoOutlined } from '@ant-design/icons';
import { useSpinning } from '../hooks/SpinningContext';
import ChapterList from '../components/ChapterList';
import api from '../api/axios';
import { io, type Socket } from 'socket.io-client';


const { Title, Text } = Typography;

export default function MangaDetail() {
    const socketRef = useRef<Socket | null>(null); // explicitly typed
    const { id } = useParams();
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const [mangaInfo, setMangaInfo] = useState<MangaInfo>();
    const [firstChapter, setFirstChapter] = useState<ChapterItem>();
    const [isContinueReading, setIsContinueReading] = useState(false);
    const [previousChapterId, setPreviousChapterId] = useState<number>();
    const [listChapterInfo, setListChapterInfo] = useState<ChapterItem[]>([]);
    const { spinning, showSpin, hideSpin } = useSpinning();
    const [authorName, setAuthorName] = useState('');
    const [openDrawer, setOpenDrawer] = useState(false);
    const navigate = useNavigate();
    const [processIds, setProcessIds] = useState<string[]>([]);
    const [notify, setNotify] = useState<{ processId: string, notify: string }>();
    const [progress, setProcess] = useState<{ processId: string, status: string, progress: number }>();


    useEffect(() => {
        if (processIds.length === 0) return; // wait until processId is set
        // connect socket
        socketRef.current = io(import.meta.env.VITE_API_URL, {
            transports: ['websocket']
        });

        socketRef.current.on('connect', () => {
            // join the process room
            socketRef.current?.emit('joinProcess', { processIds });
        });

        socketRef.current.on('notify', (data) => {
            setNotify(data)
        });

        socketRef.current.on('statusWithProgress', (data) => {
            setProcess(data);
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [processIds]); // run when processId changes

    useEffect(() => {
        if (previousChapterId && listChapterInfo.length > 0) {
            const index = listChapterInfo.findIndex(
                (chapter: ChapterItem) => chapter.id === previousChapterId
            );

            if (index > 0) {
                const readedChapterAbove = listChapterInfo[index - 1];
                setFirstChapter(readedChapterAbove);
            }
        } else {
            const firstChapter = listChapterInfo.at(-1);
            setFirstChapter(firstChapter);
        }

    }, [previousChapterId, listChapterInfo]);

    const fetchMangaImages = async (id: string) => {
        try {
            const response = await api.get(`/cuutruyen/manga-info/${id}`);
            setMangaInfo(response.data.data)
            if (response.data.state && response.data.state.chapterReadedId) {
                const chapterReadedId = response.data.state.chapterReadedId;
                setPreviousChapterId(chapterReadedId);
                setIsContinueReading(true);
            } else {
                setIsContinueReading(false);
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Error fetching manga:', error);
        }
    };

    const fetchChapterInfos = async (id: string) => {
        try {
            const response = await api.get(`/cuutruyen/chapter-info/${id}`);
            setListChapterInfo(response.data);
            setProcessIds(response.data.filter((x: ChapterItem) => x.process_id)
                .map((x: ChapterItem) => x.process_id))
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Error fetching manga:', error);
        }
    };


    useEffect(() => {
        if (id) {
            (async () => {
                showSpin();
                await Promise.all([fetchMangaImages(id), fetchChapterInfos(id)]);
                hideSpin();
            })()
        }

    }, [id]);

    useEffect(() => {
        if (mangaInfo?.author?.name) {
            setAuthorName(mangaInfo.author.name);
        }
    }, [mangaInfo]);

    const handleReadFromStart = () => {
        if (firstChapter?.id) {
            navigate(`/manga/${id}/${firstChapter?.id}`)
        }
    }

    const handleSavedManga = async () => {
        if (processIds.length === 0) {
            const tempList = [...listChapterInfo];
            tempList.sort((a, b) => a.order - b.order);
            const listMangas = [...tempList.map(x => {
                return {
                    chapterId: Number(x.id),
                }
            })];
            const res = await api.post('/saved-mangamoi/upsert', {
                mangaId: Number(id),
                chapterIds: listMangas
            })

            setProcessIds(res.data);
        }

        setOpenDrawer(true);
    }

    const handleResetToReadFromFirstChapter = async () => {
        setPreviousChapterId(undefined);
        await api.delete(`/states/deleted/${id}`);
    }

    return (
        <>
            {!spinning &&
                <Flex justify="center" align="center" style={{ padding: isMobile ? '20px' : '40px 0 40px 0' }} vertical gap={10}>
                    <Card
                        style={{
                            width: isMobile ? '100%' : '80%', background: 'linear-gradient(to bottom, #ff7e5f, #feb47b)'
                        }}
                        className='shadow'
                        cover={
                            <img
                                src={isMobile ? mangaInfo?.panorama_mobile_url : mangaInfo?.panorama_url}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                        }
                    >
                        <Row gutter={[0, 16]} style={{ marginTop: '-85px' }}>
                            <Col xs={24} sm={24} md={24} xl={7}>
                                <Flex justify='center' align='center'>
                                    <Image
                                        className='shadow'
                                        src={isMobile ? mangaInfo?.cover_mobile_url : mangaInfo?.cover_url}
                                        style={{ borderRadius: 8, width: '100%' }}
                                        preview={false}
                                    />
                                </Flex>
                            </Col>
                            <Col xs={24} sm={24} md={24} xl={17}>
                                <Flex justify={isMobile ? 'center' : 'flex-start'} align={isMobile ? 'center' : 'flex-start'} vertical>
                                    <Title className='m-0' style={{ color: 'gray' }} level={5}>{authorName}</Title>
                                    <Title className='m-0' style={{ color: isMobile ? 'gray' : 'black' }} level={3}>{mangaInfo?.name}</Title>
                                    <Space wrap size={20} className={!isMobile ? 'mt-4' : 'mt-3'} align={isMobile ? 'center' : 'start'}>
                                        {mangaInfo?.tags.map((item: MangaTag) => (
                                            <Badge key={item?.name} count={item.tagging_count} overflowCount={999}>
                                                <div className="rounded-pill shadow" style={{ background: '#d1d5db', padding: 8, fontWeight: 600, color: '#6b7280' }}>
                                                    {item.name}
                                                </div>
                                            </Badge>
                                        ))}
                                    </Space>
                                    <div className={!isMobile ? 'mt-4' : 'mt-3'} dangerouslySetInnerHTML={{ __html: mangaInfo?.full_description ?? '' }}></div>
                                    <Flex gap={10} className='w-100' vertical={isMobile} justify={!isMobile ? 'space-between' : 'center'} align='enter'>
                                        <Flex vertical={!isMobile} gap={10} justify={isMobile ? 'center' : ''}>
                                            <Text className='m-0 justify-content-start fw-bold text-nowrap'>Trang chính thức</Text>
                                            <a href={mangaInfo?.official_url}>Ấn mẹ mày vào đây</a>
                                        </Flex>
                                        <Flex gap={5}>
                                            <Button color="purple" variant="solid" style={{ width: isMobile ? '100%' : 200, background: !firstChapter ? 'white' : '' }} onClick={handleReadFromStart} disabled={!firstChapter}>{firstChapter?.order === 0 ? 'ĐỌC TỪ ĐẦU' : firstChapter ? `ĐỌC TIẾP TỪ C. ${firstChapter?.number}` : 'CHƯA CÓ CHAP MỚI'}</Button>
                                            {isContinueReading && <Button color="purple" variant="solid" style={{ width: 33 }} onClick={handleResetToReadFromFirstChapter}>
                                                <UndoOutlined />
                                            </Button>}

                                            <Button color="purple" variant="solid" style={{ width: 33 }} onClick={handleSavedManga}>
                                                {processIds.length > 0 ? <SyncOutlined spin /> : <DownloadOutlined />}
                                            </Button>
                                        </Flex>

                                    </Flex>
                                </Flex>
                            </Col>
                        </Row>
                    </Card >
                    <Card style={{ width: isMobile ? '100%' : '80%', background: '#6d5353ff' }} className='shadow' bodyStyle={{ padding: 5 }}>
                        <ChapterList dataSource={listChapterInfo} />
                    </Card>
                    <Drawer
                        title="Test download"
                        closable={{ 'aria-label': 'Close Button' }}
                        onClose={() => setOpenDrawer(false)}
                        open={openDrawer}
                        zIndex={1001}
                    >
                        {processIds.map((item) =>
                            item === progress?.processId ? (
                                <Flex vertical>
                                    {item === notify?.processId ? <Text>{notify.notify}</Text> : null}
                                    <Progress key={item} percent={progress?.progress} />
                                    <Text>{progress.status}</Text>
                                </Flex>

                            ) : null
                        )}
                    </Drawer>
                </Flex >
            }
        </>
    );
}
