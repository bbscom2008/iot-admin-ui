<template>
  <div class="app-container">
    <div class="filter-container">
      <div class="filter-item">
        <span class="filter-label">用户名称</span>
        <el-input v-model="listQuery.userName" placeholder="请输入用户名称" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <span class="filter-label">用户手机号</span>
        <el-input v-model="listQuery.userPhone" placeholder="请输入用户手机号" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <span class="filter-label">设备名称</span>
        <el-input v-model="listQuery.deviceName" placeholder="请输入设备名称" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <span class="filter-label">设备编号</span>
        <el-input v-model="listQuery.deviceNum" placeholder="请输入设备编号" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <span class="filter-label">传感器名称</span>
        <el-input v-model="listQuery.sensorName" placeholder="请输入传感器名称" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <span class="filter-label">传感器编号</span>
        <el-input v-model="listQuery.sensorCode" placeholder="请输入传感器编号" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <el-button class="btn-search" type="primary" icon="el-icon-search" @click="handleFilter">
          搜索
        </el-button>
        <el-button class="btn-refresh" type="success" icon="el-icon-refresh" @click="handleRefresh">
          重置
        </el-button>
      </div>
    </div>

    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%; margin-top: 20px;"
    >
      <el-table-column label="序号" type="index" align="center" width="80">
      </el-table-column>
      <el-table-column label="用户名称" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.userName || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="用户手机号" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.userPhone || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="设备名称" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.deviceName || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="设备编号" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.deviceNum || '-' }}</span>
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
      <el-table-column label="传感器类型" align="center" width="120">
        <template slot-scope="{row}">
          <el-tag :type="getSensorTypeTagType(row.sensorTypeId)">
            {{ getSensorTypeName(row.sensorTypeId) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="当前数值" align="center" width="120">
        <template slot-scope="{row}">
          <span>{{ row.sensorValue || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="校准值" align="center" width="100">
        <template slot-scope="{row}">
          <span>{{ row.adjustValue || 0 }}</span>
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
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        deviceId: null,
        deviceName: '',
        deviceNum: '',
        userName: '',
        userPhone: '',
        sensorName: '',
        sensorCode: ''
      },
      sensorTypeMap: {
        5: '温度传感器',
        6: '湿度传感器',
        7: '气体传感器'
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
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
        deviceId: null,
        deviceName: '',
        deviceNum: '',
        userName: '',
        userPhone: '',
        sensorName: '',
        sensorCode: ''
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
      // 根据数据库中的 sensor_type_id 映射名称
      const typeMap = {
        5: '温度传感器',
        6: '湿度传感器',
        7: '气体传感器'
      }
      return typeMap[type] || '-'
    },
    getSensorTypeTagType(type) {
      // 根据数据库中的 sensor_type_id 映射标签类型
      const typeMap = {
        5: 'danger',
        6: 'primary',
        7: 'warning'
      }
      return typeMap[type] || ''
    }
  }
}
</script>

<style scoped>
.filter-container {
  padding-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.filter-item {
  margin-right: 10px;
}

.filter-label {
  margin-right: 10px;
  font-size: 14px;
  color: #606266;
  line-height: 32px;
}
</style>
