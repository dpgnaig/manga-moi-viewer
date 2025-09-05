import { Card, Col, Flex, Row, Typography } from 'antd';
import { useMediaQuery } from 'react-responsive';
import { useNavigate, useParams } from 'react-router-dom';
import { useCallback, useMemo } from 'react';
import type { ChapterItem, } from '../types';
import { FixedSizeList as List, type ListChildComponentProps } from 'react-window';
import { formatShortNumber } from '../utils/numberUtils';

const { Title, Text } = Typography;

interface ChapterListProps {
    dataSource: ChapterItem[];
}

const ChapterList: React.FC<ChapterListProps> = ({ dataSource }) => {
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const { id } = useParams();

    const navigate = useNavigate();
    // Memoize the row renderer to prevent recreating on every render
    const RowRenderer = useCallback(({ index, style }: ListChildComponentProps) => {
        const chapter = dataSource[index];

        const handleNavigate = () => {
            if (chapter) {
                navigate(`/manga/${id}/${chapter.id}`)
            }
        }

        // Add safety check
        if (!chapter) {
            return <div style={style} />;
        }

        return (
            <div style={style}>
                <Card
                    hoverable
                    onClick={handleNavigate}
                    bodyStyle={{ padding: 15, background: 'linear-gradient(to left, #ff7e5f, #feb47b)', borderRadius: 8 }}
                    style={{ margin: 0 }}
                >
                    <Row gutter={[16, 16]}>
                        <Col xs={6} lg={3} xl={3} className='d-flex justify-content-center align-items-center'>
                            <Title ellipsis className='mb-0' level={5}>
                                {isMobile ? 'C.' : 'Chương'} {chapter.number}
                            </Title>
                        </Col>
                        <Col xs={18} lg={21} xl={21}>
                            <Flex vertical justify='center' align='flex-start'>
                                <Text
                                    ellipsis
                                    className='text-start'
                                    italic={!chapter.name}
                                    style={{ color: chapter.name ? 'black' : 'gray', width: isMobile ? 200 : 500 }}
                                >
                                    {chapter.name && chapter.name !== "" ? chapter.name : "Không có tiêu đề"}
                                </Text>
                                <Text className='d-flex justify-content-start align-items-center' strong>
                                    {formatShortNumber(chapter.views_count)} lượt xem
                                </Text>
                            </Flex>
                        </Col>
                    </Row>
                </Card>
            </div>
        );
    }, [dataSource, isMobile, navigate]);

    // Memoize the list to prevent unnecessary re-renders
    const virtualList = useMemo(() => (
        <List
            height={600}
            itemCount={dataSource.length}
            itemSize={85} // Increased to accommodate the actual card height
            width="100%"
            overscanCount={5} // Pre-render 5 items above and below visible area
        >
            {RowRenderer}
        </List>
    ), [dataSource.length, RowRenderer]);

    return virtualList;
};

export default ChapterList;