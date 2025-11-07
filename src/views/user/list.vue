<template>
  <div class="app-container">
    <div class="filter-container">
      <span class="filter-item" style="line-height: 32px;">用户名称</span>
      <el-input
        v-model="listQuery.nickName"
        placeholder="请输入用户名称"
        style="width: 200px;"
        class="filter-item"
      />
      <span class="filter-item" style="line-height: 32px;">手机号</span>
      <el-input
        v-model="listQuery.phone"
        placeholder="请输入手机号"
        style="width: 200px;"
        class="filter-item"
      />
      <span class="filter-item" style="line-height: 32px;">养殖类型</span>
      <el-select
        v-model="listQuery.breedingType"
        placeholder="请选择养殖类型"
        style="width: 150px;"
        class="filter-item"
      >
        <el-option label="全部" :value="null" />
        <el-option v-for="opt in breedTypeList" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
      <span class="filter-item" style="line-height: 32px;">用户类型</span>
      <el-select
        v-model="listQuery.platform"
        placeholder="用户平台"
        style="width: 150px;"
        class="filter-item"
      >
        <el-option label="全部" :value="null" />
        <el-option label="客户" value="mobile" />
        <el-option label="后台用户" value="web" />
      </el-select>
      <el-button class="filter-item" type="primary" icon="el-icon-search" @click="handleFilter">
        搜索
      </el-button>
    </div>
    <div style="margin-bottom: 10px;">
      <el-button type="success" icon="el-icon-plus" @click="handleCreate">
        新增用户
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
      <el-table-column label="序号" type="index" align="center" width="80">
        <!-- <template slot-scope="{row}">
          <span>{{ row.id }}</span>
        </template> -->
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
      <el-table-column label="养殖类型" align="center" min-width="100">
        <template slot-scope="{row}">
          <el-tag :type="getBreedTypeTagType(row.breedingType)">
            {{ getBreedTypeName(row.breedingType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="角色" align="center" min-width="100">
        <template slot-scope="{row}">
          <el-tag :type="getRoleTypeTagType(row.role)">
            {{ getRoleTypeName(row.role) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="注册时间" align="center" min-width="160">
        <template slot-scope="{row}">
          <span>{{ row.createdAt || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" min-width="260" class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <el-button type="primary" size="mini" @click="handleView(row)">
            查看设备
          </el-button>
          <el-button type="warning" size="mini" @click="handleEdit(row)">
            编辑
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

    <el-dialog :title="isEdit ? '编辑用户' : '新增用户'" :visible.sync="dialogVisible" width="500px">
      <el-form ref="userFormRef" :model="userForm" :rules="formRules" label-width="90px">
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userForm.phone" />
        </el-form-item>
        <el-form-item label="密码" :prop="isEdit ? '' : 'password'">
          <el-input v-model="userForm.password" type="password" :placeholder="isEdit ? '不修改可留空' : '请输入密码'" />
        </el-form-item>
        <el-form-item label="名称" prop="nikeName">
          <el-input v-model="userForm.nikeName" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="userForm.address" />
        </el-form-item>
        <el-form-item label="养殖类型">
          <el-select v-model="userForm.breedingType" placeholder="请选择">
            <el-option v-for="opt in breedTypeList" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色类型" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择">
            <el-option v-for="opt in roleTypeList" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible=false">取 消</el-button>
        <el-button type="primary" @click="submitForm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getUserList, createUser, updateUserAdmin, deleteUser } from '@/api/user'
import { BREED_TYPE_LIST, ROLE_TYPE_LIST } from '@/utils/index'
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
        pageNum: 1,
        pageSize: 10,
        search: '',
        nickName: '',
        phone: '',
        platform: 'mobile',
        breedingType: null
      },
      defaultAvatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
      breedTypeList: BREED_TYPE_LIST,
      roleTypeList: ROLE_TYPE_LIST,
      dialogVisible: false,
      isEdit: false,
      userForm: {
        id: null,
        phone: '',
        password: '',
        nikeName: '',
        address: '',
        breedingType: 0,
        role: 0
      },
      formRules: {
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' }
        ],
        nikeName: [
          { required: true, message: '请输入名称', trigger: 'blur' }
        ],
        role: [
          { required: true, message: '请选择角色类型', trigger: 'change' }
        ]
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
        const response = await getUserList(this.listQuery)
        if (response && response.code === 200 && response.data) {
          this.list = response.data.list || []
          this.total = response.data.total || 0
        }
      } catch (error) {
        console.error('获取用户列表失败:', error)
        this.$message.error('获取用户列表失败')
      } finally {
        this.listLoading = false
      }
    },
    handleFilter() {
      this.listQuery.pageNum = 1
      this.getList()
    },
    handleView(row) {
      this.$router.push({
        path: '/device/list',
        query: { userName: row.nikeName }
      })
    },
    handleCreate() {
      this.isEdit = false
      this.dialogVisible = true
      this.userForm = {
        id: null,
        phone: '',
        password: '',
        nikeName: '',
        address: '',
        breedingType: 0,
        role: 0
      }
    },
    handleEdit(row) {
      this.isEdit = true
      this.dialogVisible = true
      this.userForm = {
        id: row.id,
        phone: row.phone || '',
        password: '',
        nikeName: row.nikeName || '',
        address: row.address || '',
        breedingType: row.breedingType,
        role: row.role
      }
    },
    async submitForm() {
      try {
        await this.$refs.userFormRef.validate()
        if (this.isEdit) {
          const { id, ...payload } = this.userForm
          await updateUserAdmin(id, payload)
          this.$message.success('保存成功')
        } else {
          await createUser(this.userForm)
          this.$message.success('新增成功')
        }
        this.dialogVisible = false
        this.getList()
      } catch (e) {
        if (e !== false) {
          console.error('提交失败', e)
        }
      }
    },
    async handleDelete(row) {
      try {
        await this.$confirm('确认删除该用户吗？', '提示', { type: 'warning' })
        await deleteUser(row.id)
        this.$message.success('删除成功')
        this.getList()
      } catch (e) {
        if (e !== 'cancel') {
          console.error('删除用户失败', e)
        }
      }
    },
    getBreedTypeName(type) {
      const item = this.breedTypeList.find(i => i.value === Number(type))
      return item ? item.label : '-'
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
      const item = this.roleTypeList.find(i => i.value === Number(role))
      return item ? item.label : '-'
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
