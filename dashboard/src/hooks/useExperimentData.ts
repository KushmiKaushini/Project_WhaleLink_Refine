import { useState, useEffect } from 'react'
import Papa from 'papaparse'
import type { MetricRow } from '@/types/experiment'

/**
 * Fetches and parses a YOLOv8 results.csv file via Papa Parse.
 * Falls back gracefully if the file is not yet available (pre-training).
 *
 * @param csvPath - URL relative to the Vite public directory, e.g. '/data/experiments/exp01_results.csv'
 */
export function useExperimentData(csvPath: string) {
  const [rows, setRows] = useState<MetricRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!csvPath) return
    setLoading(true)
    setError(null)

    Papa.parse<MetricRow>(csvPath, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (result) => {
        setRows(result.data)
        setLoading(false)
      },
      error: (err) => {
        // CSV not yet available — silently fall back to mock data
        setError(err.message)
        setLoading(false)
      },
    })
  }, [csvPath])

  return { rows, loading, error }
}
