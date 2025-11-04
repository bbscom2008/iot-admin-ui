<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.search"
        placeholder="请输入设备名称或设备编号"
        style="width: 200px;"
        class="filter-item"
        @keyup.enter.native="handleFilter"
      />
      <el-select
        v-model="listQuery.type"
        placeholder="设备类型"
        clearable
        style="width: 150px;"
        class="filter-item"
      >
        <el-option label="全部" :value="null" />
        <el-option label="鸡舍" :value="0" />
        <el-option label="猪圈" :value="1" />
        <el-option label="牛棚" :value="2" />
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
      <el-table-column label="设备名称" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.deviceName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="设备编号" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.deviceNum }}</span>
        </template>
      </el-table-column>
      <el-table-column label="设备类型" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag :type="getDeviceTypeTagType(row.deviceType)">
            {{ getDeviceTypeName(row.deviceType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="在线状态" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.deviceLineState === 1 ? 'success' : 'info'">
            {{ row.deviceLineState === 1 ? '在线' : '离线' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="信号强度" align="center" width="100">
        <template slot-scope="{row}">
          <el-progress
            :percentage="row.signal || 0"
            :color="getSignalColor(row.signal)"
            :stroke-width="8"
          />
        </template>
      </el-table-column>
      <el-table-column label="电量" align="center" width="100">
        <template slot-scope="{row}">
          <el-progress
            :percentage="row.electricQuantity || 0"
            :color="getBatteryColor(row.electricQuantity)"
            :stroke-width="8"
          />
        </template>
      </el-table-column>
      <el-table-column label="报警状态" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.warningStatus === 1 ? 'danger' : 'success'">
            {{ row.warningStatus === 1 ? '报警' : '正常' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="200" class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <el-button type="primary" size="mini" @click="handleView(row)">
            查看
          </el-button>
          <el-button type="warning" size="mini" @click="handleEdit(row)">
            设置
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
import { getDeviceList } from '@/api/device'
import Pagination from '@/components/Pagination'

export default {
  name: 'DeviceList',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        search: '',
        type: null
      },
      deviceTypeMap: {
        0: '鸡舍',
        1: '猪圈',
        2: '牛棚'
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
        const response = await getDeviceList(this.listQuery)
        if (response.code === 200 && response.data) {
          this.list = response.data.list || []
          this.total = response.data.total || 0
        }
      } catch (error) {
        console.error('获取设备列表失败:', error)
        this.$message.error('获取设备列表失败')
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
        search: '',
        type: null
      }
      this.getList()
    },
    handleView(row) {
      this.$router.push({
        path: '/device/detail',
        query: { id: row.id }
      })
    },
    handleEdit(row) {
      this.$router.push({
        path: '/device/settings',
        query: { id: row.id }
      })
    },
    getDeviceTypeName(type) {
      return this.deviceTypeMap[type] || '-'
    },
    getDeviceTypeTagType(type) {
      const typeMap = {
        0: 'warning',
        1: 'success',
        2: 'danger'
      }
      return typeMap[type] || ''
    },
    getSignalColor(signal) {
      if (signal >= 80) return '#67C23A'
      if (signal >= 50) return '#E6A23C'
      return '#F56C6C'
    },
    getBatteryColor(battery) {
      if (battery >= 60) return '#67C23A'
      if (battery >= 30) return '#E6A23C'
      return '#F56C6C'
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
