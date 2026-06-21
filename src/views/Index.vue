<template>
  <div class="island-container">
    <div class="island-header">
      <div class="header-content">
        <div>
          <h1>🏝️ 海岛生存</h1>
          <p>在荒岛上建立你的生存基地</p>
        </div>
        <div class="view-switcher">
          <el-radio-group v-model="currentView" size="default">
            <el-radio-button label="game">
              <i class="el-icon-game" /> 生存游戏
            </el-radio-button>
            <el-radio-button label="review">
              <i class="el-icon-data-analysis" /> 事件复盘
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>
    </div>

    <!-- 生存游戏视图 -->
    <div v-if="currentView === 'game'" class="island-main">
      <div class="stats-panel">
        <div class="stat-card">
          <div class="stat-icon">🍖</div>
          <div class="stat-content">
            <div class="stat-number">{{ gameStore.resources.food }}</div>
            <div class="stat-label">食物</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💧</div>
          <div class="stat-content">
            <div class="stat-number">{{ gameStore.resources.water }}</div>
            <div class="stat-label">淡水</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🪵</div>
          <div class="stat-content">
            <div class="stat-number">{{ gameStore.resources.wood }}</div>
            <div class="stat-label">木材</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⛏️</div>
          <div class="stat-content">
            <div class="stat-number">{{ gameStore.resources.stone }}</div>
            <div class="stat-label">石头</div>
          </div>
        </div>
      </div>

      <!-- 成员状态面板 -->
      <div class="members-panel">
        <div class="panel-header">
          <h3>👥 团队成员</h3>
          <el-tag size="small" type="info">{{ gameStore.members.length }} 人</el-tag>
        </div>
        <div class="members-grid">
          <div v-for="member in gameStore.members" :key="member.id" class="member-card" :class="member.status">
            <div class="member-header">
              <div class="member-avatar">{{ member.avatar }}</div>
              <div class="member-info">
                <div class="member-name">{{ member.name }}</div>
                <div class="member-role">{{ member.role }}</div>
              </div>
              <el-tag size="mini" :type="getMemberStatusTagType(member.status)">
                {{ getMemberStatusText(member.status) }}
              </el-tag>
            </div>
            <div class="member-stats">
              <div class="stat-bar-row">
                <span class="stat-bar-label">❤️ 生命</span>
                <div class="stat-bar-bg">
                  <div class="stat-bar-fill health" :style="{ width: member.health + '%' }"></div>
                </div>
                <span class="stat-bar-val">{{ member.health }}</span>
              </div>
              <div class="stat-bar-row">
                <span class="stat-bar-label">🍗 饱食</span>
                <div class="stat-bar-bg">
                  <div class="stat-bar-fill hunger" :style="{ width: member.hunger + '%' }"></div>
                </div>
                <span class="stat-bar-val">{{ member.hunger }}</span>
              </div>
              <div class="stat-bar-row">
                <span class="stat-bar-label">💧 水分</span>
                <div class="stat-bar-bg">
                  <div class="stat-bar-fill thirst" :style="{ width: member.thirst + '%' }"></div>
                </div>
                <span class="stat-bar-val">{{ member.thirst }}</span>
              </div>
              <div class="stat-bar-row">
                <span class="stat-bar-label">⚡ 体力</span>
                <div class="stat-bar-bg">
                  <div class="stat-bar-fill energy" :style="{ width: member.energy + '%' }"></div>
                </div>
                <span class="stat-bar-val">{{ member.energy }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="actions-panel">
        <div class="panel-header">
          <h3>📋 可执行操作</h3>
        </div>
        <div class="action-grid">
          <div class="action-card" @click="gatherFood">
            <div class="action-icon">🍓</div>
            <div class="action-title">采集食物</div>
            <div class="action-desc">在岛上寻找可食用的果实和动物</div>
            <div class="action-time">耗时: 30秒</div>
          </div>
          <div class="action-card" @click="collectWater">
            <div class="action-icon">💧</div>
            <div class="action-title">收集淡水</div>
            <div class="action-desc">收集雨水或净化海水</div>
            <div class="action-time">耗时: 1分钟</div>
          </div>
          <div class="action-card" @click="chopWood">
            <div class="action-icon">🪓</div>
            <div class="action-title">砍伐木材</div>
            <div class="action-desc">砍伐树木获取木材资源</div>
            <div class="action-time">耗时: 2分钟</div>
          </div>
          <div class="action-card" @click="mineStone">
            <div class="action-icon">⛏️</div>
            <div class="action-title">挖掘石头</div>
            <div class="action-desc">在岛上挖掘石头资源</div>
            <div class="action-time">耗时: 3分钟</div>
          </div>
          <div class="action-card" @click="buildShelter">
            <div class="action-icon">🏠</div>
            <div class="action-title">建造庇护所</div>
            <div class="action-desc">建造一个安全的住所</div>
            <div class="action-cost">需要: 50木材, 30石头</div>
          </div>
          <div class="action-card" @click="craftTools">
            <div class="action-icon">🔨</div>
            <div class="action-title">制作工具</div>
            <div class="action-desc">制作更高效的生存工具</div>
            <div class="action-cost">需要: 20木材, 10石头</div>
          </div>
        </div>
      </div>

      <div class="map-panel">
        <div class="panel-header">
          <h3>🗺️ 海岛地图</h3>
          <el-tag size="small" type="primary">
            已探索 {{ gameStore.exploredCount }} / {{ gameStore.totalCells }}
          </el-tag>
        </div>
        <div class="map-container">
          <div class="map-grid">
            <div
              v-for="(cell, index) in gameStore.mapGrid"
              :key="index"
              :class="'map-cell ' + cell.type + (cell.explored ? ' explored' : '')"
              @click="exploreCell(index)"
            >
              {{ cell.icon }}
              <div v-if="cell.explored" class="explored-badge">✓</div>
            </div>
          </div>
          <div class="map-legend">
            <div class="legend-item">
              <span class="legend-icon">🌳</span><span>森林</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🏔️</span><span>山地</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🌊</span><span>海洋</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🏠</span><span>营地</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🏞️</span><span>河流</span>
            </div>
          </div>
        </div>
      </div>

      <div class="message-log">
        <div class="panel-header">
          <h3>📜 生存日志</h3>
          <el-button
            type="primary"
            size="small"
            icon="el-icon-data-analysis"
            @click="currentView = 'review'"
          >
            查看事件复盘
          </el-button>
        </div>
        <div class="log-list">
          <div
            v-for="(msg, index) in gameStore.messageLog.slice().reverse()"
            :key="index"
            class="log-item"
            :class="msg.type"
          >
            <span class="log-time">{{ msg.time }}</span>
            <span class="log-content">{{ msg.content }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 事件复盘视图 -->
    <div v-else class="review-view">
      <EventReview />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useGameStore } from '../store';
import EventReview from './Game/EventReview.vue';

const gameStore = useGameStore();
const currentView = ref('game');

let consumeInterval = null;

const getMemberStatusTagType = (status) => {
  const map = {
    idle: 'info',
    working: 'primary',
    resting: 'warning',
    injured: 'danger',
    sick: 'danger'
  };
  return map[status] || 'info';
};

const getMemberStatusText = (status) => {
  const map = {
    idle: '空闲',
    working: '工作中',
    resting: '休息中',
    injured: '受伤',
    sick: '生病'
  };
  return map[status] || status;
};

const performAction = async (actionConfig) => {
  const {
    name,
    icon,
    category,
    description,
    cost = {},
    gain = {},
    time = 0,
    memberCost = { hunger: 5, thirst: 5, energy: 10, health: 0 }
  } = actionConfig;

  if (!gameStore.checkResources(cost)) {
    const missing = Object.entries(cost)
      .filter(([k, v]) => gameStore.resources[k] < v)
      .map(([k, v]) => `${nameOfResource(k)}${v}`)
      .join('、');
    ElMessage.error(`资源不足，缺少: ${missing}`);
    return false;
  }

  const before = gameStore.takeSnapshot();
  const logs = [];

  for (const [resource, amount] of Object.entries(cost)) {
    gameStore.resources[resource] -= amount;
  }

  gameStore.setAllMembersStatus('working');
  const startLog = gameStore.addMessage(`开始${name}...`, 'info');
  logs.push(startLog);

  const startTime = Date.now();

  await new Promise((resolve) => setTimeout(resolve, Math.min(time, 2000)));

  for (const [resource, amount] of Object.entries(gain)) {
    gameStore.resources[resource] = Math.max(0, gameStore.resources[resource] + amount);
  }

  gameStore.consumeMemberStats(
    memberCost.hunger,
    memberCost.thirst,
    memberCost.energy,
    memberCost.health
  );
  gameStore.setAllMembersStatus('idle');

  const gainText = Object.entries(gain)
    .map(([k, v]) => `${v}${nameOfResource(k)}`)
    .join('、');
  const costText = Object.entries(cost)
    .map(([k, v]) => `${v}${nameOfResource(k)}`)
    .join('、');

  let msg = `${name}完成！`;
  if (gainText) msg += `获得了${gainText}`;
  if (costText) msg += `，消耗了${costText}`;

  const finishLog = gameStore.addMessage(msg, 'success');
  logs.push(finishLog);

  const duration = Date.now() - startTime;
  const after = gameStore.takeSnapshot();

  gameStore.recordEvent({
    actionName: name,
    actionIcon: icon,
    description,
    category,
    before,
    after,
    result: 'success',
    duration,
    logs
  });

  ElMessage.success(`${name}完成！`);
  return true;
};

const nameOfResource = (key) => {
  const map = { food: '食物', water: '淡水', wood: '木材', stone: '石头' };
  return map[key] || key;
};

const gatherFood = () => {
  performAction({
    name: '采集食物',
    icon: '🍓',
    category: 'gather',
    description: '在岛上寻找可食用的果实和小型动物',
    cost: {},
    gain: { food: 20 },
    time: 30000,
    memberCost: { hunger: 5, thirst: 5, energy: 15, health: 0 }
  });
};

const collectWater = () => {
  performAction({
    name: '收集淡水',
    icon: '💧',
    category: 'gather',
    description: '收集雨水、露水或净化海水获取淡水',
    cost: {},
    gain: { water: 30 },
    time: 60000,
    memberCost: { hunger: 3, thirst: 0, energy: 10, health: 0 }
  });
};

const chopWood = () => {
  performAction({
    name: '砍伐木材',
    icon: '🪓',
    category: 'gather',
    description: '砍伐树木获取建造所需的木材资源',
    cost: {},
    gain: { wood: 15 },
    time: 120000,
    memberCost: { hunger: 8, thirst: 8, energy: 25, health: 2 }
  });
};

const mineStone = () => {
  performAction({
    name: '挖掘石头',
    icon: '⛏️',
    category: 'gather',
    description: '在山地挖掘石头和矿物资源',
    cost: {},
    gain: { stone: 10 },
    time: 180000,
    memberCost: { hunger: 10, thirst: 10, energy: 30, health: 3 }
  });
};

const buildShelter = () => {
  performAction({
    name: '建造庇护所',
    icon: '🏠',
    category: 'build',
    description: '使用木材和石头建造一个安全的庇护所，保护团队免受恶劣天气影响',
    cost: { wood: 50, stone: 30 },
    gain: {},
    time: 300000,
    memberCost: { hunger: 15, thirst: 15, energy: 40, health: 5 }
  }).then((success) => {
    if (success) {
      gameStore.addMessage('庇护所建造完成！团队成员休息恢复速度加倍。', 'success');
    }
  });
};

const craftTools = () => {
  performAction({
    name: '制作工具',
    icon: '🔨',
    category: 'craft',
    description: '制作更高效的采集和建造工具，提升未来操作效率',
    cost: { wood: 20, stone: 10 },
    gain: {},
    time: 120000,
    memberCost: { hunger: 8, thirst: 8, energy: 20, health: 2 }
  }).then((success) => {
    if (success) {
      gameStore.addMessage('工具制作完成！采集效率提高了。', 'success');
    }
  });
};

const exploreCell = async (index) => {
  const cell = gameStore.mapGrid[index];
  if (cell.explored) {
    ElMessage.info('这个区域已经探索过了');
    return;
  }

  try {
    await ElMessageBox.confirm(
      `确定要探索这个${typeNameOfCell(cell.type)}区域吗？\n危险等级: ${'⚠️'.repeat(cell.danger || 1)}\n${cell.description || ''}`,
      '探索未知区域',
      {
        confirmButtonText: '开始探索',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
  } catch {
    gameStore.addMessage('取消了探索', 'info');
    return;
  }

  const before = gameStore.takeSnapshot();
  const logs = [];

  const startLog = gameStore.addMessage(`开始探索${cell.icon}${typeNameOfCell(cell.type)}区域...`, 'info');
  logs.push(startLog);
  gameStore.setAllMembersStatus('working');

  const startTime = Date.now();
  await new Promise((resolve) => setTimeout(resolve, Math.min(5000, 2000)));

  gameStore.exploreCell(index);

  const random = Math.random();
  let resultText = '';
  let resultType = 'success';
  let result = 'success';

  if (random < 0.3) {
    const foodGain = Math.floor(Math.random() * 20) + 10;
    gameStore.updateResources({ food: foodGain });
    resultText = `探索发现了食物！获得${foodGain}食物`;
    gameStore.consumeMemberStats(5, 5, 15, 0);
  } else if (random < 0.6) {
    const woodGain = Math.floor(Math.random() * 15) + 5;
    gameStore.updateResources({ wood: woodGain });
    resultText = `探索发现了木材！获得${woodGain}木材`;
    gameStore.consumeMemberStats(5, 5, 15, 0);
  } else if (random < 0.8) {
    const stoneGain = Math.floor(Math.random() * 10) + 5;
    gameStore.updateResources({ stone: stoneGain });
    resultText = `探索发现了石头！获得${stoneGain}石头`;
    gameStore.consumeMemberStats(5, 5, 15, 0);
  } else if (random < 0.9) {
    const waterGain = Math.floor(Math.random() * 15) + 5;
    gameStore.updateResources({ water: waterGain });
    resultText = `探索发现了水源！获得${waterGain}淡水`;
    gameStore.consumeMemberStats(3, 0, 10, 0);
  } else {
    gameStore.updateResources({ food: -10, water: -10 });
    gameStore.consumeMemberStats(10, 10, 25, 10);
    resultText = '探索遇到了危险！损失了10食物、10淡水，团队成员受伤了';
    resultType = 'warning';
    result = 'partial';
  }

  gameStore.setAllMembersStatus('idle');
  const resultLog = gameStore.addMessage(resultText, resultType);
  logs.push(resultLog);

  const duration = Date.now() - startTime;
  const after = gameStore.takeSnapshot();

  gameStore.recordEvent({
    actionName: `探索${typeNameOfCell(cell.type)}`,
    actionIcon: cell.icon,
    category: 'explore',
    description: `探索第 ${index + 1} 格区域：${cell.description || '未知区域'}`,
    before,
    after,
    result,
    duration,
    logs
  });

  if (result === 'success') {
    ElMessage.success(resultText);
  } else {
    ElMessage.warning(resultText);
  }
};

const typeNameOfCell = (type) => {
  const map = {
    forest: '森林',
    mountain: '山地',
    ocean: '海洋',
    camp: '营地',
    cave: '洞穴',
    beach: '海滩',
    river: '河流'
  };
  return map[type] || type;
};

const checkGameOver = () => {
  const critical = gameStore.members.some(
    (m) => m.health <= 0 || m.hunger <= 0 || m.thirst <= 0
  );
  if (critical) {
    ElMessageBox.alert(
      '团队成员状态危急！食物或水分耗尽，游戏结束！',
      '游戏结束',
      {
        confirmButtonText: '重新开始',
        type: 'error',
        callback: () => {
          gameStore.resetGame();
        }
      }
    );
  }
};

onMounted(() => {
  gameStore.addMessage('欢迎来到海岛生存游戏！', 'info');

  consumeInterval = setInterval(() => {
    const before = gameStore.takeSnapshot();
    const logs = [];

    const resBefore = { ...gameStore.resources };
    gameStore.resources.food = Math.max(0, gameStore.resources.food - 5);
    gameStore.resources.water = Math.max(0, gameStore.resources.water - 5);
    gameStore.consumeMemberStats(3, 3, 2, 0);

    const resDiff = [];
    for (const k of ['food', 'water', 'wood', 'stone']) {
      if (gameStore.resources[k] !== resBefore[k]) {
        resDiff.push(`${nameOfResource(k)} ${gameStore.resources[k] - resBefore[k]}`);
      }
    }

    if (resDiff.length > 0) {
      const log = gameStore.addMessage(
        `时间流逝，自动消耗资源：${resDiff.join('，')}`,
        'warning'
      );
      logs.push(log);
    }

    const after = gameStore.takeSnapshot();

    const changed =
      Object.keys(gameStore.computeResourceChanges(before.resources, after.resources))
        .length > 0 ||
      gameStore.computeMemberChanges(before.members, after.members).length > 0;

    if (changed) {
      gameStore.recordEvent({
        actionName: '时间流逝',
        actionIcon: '⏰',
        category: 'system',
        description: '每分钟自动消耗食物、淡水和团队成员状态',
        before,
        after,
        result: 'success',
        duration: 60000,
        logs
      });
    }

    checkGameOver();
  }, 60000);
});

onUnmounted(() => {
  if (consumeInterval) {
    clearInterval(consumeInterval);
  }
});
</script>

<style scoped>
.island-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.island-header {
  max-width: 1400px;
  margin: 0 auto 30px auto;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
}

.header-content h1 {
  font-size: 42px;
  margin: 0 0 10px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.header-content p {
  font-size: 18px;
  margin: 0;
  opacity: 0.9;
}

.view-switcher {
  background: rgba(255, 255, 255, 0.15);
  padding: 6px;
  border-radius: 10px;
  backdrop-filter: blur(10px);
}

.island-main {
  max-width: 1400px;
  margin: 0 auto;
}

.review-view {
  max-width: 1400px;
  margin: 0 auto;
  height: calc(100vh - 150px);
  min-height: 600px;
}

.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  font-size: 48px;
  margin-right: 20px;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
  font-family: 'Menlo', monospace;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.panel-header h3 {
  margin: 0;
  font-size: 20px;
  color: #333;
}

.members-panel {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.members-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.member-card {
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 16px;
  transition: all 0.2s;
  background: #fafbfc;
}

.member-card:hover {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.member-card.injured,
.member-card.sick {
  border-color: #f56c6c;
  background: #fef0f0;
}

.member-card.working {
  border-color: #409eff;
  background: #ecf5ff;
}

.member-card.resting {
  border-color: #e6a23c;
  background: #fdf6ec;
}

.member-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.member-avatar {
  font-size: 36px;
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea22 0%, #764ba222 100%);
  border-radius: 12px;
}

.member-info {
  flex: 1;
}

.member-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.member-role {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.member-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-bar-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-bar-label {
  width: 64px;
  font-size: 12px;
  color: #606266;
  flex-shrink: 0;
}

.stat-bar-bg {
  flex: 1;
  height: 14px;
  background: #ebeef5;
  border-radius: 7px;
  overflow: hidden;
}

.stat-bar-fill {
  height: 100%;
  border-radius: 7px;
  transition: width 0.4s ease;
}

.stat-bar-fill.health { background: linear-gradient(90deg, #f56c6c, #f78989); }
.stat-bar-fill.hunger { background: linear-gradient(90deg, #e6a23c, #ebb563); }
.stat-bar-fill.thirst { background: linear-gradient(90deg, #409eff, #66b1ff); }
.stat-bar-fill.energy { background: linear-gradient(90deg, #67c23a, #85ce61); }

.stat-bar-val {
  width: 36px;
  text-align: right;
  font-size: 12px;
  font-family: 'Menlo', monospace;
  color: #606266;
  font-weight: 600;
}

.actions-panel {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 18px;
}

.action-card {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
  background: #fff;
}

.action-icon {
  font-size: 42px;
  margin-bottom: 10px;
}

.action-title {
  font-size: 17px;
  font-weight: bold;
  color: #333;
  margin-bottom: 6px;
}

.action-desc {
  font-size: 13px;
  color: #666;
  margin-bottom: 10px;
  line-height: 1.5;
}

.action-time,
.action-cost {
  font-size: 12px;
  color: #999;
  padding: 4px 8px;
  background: #f0f0f0;
  border-radius: 4px;
  display: inline-block;
}

.action-cost {
  background: #fdf6ec;
  color: #e6a23c;
}

.map-panel {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.map-container {
  text-align: center;
}

.map-grid {
  display: grid;
  grid-template-columns: repeat(3, 100px);
  gap: 12px;
  justify-content: center;
  margin-bottom: 24px;
}

.map-cell {
  width: 100px;
  height: 100px;
  background: #f0f0f0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 42px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 3px solid #ddd;
  position: relative;
}

.map-cell:hover {
  transform: scale(1.05);
  border-color: #667eea;
}

.map-cell.forest { background: #e8f5e9; border-color: #a5d6a7; }
.map-cell.mountain { background: #eceff1; border-color: #b0bec5; }
.map-cell.ocean { background: #e1f5fe; border-color: #81d4fa; }
.map-cell.camp { background: #fff3e0; border-color: #ffcc80; }
.map-cell.cave { background: #fce4ec; border-color: #f48fb1; }
.map-cell.beach { background: #fffde7; border-color: #fff176; }
.map-cell.river { background: #e1f5fe; border-color: #81d4fa; }

.map-cell.explored {
  background: linear-gradient(135deg, #e8f4fa 0%, #d5eefc 100%);
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.map-cell:not(.explored) {
  filter: grayscale(0.6) opacity(0.7);
}

.explored-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background: #67c23a;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.map-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.legend-icon {
  font-size: 22px;
}

.message-log {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.log-list {
  max-height: 360px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 10px;
  background: #fafbfc;
}

.log-item {
  display: flex;
  margin-bottom: 8px;
  padding: 10px 12px;
  background: #fff;
  border-radius: 6px;
  border-left: 3px solid #dcdfe6;
  transition: background 0.2s;
}

.log-item:hover {
  background: #f5f7fa;
}

.log-item.success {
  border-left-color: #67c23a;
  background: #f0f9eb;
}

.log-item.warning {
  border-left-color: #e6a23c;
  background: #fdf6ec;
}

.log-item.danger {
  border-left-color: #f56c6c;
  background: #fef0f0;
}

.log-time {
  font-weight: bold;
  color: #409eff;
  margin-right: 14px;
  min-width: 60px;
  font-family: 'Menlo', monospace;
  font-size: 13px;
}

.log-content {
  flex: 1;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .header-content h1 {
    font-size: 32px;
  }

  .stats-panel {
    grid-template-columns: repeat(2, 1fr);
  }

  .map-grid {
    grid-template-columns: repeat(3, 80px);
    gap: 8px;
  }

  .map-cell {
    width: 80px;
    height: 80px;
    font-size: 32px;
  }

  .action-grid {
    grid-template-columns: 1fr;
  }
}
</style>
