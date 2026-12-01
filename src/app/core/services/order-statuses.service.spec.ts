import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { OrderStatus } from '../models/order.model';
import { ApiService } from './api.service';
import { OrderStatusesService } from './order-statuses.service';

describe('OrderStatusesService', () => {
  it('uses the order-statuses endpoints for CRUD operations', () => {
    const status: OrderStatus = {
      id: 'status-1',
      name: 'Packed',
      description: 'Order is packed'
    };
    const response = { data: [status] };
    const apiService = {
      get: vi.fn((path: string) => of(path === '/order-statuses' ? response : status)),
      post: vi.fn(() => of(status)),
      patch: vi.fn(() => of(status)),
      delete: vi.fn(() => of(undefined))
    };

    TestBed.configureTestingModule({
      providers: [
        OrderStatusesService,
        { provide: ApiService, useValue: apiService }
      ]
    });

    const service = TestBed.inject(OrderStatusesService);
    const payload = { name: 'Shipped' };

    service.getAll().subscribe();
    service.getById('status-1').subscribe();
    service.create(payload).subscribe();
    service.update('status-1', payload).subscribe();
    service.remove('status-1').subscribe();

    expect(apiService.get).toHaveBeenCalledWith('/order-statuses');
    expect(apiService.get).toHaveBeenCalledWith('/order-statuses/status-1');
    expect(apiService.post).toHaveBeenCalledWith('/order-statuses', payload);
    expect(apiService.patch).toHaveBeenCalledWith(
      '/order-statuses/status-1',
      payload
    );
    expect(apiService.delete).toHaveBeenCalledWith('/order-statuses/status-1');
  });
});
