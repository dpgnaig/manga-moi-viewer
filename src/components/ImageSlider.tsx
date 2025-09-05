import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { Empty } from "antd";
import type { MangaSpotlightStolen } from '../types';
import { useMediaQuery } from 'react-responsive';

interface ImageSliderProps {
    spotlightMangas: MangaSpotlightStolen[];
}

const ImageCard: React.FC<ImageSliderProps> = ({ spotlightMangas }) => {
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const [currentIndex, setCurrentIndex] = useState<number>(0);
    const [isAutoPlay, setIsAutoPlay] = useState<boolean>(true);
    const [imageLoaded, setImageLoaded] = useState<boolean>(false);
    const [sliderHeight, setSliderHeight] = useState('600px');

    useEffect(() => {
        if (!isAutoPlay || spotlightMangas.length === 0) return;
        const interval = setInterval(() => {
            setCurrentIndex(prev => (prev === spotlightMangas.length - 1 ? 0 : prev + 1));
        }, 4000);
        return () => clearInterval(interval);
    }, [isAutoPlay, spotlightMangas]);

    useEffect(() => {
        setSliderHeight(isMobile ? '300px' : '600px')
    }, [])

    const goToPrevious = () => {
        setCurrentIndex(currentIndex === 0 ? spotlightMangas.length - 1 : currentIndex - 1);
        setImageLoaded(false);
    };

    const goToNext = () => {
        setCurrentIndex(currentIndex === spotlightMangas.length - 1 ? 0 : currentIndex + 1);
        setImageLoaded(false);
    };

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
        setImageLoaded(false);
    };

    const toggleAutoPlay = () => setIsAutoPlay(prev => !prev);

    const currentManga = spotlightMangas[currentIndex];

    if (spotlightMangas.length === 0) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;

    return (
        <div className="position-relative w-100 rounded shadow overflow-hidden" style={{ height: sliderHeight }}>


            {/* Background Placeholder */}
            <div
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{ backgroundColor: currentManga.panorama_dominant_color || '#1a1a1a' }}
            />

            {/* Image */}
            <img
                src={currentManga.panorama_url}
                alt={currentManga.name}
                className={`position-absolute top-0 start-0 w-100 h-100 object-fit-cover transition-opacity ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setImageLoaded(true)}
                loading="lazy"
            />

            {/* Overlay */}
            <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)' }} />

            {/* Text Content */}
            <div className="position-absolute bottom-0 start-0 end-0 p-3 text-white">
                <h2 className="h4 fw-bold">{currentManga.name}</h2>
                <p className="small">{currentManga.description}</p>
            </div>

            {/* Controls */}
            <button
                className="btn btn-dark position-absolute top-50 start-0 translate-middle-y ms-2"
                onClick={goToPrevious}
                aria-label="Previous"
            >
                <ChevronLeft size={20} />
            </button>

            <button
                className="btn btn-dark position-absolute top-50 end-0 translate-middle-y me-2"
                onClick={goToNext}
                aria-label="Next"
            >
                <ChevronRight size={20} />
            </button>

            <button
                className="btn btn-dark position-absolute top-0 end-0 m-2"
                onClick={toggleAutoPlay}
                aria-label={isAutoPlay ? "Pause" : "Play"}
            >
                {isAutoPlay ? <Pause size={18} /> : <Play size={18} />}
            </button>

            {/* Indicators */}
            <div className="position-absolute bottom-0 start-50 translate-middle-x d-flex gap-2 mb-2">
                {spotlightMangas.map((_, index) => (
                    <button
                        key={index}
                        className={`btn btn-sm rounded-circle p-0 border ${currentIndex === index ? 'bg-white' : 'bg-white opacity-50'}`}
                        style={{ width: '10px', height: '10px' }}
                        onClick={() => goToSlide(index)}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>

            {/* Spinner */}
            {!imageLoaded && (
                <div className="position-absolute top-50 start-50 translate-middle">
                    <div className="spinner-border text-light" role="status" style={{ width: '2rem', height: '2rem' }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            )}

            {/* Slide Counter */}
            <div className="position-absolute top-0 start-0 bg-dark bg-opacity-50 text-white px-3 py-1 m-2 rounded-pill small">
                {currentIndex + 1} / {spotlightMangas.length}
            </div>
        </div>
    );
};

export default ImageCard;