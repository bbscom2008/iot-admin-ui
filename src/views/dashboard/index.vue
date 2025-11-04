<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h2>欢迎使用养殖场智能管理系统</h2>
      <p>当前用户: {{ name }}</p>
    </div>

    <!-- 数据统计卡片 -->
    <el-row :gutter="20" class="statistics-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background-color: #409EFF;">
              <i class="el-icon-s-platform" />
            </div>
            <div class="stat-content">
              <div class="stat-label">设备总数</div>
              <div class="stat-value">{{ statistics.totalDevices || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background-color: #67C23A;">
              <i class="el-icon-link" />
            </div>
            <div class="stat-content">
              <div class="stat-label">在线设备</div>
              <div class="stat-value">{{ statistics.onlineDevices || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <i class="el-icon-warning" />
            </div>
            <div class="stat-content">
              <div class="stat-label">报警设备</div>
              <div class="stat-value">{{ statistics.alarmDevices || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background-color: #909399;">
              <i class="el-icon-connection" />
            </div>
            <div class="stat-content">
              <div class="stat-label">离线设备</div>
              <div class="stat-value">{{ statistics.offlineDevices || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷功能 -->
    <el-row :gutter="20" class="quick-links">
      <el-col :span="12">
        <el-card>
          <div slot="header">
            <span>快捷功能</span>
          </div>
          <div class="link-buttons">
            <el-button type="primary" icon="el-icon-plus" @click="$router.push('/device/list')">设备管理</el-button>
            <el-button type="success" icon="el-icon-s-data" @click="$router.push('/sensor/list')">传感器管理</el-button>
            <el-button type="warning" icon="el-icon-bell" @click="$router.push('/warning/list')">报警管理</el-button>
            <el-button type="info" icon="el-icon-user" @click="$router.push('/user/list')">用户管理</el-button>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div slot="header">
            <span>系统信息</span>
          </div>
          <div class="system-info">
            <p><strong>系统名称:</strong> 养殖场智能管理系统</p>
            <p><strong>版本:</strong> v1.0.0</p>
            <p><strong>开发框架:</strong> Vue.js + Element UI</p>
            <p><strong>后端框架:</strong> Spring Boot</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { getDeviceStatistics } from '@/api/device'

export default {
  name: 'Dashboard',
  data() {
    return {
      statistics: {
        totalDevices: 0,
        onlineDevices: 0,
        offlineDevices: 0,
        alarmDevices: 0
      }
    }
  },
  computed: {
    ...mapGetters([
      'name'
    ])
  },
  created() {
    this.fetchStatistics()
  },
  methods: {
    async fetchStatistics() {
      try {
        const response = await getDeviceStatistics()
        if (response.code === 200 && response.data) {
          this.statistics = response.data
        }
      } catch (error) {
        console.error('获取统计数据失败:', error)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;

  .dashboard-header {
    margin-bottom: 30px;

    h2 {
      font-size: 28px;
      color: #303133;
      margin-bottom: 10px;
    }

    p {
      font-size: 14px;
      color: #909399;
    }
  }

  .statistics-row {
    margin-bottom: 20px;

    .stat-card {
      .stat-item {
        display: flex;
        align-items: center;

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 15px;

          i {
            font-size: 30px;
            color: #fff;
          }
        }

        .stat-content {
          flex: 1;

          .stat-label {
            font-size: 14px;
            color: #909399;
            margin-bottom: 5px;
          }

          .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #303133;
          }
        }
      }
    }
  }

  .quick-links {
    .link-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;

      .el-button {
        flex: 1;
        min-width: 120px;
      }
    }

    .system-info {
      p {
        margin: 10px 0;
        font-size: 14px;
        color: #606266;

        strong {
          color: #303133;
        }
      }
    }
  }
}
</style>
