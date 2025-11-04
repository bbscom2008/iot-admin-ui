<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.search"
        placeholder="请输入手机号或昵称"
        style="width: 200px;"
        class="filter-item"
        @keyup.enter.native="handleFilter"
      />
      <el-button class="filter-item" type="primary" icon="el-icon-search" @click="handleFilter">
        搜索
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
      <el-table-column label="头像" align="center" width="100">
        <template slot-scope="{row}">
          <el-avatar :src="row.icon || defaultAvatar" />
        </template>
      </el-table-column>
      <el-table-column label="昵称" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.nikeName || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="手机号" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.phone }}</span>
        </template>
      </el-table-column>
      <el-table-column label="地址" align="center" min-width="150">
        <template slot-scope="{row}">
          <span>{{ row.address || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="养殖类型" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag :type="getBreedTypeTagType(row.breedingType)">
            {{ getBreedTypeName(row.breedingType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="角色" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag :type="getRoleTypeTagType(row.role)">
            {{ getRoleTypeName(row.role) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="注册时间" align="center" width="160">
        <template slot-scope="{row}">
          <span>{{ row.createdAt || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <el-button type="primary" size="mini" @click="handleView(row)">
            查看
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="listQuery.page"
      :limit.sync="listQuery.limit"
      @pagination="getList"
    />
  </div>
</template>

<script>
import Pagination from '@/components/Pagination'

export default {
  name: 'UserList',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        page: 1,
        limit: 10,
        search: ''
      },
      defaultAvatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
      breedTypeMap: {
        0: '猪',
        1: '羊',
        2: '牛',
        3: '鸡',
        4: '鸭',
        5: '其他'
      },
      roleTypeMap: {
        0: '老板',
        1: '饲养员',
        2: '其他'
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    getList() {
      this.listLoading = true
      // 暂时使用模拟数据，等后端提供用户列表接口后再替换
      setTimeout(() => {
        this.list = []
        this.total = 0
        this.listLoading = false
      }, 500)
    },
    handleFilter() {
      this.listQuery.page = 1
      this.getList()
    },
    handleView(row) {
      this.$router.push({
        path: '/user/detail',
        query: { id: row.id }
      })
    },
    getBreedTypeName(type) {
      return this.breedTypeMap[type] || '-'
    },
    getBreedTypeTagType(type) {
      const typeMap = {
        0: 'success',
        1: 'warning',
        2: 'danger',
        3: 'info',
        4: 'primary',
        5: ''
      }
      return typeMap[type] || ''
    },
    getRoleTypeName(role) {
      return this.roleTypeMap[role] || '-'
    },
    getRoleTypeTagType(role) {
      const typeMap = {
        0: 'danger',
        1: 'success',
        2: 'info'
      }
      return typeMap[role] || ''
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
