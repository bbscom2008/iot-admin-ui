<template>
  <div class="app-container">
    <div class="filter-container">

      <div class="filter-item">
        <span class="filter-label">用户名称</span>
        <el-input v-model="listQuery.userName" placeholder="请输入用户名称" style="width: 200px;" clearable />

      </div>

      <div class="filter-item">
        <span class="filter-label">用户手机号</span>
        <el-input v-model="listQuery.userPhone" placeholder="请输入用户手机号" style="width: 200px;" class="filter-item"
          clearable />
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
        <span class="filter-label">报警状态</span>
        <el-select v-model="listQuery.warningStatus" placeholder="请选择报警状态" clearable style="width: 150px;">
          <el-option label="全部" :value="null" />
          <el-option label="正常" :value="0" />
          <el-option label="报警" :value="1" />
        </el-select>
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

    <!-- 新增设备按钮 -->
    <div style="margin-bottom: 10px;">
      <el-button type="primary" icon="el-icon-plus" @click="handleCreate">
        新增设备
      </el-button>
    </div>



    <el-table v-loading="listLoading" :data="list" border fit highlight-current-row
      style="width: 100%; margin-top: 20px;">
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
          <el-progress :percentage="row.signal || 0" :color="getSignalColor(row.signal)" :stroke-width="8" />
        </template>
      </el-table-column>
      <el-table-column label="电量" align="center" width="100">
        <template slot-scope="{row}">
          <el-progress :percentage="row.electricQuantity || 0" :color="getBatteryColor(row.electricQuantity)"
            :stroke-width="8" />
        </template>
      </el-table-column>
      <el-table-column label="报警状态" align="center" width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.warningStatus === 1 ? 'danger' : 'success'">
            {{ row.warningStatus === 1 ? '报警' : '正常' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="查看" align="center"  class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          <el-button type="primary" size="mini" @click="handleViewSensors(row)">
            传感器
          </el-button>
          <div style="margin: 6px 0;"  >
            <el-button type="success" size="mini" @click="handleViewMotorFans(row)">
            风机
          </el-button>
          </div>
          <el-button type="warning" size="mini" @click="handleViewFrequencyMotors(row)">
            变频器
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center"  class-name="small-padding fixed-width">
        <template slot-scope="{row}">
          
          <div style="margin-bottom: 6px;" >
            <el-button type="warning" size="mini" @click="handleEdit(row)">
            设置
          </el-button>
          </div>
          <el-button type="danger" size="mini" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="listQuery.pageNum" :limit.sync="listQuery.pageSize"
      @pagination="getList" />

    <!-- 设备设置对话框 -->
    <el-dialog :title="isEdit ? '设备设置' : '新增设备'" :visible.sync="settingsDialogVisible" width="800px">
      <el-form ref="settingsForm" :model="settingsForm" :rules="settingsRules" label-width="150px">
        <!-- 设备基本信息 -->
        <el-divider content-position="left">设备信息</el-divider>
        <el-form-item label="用户名称">
          <el-select v-model="settingsForm.userId" placeholder="请选择用户" filterable clearable style="width: 100%;">
            <el-option v-for="user in userList" :key="user.id" :label="user.nikeName" :value="user.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备名称" prop="deviceName">
          <el-input v-model="settingsForm.deviceName" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备编号" :prop="isEdit ? '' : 'deviceNum'">
          <el-input v-model="settingsForm.deviceNum" :disabled="isEdit" :placeholder="isEdit ? '' : '请输入设备编号'" />
        </el-form-item>
        <el-form-item v-if="isEdit" label="阶梯时间（秒）" prop="levelTime">
          <el-input-number v-model="settingsForm.levelTime" :min="0" :step="1" style="width: 60%;" />
        </el-form-item>

        <!-- 极值设置 -->
        <template v-if="isEdit">
        <el-divider content-position="left">极值设置</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="气体上限(ppm)" prop="gasUpperLimit">
              <el-input-number v-model="settingsForm.gasUpperLimit" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="气体下限(ppm)" prop="gasLowerLimit">
              <el-input-number v-model="settingsForm.gasLowerLimit" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="温度上限(°C)" prop="tempUpperLimit">
              <el-input-number v-model="settingsForm.tempUpperLimit" :precision="1" :step="0.1" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="温度下限(°C)" prop="tempLowerLimit">
              <el-input-number v-model="settingsForm.tempLowerLimit" :precision="1" :step="0.1" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="湿度上限(%)" prop="humidityUpperLimit">
              <el-input-number v-model="settingsForm.humidityUpperLimit" :precision="1" :step="0.1" :min="0" :max="100"
                style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="湿度下限(%)" prop="humidityLowerLimit">
              <el-input-number v-model="settingsForm.humidityLowerLimit" :precision="1" :step="0.1" :min="0" :max="100"
                style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        </template>

        <!-- 开关设置 -->
        <template v-if="isEdit">
        <el-divider content-position="left">开关设置</el-divider>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="总开关">
              <el-switch v-model="settingsForm.masterSwitch" :active-value="1" :inactive-value="0"
                @change="handleMasterSwitchChange" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="断电开关">
              <el-switch v-model="settingsForm.powerOffSwitch" :active-value="1" :inactive-value="0"
                @change="handleSubSwitchChange" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="温度开关">
              <el-switch v-model="settingsForm.tempSwitch" :active-value="1" :inactive-value="0"
                @change="handleSubSwitchChange" />
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="气体开关">
              <el-switch v-model="settingsForm.gasSwitch" :active-value="1" :inactive-value="0"
                @change="handleSubSwitchChange" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="湿度开关">
              <el-switch v-model="settingsForm.humiditySwitch" :active-value="1" :inactive-value="0"
                @change="handleSubSwitchChange" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 报警设置 -->
        <el-divider content-position="left">报警设置</el-divider>
        <el-form-item label="拨打方式">
          <el-radio-group v-model="settingsForm.dialingMethod">
            <el-radio :label="1">同时拨打</el-radio>
            <el-radio :label="2">依次拨打</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="报警方式">
          <el-radio-group v-model="settingsForm.alarmMethod">
            <el-radio :label="1">打电话</el-radio>
            <el-radio :label="2">发短信</el-radio>
            <el-radio :label="3">打电话和发短信</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="报警电话">
          <div v-for="(phone, index) in settingsForm.alarmPhones" :key="index" style="margin-bottom: 10px;">
            <el-input v-model="settingsForm.alarmPhones[index]" :placeholder="'电话号码' + (index + 1)" style="width: 80%;">
              <el-button v-if="index === 0" slot="append" icon="el-icon-plus" @click="addPhoneNumber" />
              <el-button v-if="settingsForm.alarmPhones.length > 1 && index !== 0" slot="append" icon="el-icon-minus"
                type="danger" @click="removePhoneNumber(index)" />
            </el-input>
          </div>
        </el-form-item>
        </template>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="settingsDialogVisible = false">取 消</el-button>
        <el-button v-if="isEdit" type="danger" @click="handleResetToDefault">恢复出厂设置</el-button>
        <el-button type="primary" @click="handleSaveSettings">{{ isEdit ? '保 存' : '确 定' }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getDeviceList, getDeviceDetail, updateDeviceSettings, bindDevice, deleteDevice } from '@/api/device'
import { getUserList } from '@/api/user'
import Pagination from '@/components/Pagination'
import { DEVICE_TYPE_LIST } from '@/utils/index'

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
        userName: '',
        userPhone: '',
        deviceName: '',
        deviceNum: '',
        warningStatus: null
      },
      deviceTypeList: DEVICE_TYPE_LIST,
      settingsDialogVisible: false,
      isEdit: false,
      userList: [],
      settingsForm: {
        id: null,
        userId: null,
        userName: '',
        deviceName: '',
        deviceNum: '',
        levelTime: 10,
        gasUpperLimit: 3000,
        gasLowerLimit: 1000,
        tempUpperLimit: 38.0,
        tempLowerLimit: 30.0,
        humidityUpperLimit: 75.0,
        humidityLowerLimit: 45.0,
        masterSwitch: 1,
        powerOffSwitch: 1,
        tempSwitch: 1,
        humiditySwitch: 1,
        gasSwitch: 1,
        dialingMethod: 1,
        alarmMethod: 3,
        alarmPhones: ['']
      },
      defaultSettings: {
        levelTime: 10,
        gasUpperLimit: 3000,
        gasLowerLimit: 1000,
        tempUpperLimit: 38.0,
        tempLowerLimit: 30.0,
        humidityUpperLimit: 75.0,
        humidityLowerLimit: 45.0,
        masterSwitch: 1,
        powerOffSwitch: 1,
        tempSwitch: 1,
        humiditySwitch: 1,
        gasSwitch: 1,
        dialingMethod: 1,
        alarmMethod: 3
      },
      settingsRules: {
        deviceName: [
          { required: true, message: '请输入设备名称', trigger: 'blur' }
        ],
        deviceNum: [
          { required: true, message: '请输入设备编号', trigger: 'blur' }
        ],
        levelTime: [
          { required: true, message: '请输入阶梯时间', trigger: 'blur' },
          { type: 'number', min: 0, message: '阶梯时间必须大于等于0', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    // 检查路由参数，如果有用户名称则自动填充并搜索
    if (this.$route.query.userName) {
      this.listQuery.userName = this.$route.query.userName
    }
    this.getList()
    this.getUserList()
  },
  methods: {
    async getUserList() {
      try {
        const response = await getUserList({ pageNum: 1, pageSize: 1000 })
        if (response.code === 200 && response.data) {
          this.userList = response.data.list || []
        }
      } catch (error) {
        console.error('获取用户列表失败:', error)
      }
    },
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
        userName: '',
        userPhone: '',
        deviceName: '',
        deviceNum: '',
        warningStatus: null
      }
      this.getList()
    },
    // 查看传感器列表
    handleViewSensors(row) {
      // 跳转到传感器列表页面，并传递设备名称和设备编号作为查询参数
      this.$router.push({
        path: '/sensor/list',
        query: { 
          deviceName: row.deviceName,
          deviceNum: row.deviceNum
        }
      })
    },
    // 查看风机列表
    handleViewMotorFans(row) {
      // 跳转到风机列表页面，并传递设备名称和设备编号作为查询参数
      this.$router.push({
        path: '/motor-fan/list',
        query: { 
          deviceName: row.deviceName,
          deviceNum: row.deviceNum
        }
      })
    },
    // 查看变频电机列表
    handleViewFrequencyMotors(row) {
      // 跳转到变频电机列表页面，并传递设备名称和设备编号作为查询参数
      this.$router.push({
        path: '/frequency-motor/list',
        query: { 
          deviceName: row.deviceName,
          deviceNum: row.deviceNum
        }
      })
    },
    // 新增设备
    handleCreate() {
      this.isEdit = false
      this.settingsForm = {
        id: null,
        userId: null,
        userName: '',
        deviceName: '',
        deviceNum: '',
        deviceType: 1, // 默认为 环境控制仪 
        levelTime: 10,
        gasUpperLimit: 3000,
        gasLowerLimit: 1000,
        tempUpperLimit: 38.0,
        tempLowerLimit: 30.0,
        humidityUpperLimit: 75.0,
        humidityLowerLimit: 45.0,
        masterSwitch: 1,
        powerOffSwitch: 1,
        tempSwitch: 1,
        humiditySwitch: 1,
        gasSwitch: 1,
        dialingMethod: 1,
        alarmMethod: 3,
        alarmPhones: ['']
      }
      this.settingsDialogVisible = true
    },
    async handleEdit(row) {
      try {
        this.isEdit = true
        this.listLoading = true
        const response = await getDeviceDetail(row.id)
        if (response.code === 200 && response.data) {
          const detail = response.data
          this.settingsForm = {
            id: detail.id,
            userId: detail.userId,
            userName: row.userName || '',
            deviceName: detail.deviceName || '',
            deviceNum: detail.deviceNum || '',
            levelTime: detail.levelTime !== undefined && detail.levelTime !== null ? detail.levelTime : 10,
            gasUpperLimit: detail.gasUpperLimit !== undefined && detail.gasUpperLimit !== null ? detail.gasUpperLimit : 3000,
            gasLowerLimit: detail.gasLowerLimit !== undefined && detail.gasLowerLimit !== null ? detail.gasLowerLimit : 1000,
            tempUpperLimit: detail.tempUpperLimit !== undefined && detail.tempUpperLimit !== null ? detail.tempUpperLimit : 38.0,
            tempLowerLimit: detail.tempLowerLimit !== undefined && detail.tempLowerLimit !== null ? detail.tempLowerLimit : 30.0,
            humidityUpperLimit: detail.humidityUpperLimit !== undefined && detail.humidityUpperLimit !== null ? detail.humidityUpperLimit : 75.0,
            humidityLowerLimit: detail.humidityLowerLimit !== undefined && detail.humidityLowerLimit !== null ? detail.humidityLowerLimit : 45.0,
            masterSwitch: detail.masterSwitch !== undefined && detail.masterSwitch !== null ? detail.masterSwitch : 1,
            powerOffSwitch: detail.powerOffSwitch !== undefined && detail.powerOffSwitch !== null ? detail.powerOffSwitch : 1,
            tempSwitch: detail.tempSwitch !== undefined && detail.tempSwitch !== null ? detail.tempSwitch : 1,
            humiditySwitch: detail.humiditySwitch !== undefined && detail.humiditySwitch !== null ? detail.humiditySwitch : 1,
            gasSwitch: detail.gasSwitch !== undefined && detail.gasSwitch !== null ? detail.gasSwitch : 1,
            dialingMethod: detail.dialingMethod || 1,
            alarmMethod: detail.alarmMethod || 3,
            alarmPhones: (detail.alarmPhones && Array.isArray(detail.alarmPhones) && detail.alarmPhones.length > 0) ? detail.alarmPhones : ['']
          }
          this.settingsDialogVisible = true
        }
      } catch (error) {
        console.error('获取设备详情失败:', error)
        this.$message.error('获取设备详情失败')
      } finally {
        this.listLoading = false
      }
    },
    getDeviceTypeName(type) {
      const deviceType = this.deviceTypeList.find(item => item.value === type)
      return deviceType ? deviceType.label : '-'
    },
    getDeviceTypeTagType(type) {
      const colors = ['warning', 'success', 'danger', 'info', 'primary']
      return colors[type % colors.length] || ''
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
    },
    // 添加电话号码
    addPhoneNumber() {
      this.settingsForm.alarmPhones.push('')
    },
    // 删除电话号码
    removePhoneNumber(index) {
      if (this.settingsForm.alarmPhones.length > 1) {
        this.settingsForm.alarmPhones.splice(index, 1)
      }
    },
    // 总开关变化
    handleMasterSwitchChange(value) {
      if (value === 0) {
        // 总开关关闭时，关闭所有子开关
        this.settingsForm.powerOffSwitch = 0
        this.settingsForm.tempSwitch = 0
        this.settingsForm.humiditySwitch = 0
        this.settingsForm.gasSwitch = 0
      }
    },
    // 子开关变化
    handleSubSwitchChange() {
      // 任意子开关打开时，自动打开总开关
      if (this.settingsForm.powerOffSwitch === 1 ||
        this.settingsForm.tempSwitch === 1 ||
        this.settingsForm.humiditySwitch === 1 ||
        this.settingsForm.gasSwitch === 1) {
        this.settingsForm.masterSwitch = 1
      }
    },
    // 恢复出厂设置
    handleResetToDefault() {
      this.$confirm('确定要恢复出厂设置吗？所有设置将被重置为默认值', '确认恢复', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        Object.assign(this.settingsForm, {
          ...this.defaultSettings,
          id: this.settingsForm.id,
          deviceName: this.settingsForm.deviceName,
          deviceNum: this.settingsForm.deviceNum,
          alarmPhones: ['']
        })
        this.$message.success('恢复成功')
      }).catch(() => { })
    },
    // 保存设置
    async handleSaveSettings() {
      try {
        await this.$refs.settingsForm.validate()

        if (this.isEdit) {
          // 编辑模式：校验电话号码格式
          const phoneReg = /^1[3-9]\d{9}$/
          const invalidPhones = this.settingsForm.alarmPhones.filter(phone => phone && phone.trim() && !phoneReg.test(phone))
          if (invalidPhones.length > 0) {
            this.$message.error('请输入正确的手机号码格式')
            return
          }

          // 校验极值范围
          if (this.settingsForm.gasUpperLimit !== null && this.settingsForm.gasLowerLimit !== null &&
            this.settingsForm.gasUpperLimit <= this.settingsForm.gasLowerLimit) {
            this.$message.error('气体上限必须大于气体下限')
            return
          }
          if (this.settingsForm.tempUpperLimit !== null && this.settingsForm.tempLowerLimit !== null &&
            this.settingsForm.tempUpperLimit <= this.settingsForm.tempLowerLimit) {
            this.$message.error('温度上限必须大于温度下限')
            return
          }
          if (this.settingsForm.humidityUpperLimit !== null && this.settingsForm.humidityLowerLimit !== null &&
            this.settingsForm.humidityUpperLimit <= this.settingsForm.humidityLowerLimit) {
            this.$message.error('湿度上限必须大于湿度下限')
            return
          }

          // 构造请求数据
          const requestData = {
            userId: this.settingsForm.userId,
            deviceName: this.settingsForm.deviceName,
            deviceNum: this.settingsForm.deviceNum,
            levelTime: this.settingsForm.levelTime,
            gasUpperLimit: this.settingsForm.gasUpperLimit,
            gasLowerLimit: this.settingsForm.gasLowerLimit,
            tempUpperLimit: this.settingsForm.tempUpperLimit,
            tempLowerLimit: this.settingsForm.tempLowerLimit,
            humidityUpperLimit: this.settingsForm.humidityUpperLimit,
            humidityLowerLimit: this.settingsForm.humidityLowerLimit,
            masterSwitch: this.settingsForm.masterSwitch,
            powerOffSwitch: this.settingsForm.powerOffSwitch,
            tempSwitch: this.settingsForm.tempSwitch,
            humiditySwitch: this.settingsForm.humiditySwitch,
            gasSwitch: this.settingsForm.gasSwitch,
            dialingMethod: this.settingsForm.dialingMethod,
            alarmMethod: this.settingsForm.alarmMethod,
            alarmPhones: this.settingsForm.alarmPhones.filter(phone => phone && phone.trim())
          }

          await updateDeviceSettings(this.settingsForm.id, requestData)
          this.$message.success('保存成功')
        } else {
          // 新增模式
          const requestData = {
            userId: this.settingsForm.userId,
            deviceName: this.settingsForm.deviceName,
            deviceNum: this.settingsForm.deviceNum,
            deviceType: this.settingsForm.deviceType
          }

          await bindDevice(requestData)
          this.$message.success('新增成功')
        }
        this.settingsDialogVisible = false
        this.getList()
      } catch (error) {
        console.error('保存设置失败:', error)
        this.$message.error(error.msg || '保存设置失败')
      }
    },
    // 删除设备
    handleDelete(row) {
      this.$confirm('确定要删除该设备吗？删除后将无法恢复', '确认删除', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteDevice(row.id)
          this.$message.success('删除成功')
          this.getList()
        } catch (error) {
          console.error('删除设备失败:', error)
          this.$message.error(error.msg || '删除设备失败')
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
