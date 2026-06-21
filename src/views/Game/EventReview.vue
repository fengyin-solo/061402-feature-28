<template>
  <div class="event-review-container">
    <div class="review-header">
      <div class="header-left">
        <h2><i class="el-icon-data-analysis" /> 事件复盘</h2>
        <el-tag size="small" type="info">共 {{ eventList.length }} 条记录</el-tag>
      </div>
      <div class="header-right">
        <el-select v-model="filterCategory" placeholder="筛选类型" clearable size="small" style="width: 120px; margin-right: 10px;">
          <el-option label="采集" value="gather" />
          <el-option label="制作" value="craft" />
          <el-option label="建造" value="build" />
          <el-option label="探索" value="explore" />
          <el-option label="战斗" value="combat" />
          <el-option label="系统" value="system" />
        </el-select>
        <el-button size="small" icon="el-icon-refresh" @click="refreshEvents">刷新</el-button>
      </div>
    </div>

    <div class="review-body">
      <div class="event-timeline">
        <div class="timeline-title">📋 事件时间线</div>
        <el-scrollbar class="timeline-scroll">
          <div v-if="filteredEvents.length === 0" class="empty-timeline">
            <el-empty description="暂无事件记录" :image-size="80" />
          </div>
          <div
            v-for="event in filteredEvents"
            :key="event.id"
            class="timeline-item"
            :class="{ active: selectedEventId === event.id }"
            @click="selectEvent(event.id)"
          >
            <div class="timeline-node" :class="event.category">
              <span>{{ event.actionIcon }}</span>
            </div>
            <div class="timeline-content">
              <div class="timeline-header">
                <span class="event-name">{{ event.actionName }}</span>
                <el-tag size="mini" :type="getResultTagType(event.result)">
                  {{ getResultText(event.result) }}
                </el-tag>
              </div>
              <div class="timeline-time">{{ event.timestamp }}</div>
              <div class="timeline-desc">{{ event.description }}</div>
              <div class="timeline-summary" v-if="hasChanges(event)">
                <span v-if="Object.keys(event.changes.resources).length > 0" class="summary-tag resource">
                  🍖 资源
                </span>
                <span v-if="event.changes.members.length > 0" class="summary-tag member">
                  👤 成员
                </span>
                <span v-if="event.changes.map.length > 0" class="summary-tag map">
                  🗺️ 地图
                </span>
              </div>
            </div>
          </div>
        </el-scrollbar>
      </div>

      <div class="event-detail" v-if="selectedEvent">
        <div class="detail-header">
          <div class="detail-title">
            <span class="detail-icon">{{ selectedEvent.actionIcon }}</span>
            <div>
              <h3>{{ selectedEvent.actionName }}</h3>
              <p class="detail-meta">
                <span>{{ selectedEvent.timestamp }}</span>
                <span v-if="selectedEvent.duration" class="duration">
                  · 耗时 {{ formatDuration(selectedEvent.duration) }}
                </span>
                <el-tag :type="getCategoryTagType(selectedEvent.category)" size="mini" style="margin-left: 8px;">
                  {{ getCategoryText(selectedEvent.category) }}
                </el-tag>
                <el-tag :type="getResultTagType(selectedEvent.result)" size="mini" style="margin-left: 4px;">
                  {{ getResultText(selectedEvent.result) }}
                </el-tag>
              </p>
            </div>
          </div>
        </div>

        <div class="detail-description">
          <el-alert
            :title="selectedEvent.description"
            :type="getResultAlertType(selectedEvent.result)"
            show-icon
            :closable="false"
          />
        </div>

        <el-tabs v-model="activeTab" class="detail-tabs">
          <el-tab-pane label="资源变化" name="resources">
            <div class="compare-section">
              <ResourceCompare
                :before="selectedEvent.before.resources"
                :after="selectedEvent.after.resources"
                :changes="selectedEvent.changes.resources"
              />
            </div>
          </el-tab-pane>

          <el-tab-pane :label="`成员状态 (${selectedEvent.before.members.length})`" name="members">
            <div class="compare-section">
              <MemberCompare
                :before="selectedEvent.before.members"
                :after="selectedEvent.after.members"
                :changes="selectedEvent.changes.members"
              />
            </div>
          </el-tab-pane>

          <el-tab-pane :label="`地图变化 (${selectedEvent.changes.map.length}处)`" name="map">
            <div class="compare-section">
              <MapCompare
                :before="selectedEvent.before.mapGrid"
                :after="selectedEvent.after.mapGrid"
                :changes="selectedEvent.changes.map"
              />
            </div>
          </el-tab-pane>

          <el-tab-pane :label="`操作日志 (${selectedEvent.logs.length})`" name="logs">
            <div class="compare-section">
              <div class="logs-panel">
                <div v-if="selectedEvent.logs.length === 0" class="empty-logs">
                  <el-empty description="本次操作无日志" :image-size="60" />
                </div>
                <div v-for="(log, idx) in selectedEvent.logs" :key="idx" class="log-row" :class="log.type">
                  <span class="log-time">[{{ log.time }}]</span>
                  <span class="log-content">{{ log.content }}</span>
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="综合对照" name="overview">
            <div class="overview-grid">
              <div class="overview-card">
                <div class="overview-card-header">🍖 资源快照</div>
                <ResourceCompare
                  :compact="true"
                  :before="selectedEvent.before.resources"
                  :after="selectedEvent.after.resources"
                  :changes="selectedEvent.changes.resources"
                />
              </div>
              <div class="overview-card">
                <div class="overview-card-header">👤 成员快照</div>
                <MemberCompare
                  :compact="true"
                  :before="selectedEvent.before.members"
                  :after="selectedEvent.after.members"
                  :changes="selectedEvent.changes.members"
                />
              </div>
              <div class="overview-card full-width">
                <div class="overview-card-header">🗺️ 地图快照</div>
                <MapCompare
                  :compact="true"
                  :before="selectedEvent.before.mapGrid"
                  :after="selectedEvent.after.mapGrid"
                  :changes="selectedEvent.changes.map"
                />
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <div class="event-detail empty-detail" v-else>
        <el-empty description="请从左侧选择一个事件查看复盘详情" :image-size="120">
          <template #image>
            <div class="empty-icon-large">🔍</div>
          </template>
        </el-empty>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useGameStore } from '../../store';

