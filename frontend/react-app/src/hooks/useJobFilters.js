import { useSearchParams } from 'react-router-dom'

const defaultFilters = {
  search: '',
  employment: '',
  experience: '',
  workplace: '',
  location: '',
  salary: ''
}

const filterKeys = Object.keys(defaultFilters)

function readFilters(searchParams) {
  const filters = {}

  filterKeys.forEach(key => {
    filters[key] = searchParams.get(key) || ''
  })

  return filters
}

/**
 * Reads job filters and sort order from the current URL and keeps updates there.
 *
 * @returns {{
 *   filters: typeof defaultFilters,
 *   setFilters: (updater: typeof defaultFilters | ((filters: typeof defaultFilters) => typeof defaultFilters)) => void,
 *   sortBy: string,
 *   setSortBy: (value: string) => void,
 *   resetFilters: () => void
 * }}
 */
export default function useJobFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = readFilters(searchParams)
  const sortBy = searchParams.get('sort') || 'recent'

  function setFilters(updater) {
    setSearchParams(previousParams => {
      const currentFilters = readFilters(previousParams)

      const nextFilters =
        typeof updater === 'function'
          ? updater(currentFilters)
          : updater

      const nextParams = new URLSearchParams(previousParams)

      filterKeys.forEach(key => {
        if (nextFilters[key]) {
          nextParams.set(key, nextFilters[key])
        } else {
          nextParams.delete(key)
        }
      })

      return nextParams
    }, { replace: true })
  }

  function setSortBy(value) {
    setSearchParams(previousParams => {
      const nextParams = new URLSearchParams(previousParams)

      if (value === 'recent') {
        nextParams.delete('sort')
      } else {
        nextParams.set('sort', value)
      }

      return nextParams
    }, { replace: true })
  }

  function resetFilters() {
    setSearchParams(previousParams => {
      const nextParams = new URLSearchParams(previousParams)

      filterKeys.forEach(key => nextParams.delete(key))
      nextParams.delete('sort')

      return nextParams
    }, { replace: true })
  }

  return {
    filters,
    setFilters,
    sortBy,
    setSortBy,
    resetFilters
  }
}
