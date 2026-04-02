import { useEffect, useState } from 'react'

const DEFAULT_PADDING_PX = 16
const ALPHA_THRESHOLD = 8

function createCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, width)
  canvas.height = Math.max(1, height)
  return canvas
}

function getTrimBounds(imageData, width, height) {
  let top = height
  let left = width
  let right = -1
  let bottom = -1

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alphaIndex = (y * width + x) * 4 + 3
      if (imageData.data[alphaIndex] <= ALPHA_THRESHOLD) continue

      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      if (y > bottom) bottom = y
    }
  }

  if (right < left || bottom < top) {
    return null
  }

  return {
    left,
    top,
    width: right - left + 1,
    height: bottom - top + 1,
  }
}

export default function useTrimmedCarImage(src, paddingPx = DEFAULT_PADDING_PX) {
  const [optimizedSrc, setOptimizedSrc] = useState(src)

  useEffect(() => {
    let isMounted = true
    let objectUrl = null

    const image = new Image()
    image.decoding = 'async'
    image.crossOrigin = 'anonymous'

    image.onload = () => {
      if (!isMounted) return

      const sourceCanvas = createCanvas(image.naturalWidth, image.naturalHeight)
      const sourceContext = sourceCanvas.getContext('2d', { willReadFrequently: true })

      if (!sourceContext) {
        setOptimizedSrc(src)
        return
      }

      sourceContext.drawImage(image, 0, 0)

      try {
        const imageData = sourceContext.getImageData(0, 0, image.naturalWidth, image.naturalHeight)
        const bounds = getTrimBounds(imageData, image.naturalWidth, image.naturalHeight)

        if (!bounds) {
          setOptimizedSrc(src)
          return
        }

        const trimCanvas = createCanvas(bounds.width + paddingPx * 2, bounds.height + paddingPx * 2)
        const trimContext = trimCanvas.getContext('2d')

        if (!trimContext) {
          setOptimizedSrc(src)
          return
        }

        trimContext.clearRect(0, 0, trimCanvas.width, trimCanvas.height)
        trimContext.drawImage(
          sourceCanvas,
          bounds.left,
          bounds.top,
          bounds.width,
          bounds.height,
          paddingPx,
          paddingPx,
          bounds.width,
          bounds.height,
        )

        trimCanvas.toBlob((blob) => {
          if (!isMounted) return

          if (!blob) {
            setOptimizedSrc(src)
            return
          }

          objectUrl = URL.createObjectURL(blob)
          setOptimizedSrc(objectUrl)
        }, 'image/png')
      } catch {
        setOptimizedSrc(src)
      }
    }

    image.onerror = () => {
      if (isMounted) setOptimizedSrc(src)
    }

    image.src = src

    return () => {
      isMounted = false

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [paddingPx, src])

  return { optimizedSrc }
}