const gameStore = useGameStore();

const filterCategory = ref('');
const selectedEventId = ref(null);
const activeTab = ref('overview');

const eventList = computed(() => gameStore.getRecentEvents(100));

const filteredEvents = computed(() => {
  if (!filterCategory.value) return eventList.value;
  return eventList.value.filter((e) => e.category === filterCategory.value);
});

const selectedEvent = computed(() => {
  if (!selectedEventId.value) return null;
  return gameStore.getEventById(selectedEventId.value);
});

watch(
  eventList,
  (list) => {
    if (list.length > 0 && !selectedEventId.value) {
      selectedEventId.value = list[0].id;
    }
  },
  { immediate: true }
);

const hasChanges = (event) => {
  return (
    Object.keys(event.changes.resources).length > 0 ||
    event.changes.members.length > 0 ||
    event.changes.map.length > 0
  );
};

const selectEvent = (id) => {
  selectedEventId.value = id;
};

const refreshEvents = () => {
  gameStore.$reset;
};

const getResultTagType = (result) => {
  const map = { success: 'success', failed: 'danger', partial: 'warning' };
  return map[result] || 'info';
};

const getResultAlertType = (result) => {
  const map = { success: 'success', failed: 'error', partial: 'warning' };
  return map[result] || 'info';
};

const getResultText = (result) => {
  const map = { success: '成功', failed: '失败', partial: '部分成功' };
  return map[result] || '未知';
};

const getCategoryTagType = (category) => {
  const map = {
    gather: 'success',
    craft: 'warning',
    build: 'primary',
    explore: 'info',
    combat: 'danger',
    system: ''
  };
  return map[category] || '';
};

