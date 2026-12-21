'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import styles from './HeroPrivate.module.scss'

interface PrivateHeroParallaxProps {
    src: string
    alt: string
}

export default function PrivateHeroParallax({ src, alt }: PrivateHeroParallaxProps) {
    const mediaRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: mediaRef,
        offset: ['start end', 'end start']
    })
    const y = useTransform(scrollYProgress, [0, 1], [-128, 128])
    const shouldReduceMotion = useReducedMotion()

    return (
        <div ref={mediaRef} className={styles.media}>
            <motion.div className={styles.parallaxLayer} style={{ y: shouldReduceMotion ? 0 : y }}>
                <Image
                    src={src}
                    alt={alt}
                    fill
                    priority
                    sizes="100vw"
                    className={styles.image}
                />
            </motion.div>
        </div>
    )
}