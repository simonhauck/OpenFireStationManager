import { paginateData, useTablePagination } from "@astryxdesign/core/Table"
import { useMemo, useState } from "react"

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const DEFAULT_PAGE_SIZE = 25

/**
 * Pages through rows the client already holds. The page belongs to a
 * `filterKey`; another filter starts on page 1 again.
 */
export function useClientPagination<T extends Record<string, unknown>>(
  data: T[],
  filterKey = "",
) {
  const [pageOfFilter, setPageOfFilter] = useState({ filterKey, page: 1 })
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const page = pageOfFilter.filterKey === filterKey ? pageOfFilter.page : 1
  const setPage = (newPage: number) =>
    setPageOfFilter({ filterKey, page: newPage })

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageData = useMemo(
    () => paginateData(data, currentPage, pageSize),
    [data, currentPage, pageSize],
  )

  const paginationPlugin = useTablePagination<T>({
    page: currentPage,
    onPageChange: setPage,
    totalItems: data.length,
    pageSize,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    onPageSizeChange: (newPageSize) => {
      setPageSize(newPageSize)
      setPage(1)
    },
  })

  return {
    page: currentPage,
    totalPages,
    setPage,
    pageData,
    paginationPlugin,
    rowIndexStart: (currentPage - 1) * pageSize + 1,
    rowCount: data.length,
  }
}
