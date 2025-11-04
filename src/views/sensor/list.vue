<template>
  <div class="app-container">
    <div class="filter-container">
      <el-select
        v-model="listQuery.deviceId"
        placeholder="选择设备"
        clearable
        filterable
        style="width: 250px;"
        class="filter-item"
      >
        <el-option
          v-for="device in deviceList"
          :key="device.id"
          :label="device.deviceName"
          :value="device.id"
        />
      </el-select>
      <el-button class="filter-item" type="primary" icon="el-icon-search" @click="handleFilter">
        搜索
      </el-button>
      <el-button class="filter-item" type="success" icon="el-icon-refresh" @click="handleRefresh">
        刷新
      </el-button>
    </div>

    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%; margin-top: 20px;"
    >
      <el-table-column label="ID" prop="id" align="center" width="80">
        <template slot-scope="{row}">
          <span>{{ row.id }}</span>
        </template>
      </el-table-column>
      <el-table-column label="传感器名称" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.sensorName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="传感器编号" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.sensorCode }}</span>
        </template>
      </el-table-column>
      <el-table-column label="所属设备" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.deviceName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="传感器类型" align="center" width="120">
        <template slot-scope="{row}">
          <el-tag :type="getSensorTypeTagType(row.sensorType)">
            {{ getSensorTypeName(row.sensorType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="当前数值" align="center" width="120">
        <template slot-scope="{row}">
          <span>{{ row.currentValue || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="校准值" align="center" width="100">
        <template slot-scope="{row}">
          <span>{{ row.calibrationValue || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <el-button type="primary" size="mini" @click="handleView(row)">
            查看数据
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="listQuery.pageNum"
      :limit.sync="listQuery.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script>
import { getSensorList } from '@/api/sensor'
import { getDeviceList } from '@/api/device'
import Pagination from '@/components/Pagination'

export default {
  name: 'SensorList',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      deviceList: [],
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        deviceId: null
      },
      sensorTypeMap: {
        0: '温度传感器',
        1: '湿度传感器',
        2: '气体传感器'
      }
    }
  },
  created() {
    this.getDeviceList()
    this.getList()
  },
  methods: {
    async getDeviceList() {
      try {
        const response = await getDeviceList({ pageNum: 1, pageSize: 100 })
        if (response.code === 200 && response.data) {
          this.deviceList = response.data.list || []
        }
      } catch (error) {
        console.error('获取设备列表失败:', error)
      }
    },
    async getList() {
      this.listLoading = true
      try {
        const response = await getSensorList(this.listQuery)
        if (response.code === 200 && response.data) {
          this.list = response.data.list || []
          this.total = response.data.total || 0
        }
      } catch (error) {
        console.error('获取传感器列表失败:', error)
        this.$message.error('获取传感器列表失败')
      } finally {
        this.listLoading = false
      }
    },
    handleFilter() {
      this.listQuery.pageNum = 1
      this.getList()
    },
    handleRefresh() {
      this.listQuery = {
        pageNum: 1,
        pageSize: 10,
        deviceId: null
      }
      this.getList()
    },
    handleView(row) {
      this.$router.push({
        path: '/sensor/data',
        query: { sensorId: row.id }
      })
    },
    getSensorTypeName(type) {
      return this.sensorTypeMap[type] || '-'
    },
    getSensorTypeTagType(type) {
      const typeMap = {
        0: 'danger',
        1: 'primary',
        2: 'warning'
      }
      return typeMap[type] || ''
    }
  }
}
</script>

<style scoped>
.filter-container {
  padding-bottom: 10px;
}
.filter-item {
  margin-right: 10px;
}
</style>
