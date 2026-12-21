import type { HTMLAttributes } from 'react'
import styles from './HeroPrivate.module.scss'
import { PrivateButton } from '@/components/ui/private'
import { ArrowRightLongIcon } from '@/components/ui/Icons'
import type { PrivateHero } from '@/lib/content/types'
import PrivateHeroParallax from './PrivateHeroParallax'

interface HeroPrivateProps extends HTMLAttributes<HTMLElement> {
    heroItem: PrivateHero
}

export default function HeroPrivate({ heroItem, className, ...rest }: HeroPrivateProps) {
    const cta = heroItem.cta[0]

    return (
        <section
            className={[styles.hero, className].filter(Boolean).join(' ')}
            {...rest}
        >
            <PrivateHeroParallax src={heroItem.image.desktop.src} alt={heroItem.image.alt} />

            <div className={`container ${styles.inner}`}>
                <div className={styles.copy}>
                    <h1
                        className={styles.title}
                        dangerouslySetInnerHTML={{ __html: heroItem.title }}
                    />
                    <p className={`text-t1 ${styles.description}`}>{heroItem.description}</p>
                </div>

                {cta ? (
                    <div className={styles.actions}>
                        <PrivateButton
                            href={cta.href}
                            className={styles.button}
                            variant={cta.variant ?? 'glass'}
                        >
                            {cta.label}
                            <ArrowRightLongIcon />
                        </PrivateButton>
                    </div>
                ) : null}
            </div>
        </section>
    )
}
