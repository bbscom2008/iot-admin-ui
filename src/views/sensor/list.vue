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

    <!-- 新增传感器按钮 -->
    <div style="margin-bottom: 10px;">
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">
        新增传感器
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
      </el-table-column>
      <el-table-column label="用户名称" align="center" min-width="110" >
        <template slot-scope="{row}">
          <span>{{ row.userName || '-' }}</span>
          <div> <span>{{ row.userPhone || '-' }}</span></div>
        </template>
      </el-table-column>
      <!-- <el-table-column label="用户手机号" align="center" >
        <template slot-scope="{row}">
          <span>{{ row.userPhone || '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="设备名称" align="center" min-width="110" >
        <template slot-scope="{row}">
          <span>{{ row.deviceName || '-' }}</span>
          <div><span>{{ row.deviceNum || '-' }}</span></div>
        </template>
      </el-table-column>
      <!-- <el-table-column label="设备编号" align="center" >
        <template slot-scope="{row}">
          <span>{{ row.deviceNum || '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="传感器名称" align="center" min-width="110"  >
        <template slot-scope="{row}">
          <span>{{ row.sensorName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="传感器编号" align="center" >
        <template slot-scope="{row}">
          <span>{{ row.sensorCode }}</span>
        </template>
      </el-table-column>
      <el-table-column label="传感器类型" align="center" >
        <template slot-scope="{row}">
          <el-tag :type="getSensorTypeTagType(row.sensorTypeId)">
            {{ getSensorTypeName(row.sensorTypeId) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="当前数值" align="center">
        <template slot-scope="{row}">
          <span>{{ row.sensorValue || '-' }}</span>
          <span> {{ row.unit || '' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="校准值" align="center" width="70" >
        <template slot-scope="{row}">
          <span>{{ row.adjustValue || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column label="时间" align="center" min-width="160">
        <template slot-scope="{row}">
          <div>创建：<span>{{ row.createdAt || '-' }}</span></div>
          <div>更新：<span>{{ row.updatedAt || '-' }}</span></div>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="250" class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <!-- <el-button type="primary" size="mini" @click="handleView(row)">
            查看数据
          </el-button> -->
          <el-button type="warning" size="mini" @click="handleSetting(row)">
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

    <!-- 传感器设置对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="settingDialogVisible" width="600px">
      <el-form ref="sensorForm" :model="currentSensor" label-width="120px">
        <el-form-item label="传感器名称">
          <el-input v-model="currentSensor.sensorName" placeholder="请输入传感器名称" />
        </el-form-item>

        <el-form-item label="传感器编码">
          <el-input v-model="currentSensor.sensorCode" placeholder="请输入传感器编码" />
        </el-form-item>

        <el-form-item label="所属设备">
          <el-input v-model="currentSensor.deviceName" readonly   />
        </el-form-item>

        <el-form-item label="当前值">
          <el-input :value="`${currentSensor.sensorValue || '--'}${currentSensor.unit || ''}`" readonly />
        </el-form-item>

        <el-form-item label="校正值">
          <el-input-number
            v-model="currentSensor.adjustValue"
            :precision="2"
            :step="0.1"
            :min="-1024"
            :max="1024"
            controls-position="right"
            style="width: 100%" />
        </el-form-item>

        <el-form-item label="创建时间">
          <el-input :value="currentSensor.createdAt" readonly />
        </el-form-item>

        <el-form-item label="更新时间">
          <el-input :value="currentSensor.updatedAt" readonly />
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="settingDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSaveSetting">保 存</el-button>
      </span>
    </el-dialog>

    <!-- 新增传感器对话框 -->
    <el-dialog title="新增传感器" :visible.sync="addDialogVisible" width="600px">
      <el-form ref="addSensorForm" :model="newSensor" :rules="addSensorRules" label-width="120px">
        <el-form-item label="所属设备" prop="parentId">
          <el-select v-model="newSensor.parentId" placeholder="请选择设备" filterable clearable style="width: 100%;">
            <el-option
              v-for="device in deviceList"
              :key="device.id"
              :label="`${device.deviceName} (${device.deviceNum})`"
              :value="device.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="传感器类型" prop="sensorTypeId">
          <el-select v-model="newSensor.sensorTypeId" placeholder="请选择传感器类型" style="width: 100%;">
            <el-option label="温度传感器" :value="5" />
            <el-option label="湿度传感器" :value="6" />
            <el-option label="气体传感器" :value="7" />
          </el-select>
        </el-form-item>

        <el-form-item label="传感器名称" prop="sensorName">
          <el-input v-model="newSensor.sensorName" placeholder="请输入传感器名称" />
        </el-form-item>

        <el-form-item label="传感器编码">
          <el-input v-model="newSensor.sensorCode" placeholder="请输入传感器编码（可选，不填则系统自动生成）" />
          <div class="hint">可手动输入传感器编码，不填则系统将根据传感器类型自动生成</div>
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
import { getSensorList, updateSensor, addSensor, deleteSensor } from '@/api/sensor'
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
      settingDialogVisible: false,
      addDialogVisible: false,
      dialogTitle: '',
      currentSensor: {},
      newSensor: {
        parentId: null,
        sensorTypeId: 5, // 默认选择温度传感器
        sensorName: '',
        sensorCode: ''
      },
      deviceList: [],
      addSensorRules: {
        parentId: [
          { required: true, message: '请选择设备', trigger: 'change' }
        ],
        sensorTypeId: [
          { required: true, message: '请选择传感器类型', trigger: 'change' }
        ],
        sensorName: [
          { required: true, message: '请输入传感器名称', trigger: 'blur' }
        ]
      },
      sensorTypeMap: {
        5: '温度传感器',
        6: '湿度传感器',
        7: '气体传感器'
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
    // 处理设置按钮点击
    handleSetting(row) {
      this.currentSensor = { ...row }
      this.dialogTitle = '传感器设置'
      this.settingDialogVisible = true
    },
    // 保存传感器设置
    async handleSaveSetting() {
      try {
        // 验证必填字段
        if (!this.currentSensor.sensorName || !this.currentSensor.sensorName.trim()) {
          this.$message.error('请输入传感器名称')
          return
        }

        if (!this.currentSensor.sensorCode || !this.currentSensor.sensorCode.trim()) {
          this.$message.error('请输入传感器编码')
          return
        }

        // 验证校正值范围
        const adjustValue = parseFloat(this.currentSensor.adjustValue)
        if (isNaN(adjustValue) || adjustValue < -1024 || adjustValue > 1024) {
          this.$message.error('校正值必须在 -1024 到 1024 之间')
          return
        }

        // 发送更新请求
        await updateSensor(this.currentSensor.id, {
          id: this.currentSensor.id,
          sensorName: this.currentSensor.sensorName.trim(),
          sensorCode: this.currentSensor.sensorCode.trim(),
          adjustValue: adjustValue
        })

        this.$message.success('保存成功')
        this.settingDialogVisible = false
        this.getList()
      } catch (error) {
        console.error('保存失败:', error)
        this.$message.error(error.msg || '保存失败')
      }
    },
    // 处理新增按钮点击
    handleAdd() {
      this.newSensor = {
        parentId: null,
        sensorTypeId: 5, // 默认选择温度传感器
        sensorName: '',
        sensorCode: ''
      }
      this.addDialogVisible = true
    },
    // 保存新增传感器
    async handleSaveAdd() {
      try {
        // 表单验证
        await this.$refs.addSensorForm.validate()

        // 准备发送的数据，如果编码为空字符串则设为null
        const sensorData = {
          ...this.newSensor,
          sensorCode: this.newSensor.sensorCode && this.newSensor.sensorCode.trim()
            ? this.newSensor.sensorCode.trim()
            : null
        }

        // 发送新增请求
        await addSensor(sensorData)

        this.$message.success('新增成功')
        this.addDialogVisible = false
        this.getList()
      } catch (error) {
        console.error('新增失败:', error)
        this.$message.error(error.msg || '新增失败')
      }
    },
    getSensorTypeName(type) {
      // 根据数据库中的 sensor_type_id 映射名称
      const typeMap = {
        5: '温度传感器',
        6: '湿度传感器',
        7: '气体传感器',
        8: '压强传感器'
      }
      return typeMap[type] || '-'
    },
    getSensorTypeTagType(type) {
      // 根据数据库中的 sensor_type_id 映射标签类型
      const typeMap = {
        5: 'success',
        6: 'primary',
        7: 'warning',
        8: 'info',
      }
      return typeMap[type] || ''
    },
    // 删除传感器
    handleDelete(row) {
      this.$confirm('确定要删除该传感器吗？删除后将无法恢复', '确认删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteSensor(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (error) {
          console.error('删除传感器失败:', error)
          this.$message.error(error.msg || '删除传感器失败')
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

.hint {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}
</style>
