import { useState, useEffect } from 'react'
import type { DetectionCollection } from '@/types/detection'

/**
 * Fetches a GeoJSON FeatureCollection from the Vite public directory.
 * Falls back gracefully when the file is not yet present (pre-inference).
 *
 * @param url - URL relative to the Vite public directory, e.g. '/data/whale_detections.geojson'
 */
export function useGeoJSON(url: string) {
  const [data, setData] = useState<DetectionCollection | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!url) return
    setLoading(true)
    setError(null)

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} — ${res.statusText}`)
        return res.json() as Promise<DetectionCollection>
      })
      .then((json) => {
        setData(json)
        setLoading(false)
      })
      .catch((err: Error) => {
        // GeoJSON not yet available — silently fall back to mock data
        setError(err.message)
        setLoading(false)
      })
  }, [url])

  return { data, loading, error }
}
