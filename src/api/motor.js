import request from '@/utils/request'

// 获取风机列表（关联设备和用户信息）
export function getMotorFanList(parentId, params) {
  if (parentId) {
    return request({
      url: `/motor-fan/list/${parentId}`,
      method: 'get'
    })
  } else {
    return request({
      url: '/motor-fan/list',
      method: 'get',
      params: params
    })
  }
}

// 获取风机详情
export function getMotorFanDetail(id) {
  return request({
    url: `/motor-fan/${id}`,
    method: 'get'
  })
}

// 新增风机
export function addMotorFan(data) {
  return request({
    url: '/motor-fan',
    method: 'post',
    data
  })
}

// 更新风机配置
export function updateMotorFan(data) {
  return request({
    url: '/motor-fan/update',
    method: 'put',
    data
  })
}

// 删除风机
export function deleteMotorFan(id) {
  return request({
    url: `/motor-fan/${id}`,
    method: 'delete'
  })
}

// 获取变频电机列表（关联设备和用户信息）
export function getFrequencyMotorList(params) {
  return request({
    url: '/frequency-motor/list',
    method: 'get',
    params: params
  })
}

// 获取变频电机详情
export function getFrequencyMotorDetail(id) {
  return request({
    url: `/frequency-motor/${id}`,
    method: 'get'
  })
}

// 新增变频电机
export function addFrequencyMotor(data) {
  return request({
    url: '/frequency-motor',
    method: 'post',
    data
  })
}

// 更新变频电机配置
export function updateFrequencyMotor(data) {
  return request({
    url: '/frequency-motor/update',
    method: 'put',
    data
  })
}

// 删除变频电机
export function deleteFrequencyMotor(id) {
  return request({
    url: `/frequency-motor/${id}`,
    method: 'delete'
  })
}