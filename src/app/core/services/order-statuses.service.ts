import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { OrderStatus } from '../models/order.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class OrderStatusesService {
  private readonly api = inject(ApiService);

  getAll(filter:any): Observable<{ data: OrderStatus[] }> {
    return this.api.get<{ data: OrderStatus[] }>(`/order-statuses`, filter);
  }

  getById(id: string): Observable<OrderStatus> {
    return this.api.get<OrderStatus>(`/order-statuses/${id}`);
  }

  create(payload: Partial<OrderStatus>): Observable<OrderStatus> {
    return this.api.post<OrderStatus>('/order-statuses', payload);
  }

  update(id: string, payload: Partial<OrderStatus>): Observable<OrderStatus> {
    return this.api.patch<OrderStatus>(`/order-statuses/${id}`, payload);
  }

  remove(id: string): Observable<void> {
    return this.api.delete<void>(`/order-statuses/${id}`);
  }
}
