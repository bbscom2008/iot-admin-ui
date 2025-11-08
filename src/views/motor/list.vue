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
        <span class="filter-label">风机名称</span>
        <el-input v-model="listQuery.fanName" placeholder="请输入风机名称" style="width: 200px;" clearable />
      </div>

      <div class="filter-item">
        <span class="filter-label">风机编号</span>
        <el-input v-model="listQuery.fanNum" placeholder="请输入风机编号" style="width: 200px;" clearable />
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

    <!-- 新增风机按钮 -->
    <div style="margin-bottom: 10px;">
      <el-button type="primary" icon="el-icon-plus" @click="handleAdd">
        新增风机
      </el-button>
    </div>

    <!-- 风机列表 -->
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
          <div><span>{{ row.deviceName || '-' }}</span></div>
          <div><span>{{ row.deviceNum || '-' }}</span></div>
        </template>
      </el-table-column>

      <!-- <el-table-column label="设备编号" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.deviceNum || '-' }}</span>
        </template>
      </el-table-column> -->

      <el-table-column label="风机名称" align="center" min-width="120">
        <template slot-scope="{row}">
          <span>{{ row.fanName || '-' }}</span>
        </template>
      </el-table-column>

      <el-table-column label="运行状态" align="center" min-width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.isRunning === 1 ? 'success' : 'info'">
            {{ row.isRunning === 1 ? '运行' : '停止' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="控制模式" align="center" min-width="100">
        <template slot-scope="{row}">
          <span>{{ getControlModeName(row.controlMode) }}</span>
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

    <!-- 风机设置对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="800px">
      <el-form ref="motorForm" :model="currentMotor" label-width="120px">
        <el-form-item label="风机名称">
          <el-input v-model="currentMotor.fanName" placeholder="请输入风机名称" />
        </el-form-item>

        <el-form-item label="控制模式">
          <el-select v-model="currentMotor.controlMode" placeholder="请选择控制模式">
            <el-option
              v-for="mode in controlModes"
              :key="mode.value"
              :label="mode.label"
              :value="mode.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="自动模式">
          <el-select v-model="currentMotor.autoMode" placeholder="请选择自动模式">
            <el-option label="自动" :value="1" />
            <el-option label="开" :value="2" />
            <el-option label="关" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="运行状态">
          <el-switch
            v-model="currentMotor.isRunning"
            :active-value="1"
            :inactive-value="0"
            active-text="运行"
            inactive-text="停止">
          </el-switch>
        </el-form-item>

        <!-- 根据控制模式显示不同的配置项 -->
        <!-- 温控模式 -->
        <div v-if="currentMotor.controlMode === 1">
          <el-form-item label="温度上限">
            <el-input-number v-model="currentMotor.tempUpper" :precision="1" :step="0.1" />
            <span>°C</span>
          </el-form-item>
          <el-form-item label="温度下限">
            <el-input-number v-model="currentMotor.tempLower" :precision="1" :step="0.1" />
            <span>°C</span>
          </el-form-item>
          <el-form-item label="运行时间">
            <el-input-number v-model="currentMotor.runTime" :min="0" />
            <span>秒</span>
          </el-form-item>
          <el-form-item label="暂停时间">
            <el-input-number v-model="currentMotor.pauseTime" :min="0" />
            <span>秒</span>
          </el-form-item>
        </div>

        <!-- 循环模式 -->
        <div v-if="currentMotor.controlMode === 2">
          <el-form-item label="启动温度">
            <el-input-number v-model="currentMotor.tempUpper" :precision="1" :step="0.1" />
            <span>°C</span>
          </el-form-item>
          <el-form-item label="停止温度">
            <el-input-number v-model="currentMotor.tempLower" :precision="1" :step="0.1" />
            <span>°C</span>
          </el-form-item>
          <el-form-item label="运行时间">
            <el-input-number v-model="currentMotor.runTime" :min="0" />
            <span>秒</span>
          </el-form-item>
          <el-form-item label="暂停时间">
            <el-input-number v-model="currentMotor.pauseTime" :min="0" />
            <span>秒</span>
          </el-form-item>
        </div>

        <!-- 湿控模式 -->
        <div v-if="currentMotor.controlMode === 3">
          <el-form-item label="湿度上限">
            <el-input-number v-model="currentMotor.humidityUpper" :precision="1" :step="0.1" />
            <span>%</span>
          </el-form-item>
          <el-form-item label="湿度下限">
            <el-input-number v-model="currentMotor.humidityLower" :precision="1" :step="0.1" />
            <span>%</span>
          </el-form-item>
          <el-form-item label="运行时间">
            <el-input-number v-model="currentMotor.runTime" :min="0" />
            <span>秒</span>
          </el-form-item>
          <el-form-item label="暂停时间">
            <el-input-number v-model="currentMotor.pauseTime" :min="0" />
            <span>秒</span>
          </el-form-item>
        </div>

        <!-- 气体模式 -->
        <div v-if="currentMotor.controlMode === 4">
          <el-form-item label="气体上限">
            <el-input-number v-model="currentMotor.gasUpper" :min="0" />
            <span>ppm</span>
          </el-form-item>
          <el-form-item label="气体下限">
            <el-input-number v-model="currentMotor.gasLower" :min="0" />
            <span>ppm</span>
          </el-form-item>
          <el-form-item label="运行时间">
            <el-input-number v-model="currentMotor.runTime" :min="0" />
            <span>秒</span>
          </el-form-item>
          <el-form-item label="暂停时间">
            <el-input-number v-model="currentMotor.pauseTime" :min="0" />
            <span>秒</span>
          </el-form-item>
        </div>

        <!-- 定时模式 -->
        <div v-if="currentMotor.controlMode === 5">
          <el-tabs v-model="activeTimerTab" type="card">
            <el-tab-pane label="定时1" name="timer1">
              <el-form-item label="定时1开关">
                <el-switch
                  v-model="currentMotor.timer1Enabled"
                  :active-value="1"
                  :inactive-value="0">
                </el-switch>
              </el-form-item>
              <el-form-item label="开启时间">
                <el-time-picker
                  v-model="timer1StartTime"
                  value-format="HH:mm"
                  placeholder="选择时间">
                </el-time-picker>
              </el-form-item>
              <el-form-item label="关闭时间">
                <el-time-picker
                  v-model="timer1EndTime"
                  value-format="HH:mm"
                  placeholder="选择时间">
                </el-time-picker>
              </el-form-item>
              <el-form-item label="启动温度">
                <el-input-number v-model="currentMotor.timer1StartTemp" :precision="1" :step="0.1" />
                <span>°C</span>
              </el-form-item>
              <el-form-item label="停止温度">
                <el-input-number v-model="currentMotor.timer1StopTemp" :precision="1" :step="0.1" />
                <span>°C</span>
              </el-form-item>
            </el-tab-pane>

            <el-tab-pane label="定时2" name="timer2">
              <el-form-item label="定时2开关">
                <el-switch
                  v-model="currentMotor.timer2Enabled"
                  :active-value="1"
                  :inactive-value="0">
                </el-switch>
              </el-form-item>
              <el-form-item label="开启时间">
                <el-time-picker
                  v-model="timer2StartTime"
                  value-format="HH:mm"
                  placeholder="选择时间">
                </el-time-picker>
              </el-form-item>
              <el-form-item label="关闭时间">
                <el-time-picker
                  v-model="timer2EndTime"
                  value-format="HH:mm"
                  placeholder="选择时间">
                </el-time-picker>
              </el-form-item>
              <el-form-item label="启动温度">
                <el-input-number v-model="currentMotor.timer2StartTemp" :precision="1" :step="0.1" />
                <span>°C</span>
              </el-form-item>
              <el-form-item label="停止温度">
                <el-input-number v-model="currentMotor.timer2StopTemp" :precision="1" :step="0.1" />
                <span>°C</span>
              </el-form-item>
            </el-tab-pane>

            <el-tab-pane label="定时3" name="timer3">
              <el-form-item label="定时3开关">
                <el-switch
                  v-model="currentMotor.timer3Enabled"
                  :active-value="1"
                  :inactive-value="0">
                </el-switch>
              </el-form-item>
              <el-form-item label="开启时间">
                <el-time-picker
                  v-model="timer3StartTime"
                  value-format="HH:mm"
                  placeholder="选择时间">
                </el-time-picker>
              </el-form-item>
              <el-form-item label="关闭时间">
                <el-time-picker
                  v-model="timer3EndTime"
                  value-format="HH:mm"
                  placeholder="选择时间">
                </el-time-picker>
              </el-form-item>
              <el-form-item label="启动温度">
                <el-input-number v-model="currentMotor.timer3StartTemp" :precision="1" :step="0.1" />
                <span>°C</span>
              </el-form-item>
              <el-form-item label="停止温度">
                <el-input-number v-model="currentMotor.timer3StopTemp" :precision="1" :step="0.1" />
                <span>°C</span>
              </el-form-item>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveMotorSettings">保 存</el-button>
      </span>
    </el-dialog>

    <!-- 新增风机对话框 -->
    <el-dialog title="新增风机" :visible.sync="addDialogVisible" width="600px">
      <el-form ref="addMotorForm" :model="newMotor" :rules="addMotorRules" label-width="120px">
        <el-form-item label="所属设备" prop="deviceId">
          <el-select
            v-model="newMotor.deviceId"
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

        <el-form-item label="风机名称" prop="fanName">
          <el-input v-model="newMotor.fanName" placeholder="请输入风机名称" />
        </el-form-item>

        <el-form-item label="控制模式">
          <el-select v-model="newMotor.controlMode" placeholder="请选择控制模式" style="width: 100%;">
            <el-option
              v-for="mode in controlModes"
              :key="mode.value"
              :label="mode.label"
              :value="mode.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="自动模式">
          <el-select v-model="newMotor.autoMode" placeholder="请选择自动模式" style="width: 100%;">
            <el-option label="自动" :value="1" />
            <el-option label="开" :value="2" />
            <el-option label="关" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="运行状态">
          <el-switch
            v-model="newMotor.isRunning"
            :active-value="1"
            :inactive-value="0"
            active-text="运行"
            inactive-text="停止">
          </el-switch>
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
import { getMotorFanList, updateMotorFan, addMotorFan, deleteMotorFan } from '@/api/motor'
import { getDeviceList } from '@/api/device'
import Pagination from '@/components/Pagination'

export default {
  name: 'MotorFanList',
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
        fanName: '',
        fanNum: '' // 风机编号，对应设备编号
      },
      dialogVisible: false,
      addDialogVisible: false,
      dialogTitle: '',
      currentMotor: {},
      newMotor: {
        deviceId: null,
        deviceNum: '',
        fanName: '',
        isRunning: 0,
        controlMode: 1,
        autoMode: 1
      },
      deviceList: [],
      activeTimerTab: 'timer1',
      controlModes: [
        { value: 1, label: '温控' },
        { value: 2, label: '循环' },
        { value: 3, label: '湿控' },
        { value: 4, label: '气体' },
        { value: 5, label: '定时' }
      ],
      addMotorRules: {
        deviceId: [
          { required: true, message: '请选择设备', trigger: 'change' }
        ],
        fanName: [
          { required: true, message: '请输入风机名称', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    timer1StartTime: {
      get() {
        return this.currentMotor.timer1StartTime ? new Date(`2020-01-01 ${this.currentMotor.timer1StartTime}`) : null
      },
      set(value) {
        this.currentMotor.timer1StartTime = value ? this.formatTime(value) : null
      }
    },
    timer1EndTime: {
      get() {
        return this.currentMotor.timer1EndTime ? new Date(`2020-01-01 ${this.currentMotor.timer1EndTime}`) : null
      },
      set(value) {
        this.currentMotor.timer1EndTime = value ? this.formatTime(value) : null
      }
    },
    timer2StartTime: {
      get() {
        return this.currentMotor.timer2StartTime ? new Date(`2020-01-01 ${this.currentMotor.timer2StartTime}`) : null
      },
      set(value) {
        this.currentMotor.timer2StartTime = value ? this.formatTime(value) : null
      }
    },
    timer2EndTime: {
      get() {
        return this.currentMotor.timer2EndTime ? new Date(`2020-01-01 ${this.currentMotor.timer2EndTime}`) : null
      },
      set(value) {
        this.currentMotor.timer2EndTime = value ? this.formatTime(value) : null
      }
    },
    timer3StartTime: {
      get() {
        return this.currentMotor.timer3StartTime ? new Date(`2020-01-01 ${this.currentMotor.timer3StartTime}`) : null
      },
      set(value) {
        this.currentMotor.timer3StartTime = value ? this.formatTime(value) : null
      }
    },
    timer3EndTime: {
      get() {
        return this.currentMotor.timer3EndTime ? new Date(`2020-01-01 ${this.currentMotor.timer3EndTime}`) : null
      },
      set(value) {
        this.currentMotor.timer3EndTime = value ? this.formatTime(value) : null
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
        // 一次性获取所有风机数据
        const response = await getMotorFanList(null, {
          userName: this.listQuery.userName,
          userPhone: this.listQuery.userPhone,
          deviceName: this.listQuery.deviceName,
          deviceNum: this.listQuery.deviceNum,
          fanName: this.listQuery.fanName
        })

        if (response.code === 200 && response.data) {
          this.list = response.data
          this.total = response.data.length
        }
      } catch (error) {
        console.error('获取风机列表失败:', error)
        this.$message.error('获取风机列表失败')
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
        fanName: '',
        fanNum: ''
      }
      this.getList()
    },

    handleEdit(row) {
      // 编辑风机设置
      this.currentMotor = { ...row }
      this.dialogTitle = '编辑风机设置'
      this.dialogVisible = true
    },
    async saveMotorSettings() {
      try {
        // 更新风机配置
        await updateMotorFan(this.currentMotor)

        this.$message.success('保存成功')
        this.dialogVisible = false
        this.getList()
      } catch (error) {
        console.error('保存失败:', error)
        this.$message.error(error.msg || '保存失败')
      }
    },
    getControlModeName(controlMode) {
      const modeMap = {
        1: '温控',
        2: '循环',
        3: '湿控',
        4: '气体',
        5: '定时'
      }
      return modeMap[controlMode] || '-'
    },
    formatTime(date) {
      if (!date) return null
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      return `${hours}:${minutes}`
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
        deviceId: null,
        deviceNum: '',
        fanName: '',
        isRunning: 0,
        controlMode: 1,
        autoMode: 1
      }
      this.addDialogVisible = true
    },
    // 处理设备选择变化
    handleDeviceChange(deviceId) {
      const device = this.deviceList.find(d => d.id === deviceId)
      if (device) {
        this.newMotor.deviceNum = device.deviceNum
      } else {
        this.newMotor.deviceNum = ''
      }
    },
    // 保存新增风机
    async handleSaveAdd() {
      try {
        // 表单验证
        await this.$refs.addMotorForm.validate()

        // 验证设备编号
        if (!this.newMotor.deviceNum || !this.newMotor.deviceNum.trim()) {
          this.$message.error('请选择设备')
          return
        }

        // 发送新增请求
        await addMotorFan({
          deviceId: this.newMotor.deviceId,
          deviceNum: this.newMotor.deviceNum.trim(),
          fanName: this.newMotor.fanName.trim(),
          isRunning: this.newMotor.isRunning,
          controlMode: this.newMotor.controlMode,
          autoMode: this.newMotor.autoMode
        })

        this.$message.success('新增成功')
        this.addDialogVisible = false
        this.getList()
      } catch (error) {
        console.error('新增失败:', error)
         this.$message.error(error.msg || '新增失败')
       }
     },
     // 删除风机
     handleDelete(row) {
       this.$confirm('确定要删除该风机吗？删除后将无法恢复', '确认删除', {
         confirmButtonText: '确定',
         cancelButtonText: '取消',
         type: 'warning'
       }).then(async () => {
         try {
           await deleteMotorFan(row.id)
           this.$message.success('删除成功')
           this.getList()
         } catch (error) {
           console.error('删除风机失败:', error)
           this.$message.error(error.msg || '删除风机失败')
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
