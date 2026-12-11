export const SWIPER_PROGRESS_MIN = 0.2

export function mapSwiperProgress(raw: number) {
    return SWIPER_PROGRESS_MIN + raw * (1 - SWIPER_PROGRESS_MIN)
}
