import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';

import { Order, OrderStatus } from '../../core/models/order.model';
import { OrderStatusesService } from '../../core/services/order-statuses.service';
import { OrdersService } from '../../core/services/orders.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html'
})
export class OrdersComponent implements OnInit {
  private readonly service = inject(OrdersService);
  private readonly orderStatusesService = inject(OrderStatusesService);

  readonly statuses = signal<OrderStatus[]>([]);
  readonly orders = signal<Order[]>([]);
  readonly updatingOrderIds = signal<ReadonlySet<string>>(new Set());
  loading = false;
  errorMessage = '';
  statusErrorMessage = '';

  ngOnInit(): void {
    this.loadOrders();
    this.loadStatuses();
  }

  loadStatuses(): void {
    this.statusErrorMessage = '';
    this.orderStatusesService.getAll({ isActive: true }).subscribe({
      next: (response) => this.statuses.set(response.data),
      error: () => {
        this.statusErrorMessage = 'Unable to load order statuses.';
      }
    });
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';
    this.service.getAll().subscribe({
      next: (data: Order[] | { data: Order[] }) => {
        this.orders.set(Array.isArray(data) ? data : data.data);
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load orders.';
        this.loading = false;
      }
    });
  }

  updateStatus(orderId: string, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const status = this.statuses().find((item) => item._id === select.value);
    if (!status) {
      select.value = this.orders().find((order) => order._id === orderId)?.status._id ?? '';
      this.errorMessage = 'Please select a valid order status.';
      return;
    }

    const updatingOrderIds = new Set(this.updatingOrderIds());
    updatingOrderIds.add(orderId);
    this.updatingOrderIds.set(updatingOrderIds);
    this.errorMessage = '';

    this.service.update(orderId, { status }).subscribe({
      next: () => {
        this.finishStatusUpdate(orderId);
        this.loadOrders();
      },
      error: () => {
        select.value = this.orders().find((order) => order._id === orderId)?.status._id ?? '';
        this.finishStatusUpdate(orderId);
        this.errorMessage = 'Unable to update order status.';
      }
    });
  }

  getStatusClass(status: string): Record<string, boolean> {
    const map: Record<string, Record<string, boolean>> = {
      'Pending Payment': { 'bg-amber-100': true, 'text-amber-700': true },
      'Processing': { 'bg-orange-100': true, 'text-orange-700': true },
      'Confirmed': { 'bg-blue-100': true, 'text-blue-700': true },
      'Packed': { 'bg-emerald-100': true, 'text-emerald-700': true },
      'Shipped': { 'bg-sky-100': true, 'text-sky-700': true },
      'Out for Delivery': { 'bg-cyan-100': true, 'text-cyan-700': true },
      'Delivered': { 'bg-teal-100': true, 'text-teal-700': true },
      'Completed': { 'bg-green-100': true, 'text-green-700': true }
    };

    return map[status] ?? { 'bg-slate-200': true, 'text-slate-600': true };
  }

  private finishStatusUpdate(orderId: string): void {
    const updatingOrderIds = new Set(this.updatingOrderIds());
    updatingOrderIds.delete(orderId);
    this.updatingOrderIds.set(updatingOrderIds);
  }
}
