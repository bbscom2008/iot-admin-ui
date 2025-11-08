<template>
  <div class="app-container">
    <!-- 搜索条件 -->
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
        <span class="filter-label">变频电机名称</span>
        <el-input v-model="listQuery.motorName" placeholder="请输入变频电机名称" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <span class="filter-label">变频电机编码</span>
        <el-input v-model="listQuery.motorCode" placeholder="请输入变频电机编码" style="width: 200px;" clearable />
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

    <!-- 新增变频电机按钮 -->
    <div style="margin-bottom: 10px;">
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">
        新增变频电机
      </el-button>
    </div>

    <!-- 变频电机列表 -->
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
      
      <el-table-column label="用户信息" align="center" min-width="120">
        <template slot-scope="{row}">
          <div><span>{{ row.userName || '-' }}</span></div>
          <div><span>{{ row.userPhone || '-' }}</span></div>
        </template>
      </el-table-column>
      
      <!-- <el-table-column label="用户手机号" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.userPhone || '-' }}</span>
        </template>
      </el-table-column> -->
      
      <el-table-column label="设备信息" align="center" min-width="120">
        <template slot-scope="{row}">
          <div><span>{{ row.parentDeviceName || '-' }}</span></div>
          <div><span>{{ row.parentDeviceNum || '-' }}</span></div>
        </template>
      </el-table-column>
      
      <el-table-column label="变频电机名称" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.deviceName || '-' }}</span>
        </template>
      </el-table-column>
      
      <el-table-column label="变频电机编码" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.deviceNum || '-' }}</span>
        </template>
      </el-table-column>
      
      <el-table-column label="运行模式" align="center" min-width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.isAuto === 1 ? 'success' : 'info'">
            {{ row.isAuto === 1 ? '自动' : '手动' }}
          </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column label="控制类型" align="center" min-width="100">
        <template slot-scope="{row}">
          <span>{{ getControlTypeName(row.controlType) }}</span>
        </template>
      </el-table-column>
      
      <el-table-column label="当前值" align="center" min-width="100">
        <template slot-scope="{row}">
          <span>{{ row.value || 0 }}</span>
        </template>
      </el-table-column>
      
      <el-table-column label="操作" align="center" min-width="250" class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <el-button type="warning" size="mini" @click="handleEdit(row)">
            设置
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

    <!-- 变频电机设置对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="800px">
      <el-form ref="frequencyForm" :model="currentMotor" label-width="120px">
        <el-form-item label="变频电机名称">
          <el-input v-model="currentMotor.deviceName" placeholder="请输入变频电机名称" />
        </el-form-item>
        
        <el-form-item label="运行模式">
          <el-radio-group v-model="currentMotor.isAuto">
            <el-radio :label="0">手动</el-radio>
            <el-radio :label="1">自动</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="控制类型">
          <el-select v-model="currentMotor.controlType" placeholder="请选择控制类型">
            <el-option label="温控" :value="1" />
            <el-option label="湿控" :value="2" />
            <el-option label="气体" :value="3" />
          </el-select>
        </el-form-item>
        
        <!-- 手动模式 -->
        <div v-if="currentMotor.isAuto === 0">
          <el-form-item label="手动转速">
            <el-input-number v-model="currentMotor.manualSpeed" :precision="1" :step="0.1" />
          </el-form-item>
        </div>
        
        <!-- 自动模式 -->
        <div v-if="currentMotor.isAuto === 1">
          <el-form-item label="保护转速">
            <el-input-number v-model="currentMotor.protectSpeed" :precision="1" :step="0.1" />
          </el-form-item>
          
          <el-form-item label="运行时间">
            <el-input-number v-model="currentMotor.runTime" :min="0" />
            <span>秒</span>
          </el-form-item>
          
          <el-form-item label="暂停时间">
            <el-input-number v-model="currentMotor.pauseTime" :min="0" />
            <span>秒</span>
          </el-form-item>
          
          <!-- 根据控制类型显示不同的配置项 -->
          <!-- 温控 -->
          <div v-if="currentMotor.controlType === 1">
            <el-form-item label="温度上限">
              <el-input-number v-model="currentMotor.tempUpper" :precision="1" :step="0.1" />
              <span>°C</span>
            </el-form-item>
            <el-form-item label="温度下限">
              <el-input-number v-model="currentMotor.tempLower" :precision="1" :step="0.1" />
              <span>°C</span>
            </el-form-item>
          </div>
          
          <!-- 湿控 -->
          <div v-if="currentMotor.controlType === 2">
            <el-form-item label="湿度上限">
              <el-input-number v-model="currentMotor.humidityUpper" :precision="1" :step="0.1" />
              <span>%</span>
            </el-form-item>
            <el-form-item label="湿度下限">
              <el-input-number v-model="currentMotor.humidityLower" :precision="1" :step="0.1" />
              <span>%</span>
            </el-form-item>
          </div>
          
          <!-- 气体 -->
          <div v-if="currentMotor.controlType === 3">
            <el-form-item label="气体上限">
              <el-input-number v-model="currentMotor.gasUpper" :min="0" />
              <span>ppm</span>
            </el-form-item>
            <el-form-item label="气体下限">
              <el-input-number v-model="currentMotor.gasLower" :min="0" />
              <span>ppm</span>
            </el-form-item>
          </div>
        </div>
      </el-form>
      
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveMotorSettings">保 存</el-button>
      </span>
    </el-dialog>

    <!-- 新增变频电机对话框 -->
    <el-dialog title="新增变频电机" :visible.sync="addDialogVisible" width="600px">
      <el-form ref="addMotorForm" :model="newMotor" :rules="addMotorRules" label-width="120px">
        <el-form-item label="所属设备" prop="parentId">
          <el-select
            v-model="newMotor.parentId"
            placeholder="请选择设备"
            filterable clearable
            style="width: 100%;"
            @change="handleDeviceChange">
            <el-option
              v-for="device in deviceList"
              :key="device.id"
              :label="`${device.deviceName} (${device.deviceNum})`"
              :value="device.id" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="变频电机名称" prop="deviceName">
          <el-input v-model="newMotor.deviceName" placeholder="请输入变频电机名称" />
        </el-form-item>
        
        <el-form-item label="变频电机编码" prop="deviceNum">
          <el-input v-model="newMotor.deviceNum" placeholder="请输入变频电机编码" />
        </el-form-item>
        
        <el-form-item label="运行模式">
          <el-radio-group v-model="newMotor.isAuto">
            <el-radio :label="0">手动</el-radio>
            <el-radio :label="1">自动</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="控制类型">
          <el-select v-model="newMotor.controlType" placeholder="请选择控制类型" style="width: 100%;">
            <el-option label="温控" :value="1" />
            <el-option label="湿控" :value="2" />
            <el-option label="气体" :value="3" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="当前值">
          <el-input-number v-model="newMotor.value" :min="0" :max="256" />
        </el-form-item>
        
        <el-form-item label="手动转速">
          <el-input-number v-model="newMotor.manualSpeed" :precision="1" :step="0.1" />
        </el-form-item>
        
        <el-form-item label="运行时间">
          <el-input-number v-model="newMotor.runTime" :min="0" />
          <span>秒</span>
        </el-form-item>
        
        <el-form-item label="暂停时间">
          <el-input-number v-model="newMotor.pauseTime" :min="0" />
          <span>秒</span>
        </el-form-item>
      </el-form>
      
      <span slot="footer" class="dialog-footer">
        <el-button @click="addDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSaveAdd">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getFrequencyMotorList, updateFrequencyMotor, addFrequencyMotor, deleteFrequencyMotor } from '@/api/motor'
