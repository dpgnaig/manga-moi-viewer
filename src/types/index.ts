export interface MangaStolen {
    id: number;
    name: string;
    author_name: string;
    cover_url: string;
    cover_mobile_url: string;
    newest_chapter_number: string;
    newest_chapter_id: number;
    newest_chapter_created_at: string;
}

export interface MangaSpotlightStolen {
    id: number;
    name: string;
    description: string;
    panorama_dominant_color?: string;
    panorama_dominant_color_2?: string;
    panorama_mobile_url: string;
    panorama_url: string;
}

export interface MangaStolenDuration {
    id: number;
    name: string;
    author_name: string;
    cover_url: string;
    cover_mobile_url: string;
    newest_chapter_number: string;
    newest_chapter_id: number;
    newest_chapter_created_at: string;
    views_count: number;
    views_count_week: number;
    views_count_month: number;
}

export interface MangaSelectOption {
    value: number;
    label: string
}



export interface MangaTag {
    name: string;
    slug: string;
    tagging_count: number;
}

export interface MangaTeam {
    id: number;
    slug: string;
    name: string;
    description: string;
    is_ads: boolean;
    facebook_address: string | null;
    avatar_url: string | null;
    created_at: string;
    main_page_blocks: string | null;
    translations_count: number;
}

export interface MangaTitle {
    id: number;
    name: string;
    primary: boolean;
}

export interface MangaAuthor {
    name: string;
}

export interface MangaInfo {
    author: MangaAuthor;
    chapters_count: number;
    cover_mobile_url: string;
    cover_url: string;
    created_at: string;
    description: string;
    full_description: string;
    id: number;
    is_ads: boolean;
    is_following: boolean;
    is_view: boolean;
    is_region_limited: boolean;
    name: string;
    newest_chapter_created_at: string;
    newest_chapter_id: number;
    newest_chapter_number: string;
    official_url: string;
    panorama_dominant_color: string;
    panorama_dominant_color_2: string;
    panorama_mobile_url: string;
    panorama_url: string;
    tags: MangaTag[];
    team: MangaTeam;
    titles: MangaTitle[];
    updated_at: string;
    views_count: number;
}


export interface ChapterItem {
    id: number;
    process_id: string | null;
    order: number;
    number: string;
    name: string;
    views_count: number;
    comments_count: number;
    status: string;
    created_at: string;
    updated_at: string;
    stream_data: StreamData

}

export interface PaginationMeta {
    current_page: number;
    limit: number;
    offset: number;
    total_items: number;
    total_pages: number;
}


export interface MangaData {
    id: number;
    images: string[];
    name: string;
    manga: MangaInfo;
    next_chapter_id: number;
    next_chapter_name: string;
    next_chapter_number: string;
    number: string;
    order: number;
    previous_chapter_id: number | null;
    previous_chapter_name: string | null;
    previous_chapter_number: string | null;
    slug: string;
    status: string;
    status_failed: number;
    total_processed: number;
}

export interface MangaInfo {
    cover_mobile_url: string;
    cover_url: string;
    description: string;
    direction: 'rtl' | 'ltr';
    id: number;
    is_nsfw: boolean;
    is_region_limited: boolean;
    marginless: boolean;
    name: string;
    panorama_mobile_url: string;
    panorama_url: string;
    object: string;
}

export interface StreamData {
    status: string,
    progress: number;
}

export interface SavedManga {
    id: string,
    chapterId: number
}



