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

// 新增传感器
export function addSensor(data) {
  return request({
    url: '/sensor',
    method: 'post',
    data
  })
}

// 删除传感器
export function deleteSensor(id) {
  return request({
    url: `/sensor/${id}`,
    method: 'delete'
  })
}