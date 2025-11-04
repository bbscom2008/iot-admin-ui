import request from '@/utils/request'

export function getDeviceList(params) {
  return request({
    url: '/device/list',
    method: 'get',
    params
  })
}

export function getDeviceDetail(id) {
  return request({
    url: `/device/detail/${id}`,
    method: 'get'
  })
}

export function getDeviceStatistics() {
  return request({
    url: '/device/statistics',
    method: 'get'
  })
}

export function bindDevice(data) {
  return request({
    url: '/device/bind',
    method: 'post',
    data
  })
}

export function unbindDevice(data) {
  return request({
    url: '/device/un/bind',
    method: 'put',
    data
  })
}

export function updateDeviceSettings(id, data) {
  return request({
    url: `/device/settings/${id}`,
    method: 'put',
    data
  })
}

export function deleteDevice(id) {
  return request({
    url: `/device/delete/${id}`,
    method: 'delete'
  })
}
