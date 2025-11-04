import request from '@/utils/request'

export function getSensorList(params) {
  return request({
    url: '/sensor/list',
    method: 'get',
    params
  })
}

export function getSensorDetail(id) {
  return request({
    url: `/sensor/detail/${id}`,
    method: 'get'
  })
}

export function getSensorData(params) {
  return request({
    url: '/sensorData/list',
    method: 'get',
    params
  })
}

export function updateSensor(id, data) {
  return request({
    url: `/sensor/update/${id}`,
    method: 'put',
    data
  })
}