const getCategoryText = (category) => {
  const map = {
    gather: '采集',
    craft: '制作',
    build: '建造',
    explore: '探索',
    combat: '战斗',
    system: '系统'
  };
  return map[category] || category;
};

const formatDuration = (ms) => {
  if (ms < 1000) return `${ms}ms`;
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}秒`;
  const minutes = Math.floor(seconds / 60);
  const remainSec = seconds % 60;
  return `${minutes}分${remainSec}秒`;
};
</script>

<script>
import { h } from 'vue';

const ResourceCompare = {
  name: 'ResourceCompare',
  props: {
    before: Object,
    after: Object,
    changes: Object,
    compact: Boolean
  },
  setup(props) {
    const resourceConfig = [
      { key: 'food', name: '食物', icon: '🍖' },
      { key: 'water', name: '淡水', icon: '💧' },
      { key: 'wood', name: '木材', icon: '🪵' },
      { key: 'stone', name: '石头', icon: '⛏️' }
    ];

    const getChangeClass = (diff) => {
      if (diff > 0) return 'positive';
      if (diff < 0) return 'negative';
      return '';
    };

    const getChangeText = (diff) => {
      if (diff === 0) return '—';
      return diff > 0 ? `+${diff}` : `${diff}`;
    };

    return () =>
      h('div', { class: 'resource-compare ' + (props.compact ? 'compact' : '') }, [
        h('div', { class: 'compare-header-row' }, [
          h('div', { class: 'compare-col name-col' }, '资源'),
          h('div', { class: 'compare-col' }, '操作前'),
          h('div', { class: 'compare-col' }, '变化'),
          h('div', { class: 'compare-col' }, '操作后')
        ]),
        resourceConfig.map((r) => {
          const beforeVal = props.before[r.key];
          const afterVal = props.after[r.key];
          const diff = props.changes[r.key] || 0;
          return h(
            'div',
            {
              class: 'compare-data-row ' + (diff !== 0 ? 'has-change' : '')
            },
            [
              h('div', { class: 'compare-col name-col' }, [
                h('span', { class: 'res-icon' }, r.icon),
                h('span', { class: 'res-name' }, r.name)
              ]),
              h('div', { class: 'compare-col val-before' }, beforeVal),
              h(
                'div',
                { class: 'compare-col val-change ' + getChangeClass(diff) },
                getChangeText(diff)
              ),
              h('div', { class: 'compare-col val-after' }, afterVal)
            ]
          );
        })
      ]);
  }
};

const MemberCompare = {
  name: 'MemberCompare',
  props: {
    before: Array,
    after: Array,
    changes: Array,
    compact: Boolean
  },
  setup(props) {
    const statConfig = [
      { key: 'health', name: '生命', color: '#f56c6c' },
      { key: 'hunger', name: '饱食', color: '#e6a23c' },
      { key: 'thirst', name: '水分', color: '#409eff' },
      { key: 'energy', name: '体力', color: '#67c23a' }
    ];

    const statusMap = {
      idle: { text: '空闲', type: 'info' },
      working: { text: '工作', type: 'primary' },
      resting: { text: '休息', type: 'warning' },
      injured: { text: '受伤', type: 'danger' },
      sick: { text: '生病', type: 'danger' }
    };

    const getMemberChanges = (memberId) => {
      const found = props.changes.find((c) => c.memberId === memberId);
      return found ? found.changes : {};
    };

    return () =>
      h('div', { class: 'member-compare ' + (props.compact ? 'compact' : '') }, [
        props.before.map((memberBefore) => {
          const memberAfter = props.after.find((m) => m.id === memberBefore.id) || memberBefore;
          const memberChanges = getMemberChanges(memberBefore.id);
          const hasMemberChange = Object.keys(memberChanges).length > 0;

          return h(
            'div',
            {
              class: 'member-card ' + (hasMemberChange ? 'has-change' : '')
            },
            [
              h('div', { class: 'member-header' }, [
                h('span', { class: 'member-avatar' }, memberBefore.avatar),
                h('div', { class: 'member-info' }, [
                  h('div', { class: 'member-name' }, memberBefore.name),
                  h('div', { class: 'member-role' }, memberBefore.role)
                ]),
                h('div', { class: 'member-status-compare' }, [
                  h(
                    'el-tag',
                    {
                      size: 'mini',
                      type: statusMap[memberBefore.status]?.type || 'info'
                    },
                    () => statusMap[memberBefore.status]?.text || memberBefore.status
                  ),
                  h('span', { class: 'status-arrow' }, '→'),
                  h(
                    'el-tag',
                    {
                      size: 'mini',
                      type: statusMap[memberAfter.status]?.type || 'info'
                    },
                    () => statusMap[memberAfter.status]?.text || memberAfter.status
                  )
                ])
              ]),
              h('div', { class: 'member-stats' }, [
                statConfig.map((stat) => {
                  const beforeVal = memberBefore[stat.key];
                  const afterVal = memberAfter[stat.key];
                  const diff = afterVal - beforeVal;
                  const changed = memberChanges.hasOwnProperty(stat.key);

                  return h('div', { class: 'stat-row ' + (changed ? 'changed' : '') }, [
                    h('div', { class: 'stat-label' }, stat.name),
                    h(
                      'div',
                      { class: 'stat-progress-wrap' },
                      [
                        h('div', { class: 'stat-progress-before' }, [
                          h('div', {
                            class: 'stat-bar',
                            style: {
                              width: `${beforeVal}%`,
                              background: stat.color,
                              opacity: 0.5
                            }
                          }),
                          h('span', { class: 'stat-val' }, beforeVal)
                        ]),
                        h(
                          'span',
                          {
                            class:
                              'stat-diff ' + (diff > 0 ? 'positive' : diff < 0 ? 'negative' : '')
                          },
                          diff === 0 ? '=' : diff > 0 ? `+${diff}` : diff
                        ),
                        h('div', { class: 'stat-progress-after' }, [
                          h('div', {
                            class: 'stat-bar',
                            style: {
                              width: `${afterVal}%`,
                              background: stat.color
                            }
                          }),
                          h('span', { class: 'stat-val' }, afterVal)
                        ])
                      ]
                    )
                  ]);
                })
              ])
            ]
          );
        })
      ]);
  }
};

const MapCompare = {
  name: 'MapCompare',
  props: {
    before: Array,
    after: Array,
    changes: Array,
    compact: Boolean
  },
  setup(props) {
    const changedIndexes = computedSet(() => {
      const s = new Set();
      props.changes.forEach((c) => s.add(c.cellIndex));
      return s;
    });

    const typeNames = {
      forest: '森林',
      mountain: '山地',
      ocean: '海洋',
      camp: '营地',
      cave: '洞穴',
      beach: '海滩',
      river: '河流'
    };

    return () =>
      h('div', { class: 'map-compare ' + (props.compact ? 'compact' : '') }, [
        h('div', { class: 'map-compare-wrapper' }, [
          h('div', { class: 'map-pane' }, [
            h('div', { class: 'map-pane-title' }, [
              h('el-tag', { size: 'mini', type: 'info' }, () => '操作前')
            ]),
            h('div', { class: 'map-grid-wrap' }, [
              h(
                'div',
                { class: 'map-grid' },
                props.before.map((cell, idx) =>
                  h(
                    'div',
                    {
                      class: [
                        'map-cell',
                        cell.type,
                        cell.explored ? 'explored' : 'unexplored',
                        changedIndexes.has(idx) ? 'changed' : ''
                      ]
                    },
                    [
                      h('span', { class: 'cell-icon' }, cell.icon),
                      changedIndexes.has(idx) &&
                        h('span', { class: 'cell-badge before' }, '前')
                    ]
                  )
                )
              )
            ])
          ]),

          h('div', { class: 'map-change-arrow' }, [
            h('div', { class: 'arrow-icon' }, '⇨'),
            props.changes.length > 0 &&
              h('div', { class: 'change-count' }, [
                h('el-tag', { type: 'warning', size: 'small' }, () => `${props.changes.length}处变化`)
              ])
          ]),

          h('div', { class: 'map-pane' }, [
            h('div', { class: 'map-pane-title' }, [
              h('el-tag', { size: 'mini', type: 'success' }, () => '操作后')
            ]),
            h('div', { class: 'map-grid-wrap' }, [
              h(
                'div',
                { class: 'map-grid' },
                props.after.map((cell, idx) =>
                  h(
                    'div',
                    {
                      class: [
                        'map-cell',
                        cell.type,
                        cell.explored ? 'explored' : 'unexplored',
                        changedIndexes.has(idx) ? 'changed' : ''
                      ]
                    },
                    [
                      h('span', { class: 'cell-icon' }, cell.icon),
                      changedIndexes.has(idx) &&
                        h('span', { class: 'cell-badge after' }, '后')
                    ]
                  )
                )
              )
            ])
          ])
        ]),

        props.changes.length > 0 &&
          h('div', { class: 'map-changes-detail' }, [
            h('div', { class: 'changes-title' }, '📝 详细变化'),
            props.changes.map((c) =>
              h('div', { class: 'change-item' }, [
                h('span', { class: 'change-index' }, `第${c.cellIndex + 1}格`),
                h('span', { class: 'change-cell-icon' }, c.before.icon),
                h('span', {}, `${typeNames[c.before.type]}(${c.before.explored ? '已探索' : '未探索'})`),
                h('span', { class: 'change-arrow' }, '→'),
                h('span', { class: 'change-cell-icon' }, c.after.icon),
                h(
                  'span',
                  { class: c.after.explored !== c.before.explored ? 'highlight' : '' },
                  `${typeNames[c.after.type]}(${c.after.explored ? '已探索' : '未探索'})`
                )
              ])
            )
          ])
      ]);

    function computedSet(fn) {
      return fn();
    }
  }
};

export default {
  components: {
    ResourceCompare,
    MemberCompare,
    MapCompare
  }
};
</script>

<style scoped>
.event-review-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-left h2 {
  margin: 0;
  font-size: 18px;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-left i {
  color: #667eea;
}

.review-body {
  flex: 1;
  display: flex;
  min-height: 500px;
}

.event-timeline {
  width: 320px;
  border-right: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  background: #fafbfc;
}

.timeline-title {
  padding: 12px 16px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #f0f0f0;
  background: #fff;
}

.timeline-scroll {
  flex: 1;
  max-height: 600px;
}

.empty-timeline {
  padding: 40px 20px;
}

.timeline-item {
  display: flex;
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.2s;
  position: relative;
}

.timeline-item:hover {
  background: #f0f4ff;
}

.timeline-item.active {
  background: linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, transparent 100%);
  border-left: 3px solid #667eea;
  padding-left: 13px;
}

.timeline-node {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-right: 12px;
  flex-shrink: 0;
  background: #e4e7ed;
}

.timeline-node.gather { background: #f0f9eb; }
.timeline-node.craft { background: #fdf6ec; }
.timeline-node.build { background: #ecf5ff; }
.timeline-node.explore { background: #f4f4f5; }
.timeline-node.combat { background: #fef0f0; }
.timeline-node.system { background: #f0f9eb; }

.timeline-content {
  flex: 1;
  min-width: 0;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.event-name {
  font-weight: 600;
  color: #303133;
  font-size: 14px;
}

.timeline-time {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.timeline-desc {
  font-size: 12px;
  color: #606266;
  line-height: 1.4;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.timeline-summary {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.summary-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
}

.summary-tag.resource { background: #f0f9eb; color: #67c23a; }
.summary-tag.member { background: #ecf5ff; color: #409eff; }
.summary-tag.map { background: #fdf6ec; color: #e6a23c; }

.event-detail {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.empty-detail {
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-icon-large {
  font-size: 64px;
  opacity: 0.5;
}

.detail-header {
  margin-bottom: 16px;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 16px;
}

.detail-icon {
  font-size: 48px;
  width: 72px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
}

.detail-title h3 {
  margin: 0 0 4px 0;
  font-size: 22px;
  color: #303133;
}

.detail-meta {
  margin: 0;
  font-size: 13px;
  color: #909399;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.duration {
  color: #e6a23c;
}

.detail-description {
  margin-bottom: 20px;
}

.detail-tabs {
  margin-top: 16px;
}

.compare-section {
  padding: 8px 0;
}

/* Resource Compare */
.resource-compare {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
}

.resource-compare.compact {
  border: none;
}

.compare-header-row {
  display: flex;
  background: #f5f7fa;
  font-weight: 600;
  color: #606266;
  font-size: 13px;
}

.resource-compare.compact .compare-header-row {
  display: none;
}

.compare-col {
  flex: 1;
  padding: 10px 14px;
  text-align: center;
}

.compare-col.name-col {
  flex: 1.2;
  text-align: left;
}

.compare-data-row {
  display: flex;
  align-items: center;
  border-top: 1px solid #f0f0f0;
  transition: background 0.2s;
}

.resource-compare.compact .compare-data-row {
  padding: 4px 0;
  border-top: 1px dashed #f0f0f0;
}

.resource-compare.compact .compare-data-row:first-child {
  border-top: none;
}

.compare-data-row:hover {
  background: #fafafa;
}

.compare-data-row.has-change {
  background: #f0f9eb22;
}

.res-icon {
  font-size: 20px;
  margin-right: 8px;
}

.res-name {
  font-weight: 500;
  color: #303133;
}

.val-before {
  color: #909399;
  font-family: 'Menlo', monospace;
}

.val-change {
  font-weight: 600;
  font-family: 'Menlo', monospace;
}

.val-change.positive {
  color: #67c23a;
}

.val-change.negative {
  color: #f56c6c;
}

.val-after {
  font-weight: 600;
  color: #303133;
  font-family: 'Menlo', monospace;
}

/* Member Compare */
.member-compare {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.member-compact {
  gap: 10px;
}

.member-card {
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 16px;
  transition: all 0.2s;
}

.member-compare.compact .member-card {
  padding: 10px;
}

.member-card.has-change {
  border-color: #e6a23c;
  background: #fdf6ec33;
  box-shadow: 0 0 0 2px rgba(230, 162, 60, 0.1);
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
}

.member-status-compare {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-arrow {
  color: #c0c4cc;
  font-weight: bold;
}

.member-stats {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.member-compare.compact .member-stats {
  gap: 6px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stat-row.changed {
  background: #fdf6ec;
  border-radius: 4px;
  padding: 4px 8px;
  margin: 0 -8px;
}

.stat-label {
  width: 40px;
  font-size: 12px;
  color: #606266;
  flex-shrink: 0;
}

.stat-progress-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-progress-before,
.stat-progress-after {
  flex: 1;
  height: 18px;
  background: #f0f0f0;
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}

.stat-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s;
}

.stat-val {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 11px;
  color: #606266;
  font-family: 'Menlo', monospace;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

.stat-diff {
  width: 36px;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  font-family: 'Menlo', monospace;
}

.stat-diff.positive {
  color: #67c23a;
}

.stat-diff.negative {
  color: #f56c6c;
}

/* Map Compare */
.map-compare {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.map-compare-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
}

.map-compare.compact .map-compare-wrapper {
  gap: 14px;
}

.map-pane {
  flex: 1;
  max-width: 320px;
}

.map-compare.compact .map-pane {
  max-width: 260px;
}

.map-pane-title {
  text-align: center;
  margin-bottom: 10px;
}

.map-grid-wrap {
  display: flex;
  justify-content: center;
}

.map-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 10px;
}

.map-compare.compact .map-grid {
  gap: 6px;
  padding: 8px;
}

.map-cell {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  border: 2px solid #e4e7ed;
  position: relative;
  transition: all 0.2s;
  background: #fff;
}

.map-compare.compact .map-cell {
  width: 60px;
  height: 60px;
  font-size: 28px;
}

.map-cell.forest { background: #f0f9eb; border-color: #e1f3d8; }
.map-cell.mountain { background: #f4f4f5; border-color: #e9e9eb; }
.map-cell.ocean { background: #ecf5ff; border-color: #d9ecff; }
.map-cell.camp { background: #fdf6ec; border-color: #faecd8; }
.map-cell.cave { background: #fef0f0; border-color: #fde2e2; }
.map-cell.beach { background: #fef9e7; border-color: #faedcd; }
.map-cell.river { background: #ecf5ff; border-color: #d9ecff; }

.map-cell.unexplored {
  filter: grayscale(0.7) opacity(0.6);
  background: #f5f5f5 !important;
  border-color: #dcdcdc !important;
}

.map-cell.explored {
  box-shadow: inset 0 0 0 1px rgba(64, 158, 255, 0.2);
}

.map-cell.changed {
  animation: pulse 1.5s infinite;
  border-color: #e6a23c !important;
  box-shadow: 0 0 0 3px rgba(230, 162, 60, 0.25);
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 3px rgba(230, 162, 60, 0.25); }
  50% { box-shadow: 0 0 0 5px rgba(230, 162, 60, 0.15); }
}

.cell-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: bold;
}

.cell-badge.before {
  background: #909399;
}

.cell-badge.after {
  background: #67c23a;
}

.map-change-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.arrow-icon {
  font-size: 32px;
  color: #667eea;
  font-weight: bold;
}

.map-changes-detail {
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 14px;
}

.changes-title {
  font-weight: 600;
  margin-bottom: 10px;
  color: #303133;
}

.change-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: #fff;
  border-radius: 4px;
  margin-bottom: 6px;
  font-size: 13px;
  color: #606266;
}

.change-item:last-child {
  margin-bottom: 0;
}

.change-index {
  font-weight: 600;
  color: #409eff;
  min-width: 50px;
}

.change-cell-icon {
  font-size: 18px;
}

.change-arrow {
  color: #c0c4cc;
  font-weight: bold;
}

.highlight {
  color: #67c23a;
  font-weight: 600;
}

/* Logs Panel */
.logs-panel {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 12px;
  background: #fafbfc;
}

.empty-logs {
  padding: 20px;
}

.log-row {
  display: flex;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 4px;
  margin-bottom: 6px;
  font-size: 13px;
  line-height: 1.5;
  background: #fff;
}

.log-row:last-child {
  margin-bottom: 0;
}

.log-row.success { background: #f0f9eb; }
.log-row.warning { background: #fdf6ec; }
.log-row.danger { background: #fef0f0; }

.log-time {
  font-weight: 600;
  color: #409eff;
  font-family: 'Menlo', monospace;
  flex-shrink: 0;
}

.log-content {
  flex: 1;
  color: #606266;
}

/* Overview Grid */
.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.overview-card {
  border: 1px solid #ebeef5;
  border-radius: 10px;
  padding: 16px;
  background: #fff;
}

.overview-card.full-width {
  grid-column: span 2;
}

.overview-card-header {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

@media (max-width: 900px) {
  .event-timeline {
    width: 260px;
  }

  .map-compare-wrapper {
    flex-direction: column;
    gap: 12px;
  }

  .arrow-icon {
    transform: rotate(90deg);
  }

  .overview-grid {
    grid-template-columns: 1fr;
  }

  .overview-card.full-width {
    grid-column: span 1;
  }
}

@media (max-width: 700px) {
  .review-body {
    flex-direction: column;
  }

  .event-timeline {
    width: 100%;
    max-height: 280px;
    border-right: none;
    border-bottom: 1px solid #f0f0f0;
  }
}
</style>
