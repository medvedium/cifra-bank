import path from 'path'
import type { NextConfig } from 'next'

const projectDir = __dirname
const srcDir = path.join(projectDir, 'src')
const stylesDir = path.join(srcDir, 'styles')
const isStaticExport = process.env.STATIC_EXPORT === '1'

const nextConfig: NextConfig = {
    trailingSlash: true,
    ...(isStaticExport
        ? {
              output: 'export' as const,
              images: {
                  unoptimized: true
              }
          }
        : {}),
    sassOptions: {
        loadPaths: [stylesDir]
    },
    turbopack: {
        root: projectDir,
        resolveAlias: {
            '@': './src',
            '@/*': './src/*'
        }
    },
    webpack: (config) => {
        config.resolve.alias = {
            ...config.resolve.alias,
            '@': srcDir
        }
        return config
    }
}

export default nextConfig
