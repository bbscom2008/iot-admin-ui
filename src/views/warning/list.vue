<template>
  <div class="app-container">
    <div class="filter-container">
      <el-select
        v-model="listQuery.type"
        placeholder="报警类型"
        clearable
        style="width: 150px;"
        class="filter-item"
      >
        <el-option label="全部" :value="null" />
        <el-option label="温度报警" :value="0" />
        <el-option label="湿度报警" :value="1" />
        <el-option label="气体报警" :value="2" />
        <el-option label="离线报警" :value="3" />
        <el-option label="低电量报警" :value="4" />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        class="filter-item"
        style="width: 240px;"
      />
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
      <el-table-column label="报警类型" align="center" width="120">
        <template slot-scope="{row}">
          <el-tag :type="getWarningTypeTagType(row.warningType)">
            {{ getWarningTypeName(row.warningType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="报警内容" align="center" min-width="200">
        <template slot-scope="{row}">
          <span>{{ row.warningContent || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="报警值" align="center" width="100">
        <template slot-scope="{row}">
          <span>{{ row.warningValue || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="报警时间" align="center" width="160">
        <template slot-scope="{row}">
          <span>{{ row.createdAt || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="处理状态" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.isProcessed === 1 ? 'success' : 'warning'">
            {{ row.isProcessed === 1 ? '已处理' : '未处理' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <el-button
            v-if="row.isProcessed !== 1"
            type="success"
            size="mini"
            @click="handleProcess(row)"
          >
            标记已处理
          </el-button>
          <el-button type="danger" size="mini" @click="handleDelete(row)">
            删除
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
import { getWarningList, deleteWarning } from '@/api/warning'
import Pagination from '@/components/Pagination'

export default {
  name: 'WarningList',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      dateRange: null,
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        type: null,
        startTime: null,
        endTime: null
      },
      warningTypeMap: {
        0: '温度报警',
        1: '湿度报警',
        2: '气体报警',
        3: '离线报警',
        4: '低电量报警'
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    async getList() {
      this.listLoading = true
      // 处理日期范围
      if (this.dateRange && this.dateRange.length === 2) {
        this.listQuery.startTime = this.dateRange[0]
        this.listQuery.endTime = this.dateRange[1]
      } else {
        this.listQuery.startTime = null
        this.listQuery.endTime = null
      }

      try {
        const response = await getWarningList(this.listQuery)
        if (response.code === 200 && response.data) {
          this.list = response.data.list || []
          this.total = response.data.total || 0
        }
      } catch (error) {
        console.error('获取报警列表失败:', error)
        this.$message.error('获取报警列表失败')
      } finally {
        this.listLoading = false
      }
    },
    handleFilter() {
      this.listQuery.pageNum = 1
      this.getList()
    },
    handleRefresh() {
      this.dateRange = null
      this.listQuery = {
        pageNum: 1,
        pageSize: 10,
        type: null,
        startTime: null,
        endTime: null
      }
      this.getList()
    },
    handleProcess(row) {
      this.$message.success('标记成功')
      // TODO: 调用后端接口标记已处理
      this.getList()
    },
    async handleDelete(row) {
      this.$confirm('确认删除该报警记录吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        try {
          await deleteWarning(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (error) {
          this.$message.error('删除失败')
        }
      })
    },
    getWarningTypeName(type) {
      return this.warningTypeMap[type] || '-'
    },
    getWarningTypeTagType(type) {
      const typeMap = {
        0: 'danger',
        1: 'warning',
        2: 'danger',
        3: 'info',
        4: 'warning'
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