import { getDeviceList } from '@/api/device'
import Pagination from '@/components/Pagination'

export default {
  name: 'FrequencyMotorList',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        pageNum: 1,
        pageSize: 10,
        userName: '',
        userPhone: '',
        deviceName: '',
        deviceNum: '',
        motorName: '',
        motorCode: ''
      },
      dialogVisible: false,
      addDialogVisible: false,
      dialogTitle: '',
      currentMotor: {},
      newMotor: {
        parentId: null,
        deviceNum: '',
        deviceName: '',
        isAuto: 0,
        controlType: 1,
        value: 10,
        manualSpeed: 10.0,
        runTime: 60,
        pauseTime: 30
      },
      deviceList: [],
      controlTypes: [
        { value: 1, label: '温控' },
        { value: 2, label: '湿控' },
        { value: 3, label: '气体' }
      ],
      addMotorRules: {
        parentId: [
          { required: true, message: '请选择设备', trigger: 'change' }
        ],
        deviceName: [
          { required: true, message: '请输入变频电机名称', trigger: 'blur' }
        ],
        deviceNum: [
          { required: true, message: '请输入变频电机编码', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    // 检查路由参数，如果有设备名称或设备编号则自动填充并搜索
    if (this.$route.query.deviceName) {
      this.listQuery.deviceName = this.$route.query.deviceName
    }
    if (this.$route.query.deviceNum) {
      this.listQuery.deviceNum = this.$route.query.deviceNum
    }
    this.getList()
    this.getDeviceList()
  },
  methods: {
    async getList() {
      this.listLoading = true
      try {
        // 一次性获取所有变频电机数据
        const response = await getFrequencyMotorList({
          userName: this.listQuery.userName,
          userPhone: this.listQuery.userPhone,
          deviceName: this.listQuery.deviceName,
          deviceNum: this.listQuery.deviceNum,
          motorName: this.listQuery.motorName,
          motorCode: this.listQuery.motorCode
        })
        
        if (response.code === 200 && response.data) {
          this.list = response.data
          this.total = response.data.length
        }
      } catch (error) {
        console.error('获取变频电机列表失败:', error)
        this.$message.error('获取变频电机列表失败')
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
        userName: '',
        userPhone: '',
        deviceName: '',
        deviceNum: '',
        motorName: '',
        motorCode: ''
      }
      this.getList()
    },
    handleEdit(row) {
      // 编辑变频电机设置
      this.currentMotor = { ...row }
      this.dialogTitle = '编辑变频电机设置'
      this.dialogVisible = true
    },
    async saveMotorSettings() {
      try {
        // 更新变频电机配置
        await updateFrequencyMotor(this.currentMotor)
        
        this.$message.success('保存成功')
        this.dialogVisible = false
        this.getList()
      } catch (error) {
        console.error('保存失败:', error)
        this.$message.error(error.msg || '保存失败')
      }
    },
    getControlTypeName(controlType) {
      const typeMap = {
        1: '温控',
        2: '湿控',
        3: '气体'
      }
      return typeMap[controlType] || '-'
    },
    async getDeviceList() {
      try {
        const response = await getDeviceList({ pageNum: 1, pageSize: 1000 })
        if (response.code === 200 && response.data) {
          this.deviceList = response.data.list || []
        }
      } catch (error) {
        console.error('获取设备列表失败:', error)
      }
    },
    // 处理新增按钮点击
    handleAdd() {
      this.newMotor = {
        parentId: null,
        deviceNum: '',
        deviceName: '',
        isAuto: 0,
        controlType: 1,
        value: 10,
        manualSpeed: 10.0,
        runTime: 60,
        pauseTime: 30
      }
      this.addDialogVisible = true
    },
    // 处理设备选择变化
    handleDeviceChange(parentId) {
      // 可以根据需要自动生成或填充编码
      // 这里保留方法，但不再自动填充，让用户手动输入
    },
    // 保存新增变频电机
    async handleSaveAdd() {
      try {
        // 表单验证
        await this.$refs.addMotorForm.validate()
        
        // 发送新增请求
        await addFrequencyMotor({
          parentId: this.newMotor.parentId,
          deviceNum: this.newMotor.deviceNum.trim(),
          deviceName: this.newMotor.deviceName.trim(),
          isAuto: this.newMotor.isAuto,
          controlType: this.newMotor.controlType,
          value: this.newMotor.value,
          manualSpeed: this.newMotor.manualSpeed,
          runTime: this.newMotor.runTime,
          pauseTime: this.newMotor.pauseTime
        })
        
        this.$message.success('新增成功')
        this.addDialogVisible = false
        this.getList()
      } catch (error) {
        console.error('新增失败:', error)
        this.$message.error(error.msg || '新增失败')
      }
    },
    // 删除变频电机
    handleDelete(row) {
      this.$confirm('确定要删除该变频电机吗？删除后将无法恢复', '确认删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteFrequencyMotor(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (error) {
          console.error('删除变频电机失败:', error)
          this.$message.error(error.msg || '删除变频电机失败')
        }
      }).catch(() => { })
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
