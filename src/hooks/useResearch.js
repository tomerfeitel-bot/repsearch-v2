import { useState, useCallback } from 'react'
import { api } from '../lib/api.js'

export function useResearch(toast) {
  const [featuredQuestions, setFeaturedQuestions] = useState([])
  const [findings, setFindings] = useState([])
  const [findingsLoading, setFindingsLoading] = useState(false)
  const [queryResult, setQueryResult] = useState(null)
  const [queryLoading, setQueryLoading] = useState(false)
  const [compareResult, setCompareResult] = useState(null)
  const [compareLoading, setCompareLoading] = useState(false)

  const loadFeaturedQuestions = useCallback(async () => {
    try {
      const data = await api.get('/research/featured-questions')
      setFeaturedQuestions(data.questions || [])
    } catch (err) {
      if (toast) toast(err.message || 'Failed to load questions', 'error')
    }
  }, [toast])

  const loadFindings = useCallback(async () => {
    setFindingsLoading(true)
    try {
      const data = await api.get('/research/findings')
      setFindings(data.findings || [])
    } catch (err) {
      if (toast) toast(err.message || 'Failed to load findings', 'error')
    } finally {
      setFindingsLoading(false)
    }
  }, [toast])

  const runQuery = useCallback(async (params) => {
    setQueryLoading(true)
    setQueryResult(null)
    try {
      const data = await api.post('/research/query', params)
      setQueryResult(data)
      return data
    } catch (err) {
      if (toast) toast(err.message || 'Query failed', 'error')
      return null
    } finally {
      setQueryLoading(false)
    }
  }, [toast])

  const compareCohorts = useCallback(async (params) => {
    setCompareLoading(true)
    setCompareResult(null)
    try {
      const data = await api.post('/research/compare-cohorts', params)
      setCompareResult(data)
      return data
    } catch (err) {
      if (toast) toast(err.message || 'Comparison failed', 'error')
      return null
    } finally {
      setCompareLoading(false)
    }
  }, [toast])

  const runFeaturedQuery = useCallback(async (question) => {
    if (question.type === 'compare') {
      return compareCohorts(question.query)
    }
    return runQuery(question.query)
  }, [runQuery, compareCohorts])

  return {
    featuredQuestions,
    loadFeaturedQuestions,
    findings,
    findingsLoading,
    loadFindings,
    queryResult,
    queryLoading,
    runQuery,
    compareResult,
    compareLoading,
    compareCohorts,
    runFeaturedQuery,
  }
}
