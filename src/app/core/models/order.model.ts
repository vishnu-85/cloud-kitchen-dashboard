export interface OrderStatus {
  _id: string;
  name: string;
  description: string;
  isActive: boolean;  
};

export interface Order {
  _id: string;
  customerId: string;
  customer: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  itemsCount: number;
  createdAt: string;
  items: any
}
