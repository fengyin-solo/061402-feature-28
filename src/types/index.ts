// 全局类型定义

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: number;
  userId: number;
  orderNumber: string;
  totalAmount: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  quantity: number;
  price: number;
  productName: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
  keyword?: string;
  status?: string;
}

export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  recentOrders: Order[];
  topProducts: Product[];
}

export interface Resources {
  food: number;
  water: number;
  wood: number;
  stone: number;
}

export interface Member {
  id: number;
  name: string;
  avatar: string;
  health: number;
  hunger: number;
  thirst: number;
  energy: number;
  status: 'idle' | 'working' | 'resting' | 'injured' | 'sick';
  role: string;
  skills: string[];
}

export interface MapCell {
  type: 'forest' | 'mountain' | 'ocean' | 'camp' | 'cave' | 'beach' | 'river';
  icon: string;
  explored: boolean;
  resources?: Resources;
  danger?: number;
  description?: string;
}

export interface LogMessage {
  time: string;
  content: string;
  type?: 'info' | 'success' | 'warning' | 'danger';
}

export interface StateSnapshot {
  resources: Resources;
  members: Member[];
  mapGrid: MapCell[];
}

export interface GameEvent {
  id: number;
  timestamp: string;
  actionName: string;
  actionIcon: string;
  description: string;
  category: 'gather' | 'craft' | 'build' | 'explore' | 'combat' | 'system';
  before: StateSnapshot;
  after: StateSnapshot;
  changes: {
    resources: Partial<Record<keyof Resources, number>>;
    members: Array<{
      memberId: number;
      memberName: string;
      changes: Partial<Record<keyof Member, any>>;
    }>;
    map: Array<{
      cellIndex: number;
      before: MapCell;
      after: MapCell;
    }>;
  };
  result: 'success' | 'failed' | 'partial';
  duration?: number;
  logs: LogMessage[];
}