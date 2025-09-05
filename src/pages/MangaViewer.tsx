import api from '../api/axios';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import { Flex, Progress, Skeleton, Typography, type ProgressProps } from 'antd';
import NextPreviousChapter from '../components/NextPreviousChapter';
import type { ChapterItem, MangaData } from '../types';
import { toast } from 'react-toastify';
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import { generateUUIDKey } from '../utils/uniqueKeyUtils';
import { io, Socket } from 'socket.io-client';

const { Title, Text } = Typography;

interface DownloadMangaRequest {
    manga_id: string,
    chapter_id: string,
    process_id: string,
}

export default function MangaHome() {
    const socketRef = useRef<Socket | null>(null); // explicitly typed
    const { id, chapterId } = useParams();
    const [imageDatas, setImageDatas] = useState<{ name: string; key: string, url: string; loading: boolean }[]>([]);
    const [mangaData, setMangaData] = useState<MangaData>();
    const [listChapterInfo, setListChapterInfo] = useState<ChapterItem[]>([]);
    const [currentStatus, setCurrentStatus] = useState<{ status: string, progress: number }>();
    const [downloading, setDownloading] = useState(false);
    const [processId, setProcessId] = useState('');

    const twoColors: ProgressProps['strokeColor'] = {
        '0%': '#ff7e5f',
        '100%': '#feb47b',
    };

    useEffect(() => {
        if (!processId) return; // wait until processId is set

        // connect socket
        socketRef.current = io(import.meta.env.VITE_API_URL, {
            transports: ['websocket']
        });

        socketRef.current.on('connect', () => {
            // join the process room
            socketRef.current?.emit('joinProcess', { processId });
        });

        socketRef.current.on('notify', (msg) => {
            toast.info(msg?.notify ?? '')
        });


        socketRef.current.on('statusWithProgress', (data) => {
            setCurrentStatus(data)
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [processId]); // run when processId changes


    const fetchChapterInfos = async (id: string) => {
        try {
            const response = await api.get(`/cuutruyen/chapter-info/${id}`);
            setListChapterInfo(response.data);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Error fetching manga:', error);
        }
    };

    const navigate = useNavigate();

    useEffect(() => {
        if (id && chapterId) {
            (async () => {
                setImageDatas([]);
                setDownloading(true);

                const newProcessId = generateUUIDKey(10);
                setProcessId(newProcessId); // this will trigger socket connection + join

                await Promise.all([
                    fetchMangaPage({
                        manga_id: id,
                        chapter_id: chapterId,
                        process_id: newProcessId, // match what socket joined
                    }),
                    fetchChapterInfos(id)
                ]);

                setDownloading(false);
            })();
        }
    }, [id, chapterId]);


    const fetchMangaPage = async (request: DownloadMangaRequest) => {
        try {
            const response = await api.post(`/cuutruyen/download-manga`, request);

            const images: string[] = response.data?.images ?? []; // fallback to empty array
            const uniqueKey = generateUUIDKey(10);

            setImageDatas(images.map((x: string, index: number) => ({
                name: x,
                key: `${uniqueKey}_${index}`,
                url: `${import.meta.env.VITE_API_URL}/static/${x}?v=${uniqueKey ?? Date.now()}`,
                loading: true
            })));

            setMangaData(response.data);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            console.error('Error fetching manga:', error);
        }
    }

    const handlePrevious = () => {
        if (mangaData?.previous_chapter_id) {
            setCurrentStatus({ status: '', progress: 0 });
            navigate(`/manga/${id}/${mangaData?.previous_chapter_id}`)
        }
        else {
            toast.error('Có cốn lài còn chap ấy .. ')
        }
    }

    const handleNext = () => {
        if (mangaData?.next_chapter_id) {
            setCurrentStatus({ status: '', progress: 0 });
            navigate(`/manga/${id}/${mangaData?.next_chapter_id}`)
        }
        else {
            toast.error('Có cốn lài còn chap ấy .. ')
        }
    }

    const handleChapterClick = (chapterId: number) => {
        if (chapterId) {
            navigate(`/manga/${id}/${chapterId}`)
        }
    }

    return (
        <>
            {downloading ? (<>
                <style>
                    {`
                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    .fade-in {
                        animation: fadeIn 0.3s ease-in-out;
                    }
                `}
                </style>

                <div
                    className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center"
                    style={{
                        backgroundColor: '#111827',
                        zIndex: 1000,
                        color: '#feb079',
                        animation: 'fadeIn 0.3s ease-in-out',
                    }}
                >
                    <Flex
                        vertical
                        align="center"
                        gap={12}
                        className="shadow rounded p-4"
                        style={{ background: '#1f2937' }}
                    >
                        {/* Progress bar */}
                        <Progress type="circle" percent={currentStatus?.progress} strokeColor={twoColors} size={90} format={(percent) => (
                            <span style={{ color: "#feb079", fontWeight: "bold", fontSize: 18 }}>
                                {percent}%
                            </span>
                        )} />

                        {/* Status message */}
                        <Text style={{ color: '#feb079', fontSize: 16 }}>
                            {currentStatus?.status ?? 'Đang xử lý...'}
                        </Text>
                    </Flex>
                </div>
            </>) : (<Flex vertical align='center' justify='flex-start' className='mb-3'>
                <Flex className='p-1 m-2 rounded' justify='center' align='center' style={{ background: '#212f4d' }} >
                    <Title level={4} className='m-2 text-white d-flex text-center'>
                        {`Chapter ${mangaData?.number} - ${mangaData?.name && mangaData?.name !== "" ? mangaData?.name : "Không có tiêu đề"}`}
                    </Title>
                </Flex>

                <PhotoProvider
                    speed={() => 300}
                    maskOpacity={0.8}
                    loop={false}
                    toolbarRender={() => null} // hide the top toolbar
                >
                    <div className='rounded' style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 8 }}>
                        {
                            imageDatas.map((image, idx) => (
                                <PhotoView key={image.key} src={image.url}>
                                    <div
                                        style={{
                                            position: 'relative',
                                            width: '100%',
                                            maxWidth: '900px',
                                            margin: '0 auto 24px', // centers horizontally
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center'
                                        }}
                                    >
                                        <Flex justify='center' align='center' style={{ width: '100%', maxWidth: 900, aspectRatio: image.loading ? '3/4' : '', position: 'relative' }}>
                                            {image.loading && (
                                                <Skeleton.Image
                                                    active
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        borderRadius: 8,
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        zIndex: 1
                                                    }}
                                                />
                                            )}
                                            <LazyLoadImage
                                                crossOrigin="anonymous"
                                                key={image.key}
                                                src={image.url}
                                                alt={image.name}
                                                effect="blur"
                                                afterLoad={() => {
                                                    setImageDatas(prev =>
                                                        prev.map((img, i) => (i === idx ? { ...img, loading: false } : img))
                                                    );
                                                }}
                                                style={{
                                                    width: '100%',
                                                    height: 'auto',
                                                    borderRadius: 8,
                                                    display: 'block',
                                                }}
                                            />
                                        </Flex>
                                    </div>

                                </PhotoView>
                            ))
                        }

                    </div >
                </PhotoProvider >

                <NextPreviousChapter key={mangaData?.id}
                    listChapters={listChapterInfo}
                    currentManga={mangaData}
                    onNextClick={handleNext}
                    onPreviousClick={handlePrevious}
                    onChapterClick={handleChapterClick} />
            </Flex >)
            }
        </>
    )
}