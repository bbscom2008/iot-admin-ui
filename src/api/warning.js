import request from '@/utils/request'

export function getWarningList(params) {
  return request({
    url: '/deviceWarning/list',
    method: 'get',
    params
  })
}

export function getWarningDetail(id) {
  return request({
    url: `/deviceWarning/detail/${id}`,
    method: 'get'
  })
}

export function deleteWarning(id) {
  return request({
    url: `/deviceWarning/delete/${id}`,
    method: 'delete'
  })
}
